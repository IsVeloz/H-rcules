#include "app.h"

#include "battery.h"
#include "board.h"

namespace hercules {

namespace {

constexpr UBaseType_t kEventQueueLength = 32;
constexpr TickType_t kEventWait = pdMS_TO_TICKS(20);
constexpr uint32_t kSensorTimeoutMs = 250;
constexpr uint32_t kSensorRetryMs = 1000;
constexpr uint32_t kStatusRefreshMs = 1000;
constexpr uint32_t kBatteryPeriodMs = 30000;
constexpr uint8_t kCriticalReadingsToSleep = 3;
constexpr uint32_t kResetHoldMs = 5000;

#if HERCULES_HAS_BATTERY
uint16_t readBatteryMv() {
  constexpr uint32_t readings = 16;
  uint32_t total = 0;
  for (uint32_t i = 0; i < readings; ++i) total += analogReadMilliVolts(board::kPinBatterySense);
  return static_cast<uint16_t>(total / readings * board::kBatteryDividerRatio);
}
#endif

}  // namespace

App::App() : imu_(Wire) {}

void App::begin() {
  Serial.begin(115200);
  pinMode(board::kPinStatusLed, OUTPUT);
  pinMode(board::kPinResetButton, INPUT_PULLUP);
  pinMode(board::kPinImuInterrupt, INPUT);

  events_ = xQueueCreate(kEventQueueLength, sizeof(Event));
  if (events_ == nullptr || !ble_.begin(events_)) {
    Serial.println("Error: no se pudo iniciar el Bluetooth. Reiniciando.");
    delay(2000);
    ESP.restart();
  }

  Wire.begin(board::kPinSda, board::kPinScl, board::kI2cClockHz);
  Wire.setTimeOut(board::kI2cTimeoutMs);
  attachInterruptArg(digitalPinToInterrupt(board::kPinImuInterrupt), &App::onSampleReady, this,
                     RISING);
  startSampling();
  if (!sensorReady_) {
    Serial.printf("Error: sensor no detectado (id 0x%02X). Revisa 3V3, GND, D21 y D22.\n",
                  imu_.chipId());
  }

  lastBatteryMs_ = millis() - kBatteryPeriodMs;  // primera lectura inmediata
  ble_.publishStatus(published_);
}

void App::step() {
  Event event;
  if (xQueueReceive(events_, &event, kEventWait) == pdTRUE) handle(event);

  loseSamples(overflowedSamples_.exchange(0));
  const uint32_t now = millis();
  checkSensor(now);
  checkBattery(now);
  checkResetButton(now);
  updateLed(now);
  publishStatusIfChanged(now);
}

void IRAM_ATTR App::onSampleReady(void* self) {
  App* app = static_cast<App*>(self);
  const Event event{EventType::kSampleReady, Command::kStop, 0, millis()};
  BaseType_t wake = pdFALSE;
  if (xQueueSendFromISR(app->events_, &event, &wake) != pdTRUE) app->overflowedSamples_++;
  if (wake == pdTRUE) portYIELD_FROM_ISR();
}

void App::handle(const Event& event) {
  switch (event.type) {
    case EventType::kSampleReady:
      handleSample(event.timestampMs);
      break;
    case EventType::kCommand:
      handleCommand(event);
      break;
    case EventType::kDisconnected:
      streaming_ = false;
      calibrator_.cancel();
      updateSampling();
      break;
  }
}

void App::handleCommand(const Event& event) {
  switch (event.command) {
    case Command::kStart:
      streaming_ = true;
      streamConnection_ = event.connHandle;
      lostSamples_ = 0;
      packet_.reset(ble_.packetCapacity(event.connHandle));
      break;
    case Command::kStop:
      streaming_ = false;
      break;
    case Command::kCalibrate:
      if (sensorReady_) calibrator_.start();
      break;
  }
  updateSampling();
}

void App::handleSample(uint32_t timestampMs) {
  if (!sampling_) return;
  lastSampleMs_ = millis();

  // El sensor guarda solo la última lectura: si el aviso es viejo, ese dato ya se sobrescribió.
  if (lastSampleMs_ - timestampMs >= kSamplePeriodMs) {
    loseSamples(1);
    return;
  }
  const auto raw = imu_.read();
  if (!raw) {
    loseSamples(1);
    return;
  }

#if HERCULES_BENCH_LOG
  if (++benchSamples_ % kSampleRateHz == 0) {
    constexpr float countsPerG = 32768.0F / kAccelRangeG;
    Serial.printf("Aceleración en g: x=%.2f y=%.2f z=%.2f\n", raw->accel[0] / countsPerG,
                  raw->accel[1] / countsPerG, raw->accel[2] / countsPerG);
  }
#endif

  if (calibrator_.status() == CalibrationStatus::kRunning) {
    packet_.markGap();
    calibrator_.add(*raw);
    updateSampling();
    return;
  }
  if (!streaming_) return;

  if (packet_.add(calibrator_.apply(*raw), timestampMs, calibrator_.calibrated())) {
    const auto count = static_cast<uint32_t>(packet_.count());
    if (!ble_.sendMotion(streamConnection_, packet_.data(), packet_.size())) lostSamples_ += count;
    packet_.next();
  }
}

void App::loseSamples(uint32_t count) {
  if (count == 0 || !streaming_) return;
  lostSamples_ += count + static_cast<uint32_t>(packet_.count());
  packet_.markGap();
}

void App::startSampling() {
  sensorReady_ = imu_.begin();
  sampling_ = sensorReady_;
  lastSampleMs_ = millis();
  if (!sensorReady_) return;
  Serial.printf("Sensor listo (id 0x%02X)\n", imu_.chipId());
  updateSampling();
}

// El sensor duerme cuando nadie usa los datos, para ahorrar batería.
void App::updateSampling() {
  if (!sensorReady_) return;
  const bool needed =
      HERCULES_BENCH_LOG || streaming_ || calibrator_.status() == CalibrationStatus::kRunning;
  if (needed == sampling_) return;
  if (!imu_.setActive(needed)) {
    sensorReady_ = false;
    sampling_ = false;
    return;
  }
  sampling_ = needed;
  lastSampleMs_ = millis();
}

void App::checkSensor(uint32_t now) {
  if (sampling_ && now - lastSampleMs_ > kSensorTimeoutMs) {
    Serial.println("Error: el sensor dejó de responder. Revisa los cables, también el de D19.");
    sensorReady_ = false;
    sampling_ = false;
    calibrator_.cancel();
    packet_.markGap();
    lastSensorRetryMs_ = now;
  }
  if (!sensorReady_ && now - lastSensorRetryMs_ >= kSensorRetryMs) {
    lastSensorRetryMs_ = now;
    startSampling();
  }
}

void App::checkBattery([[maybe_unused]] uint32_t now) {
#if HERCULES_HAS_BATTERY
  if (now - lastBatteryMs_ < kBatteryPeriodMs) return;
  lastBatteryMs_ = now;

  const uint16_t millivolts = readBatteryMv();
  if (!isBatteryPlausible(millivolts)) {
    Serial.printf("Aviso: lectura de batería inválida (%u mV). Revisa el divisor en D34.\n",
                  millivolts);
    return;
  }
  lowBattery_ = isBatteryLow(millivolts);
  ble_.publishBattery(batteryPercent(millivolts));

  criticalReadings_ = isBatteryCritical(millivolts) ? criticalReadings_ + 1 : 0;
  if (criticalReadings_ < kCriticalReadingsToSleep) return;
  Serial.println("Batería agotada. Apagando.");
  Serial.flush();
  if (sensorReady_) imu_.setActive(false);
  digitalWrite(board::kPinStatusLed, LOW);
  esp_deep_sleep_start();  // sin fuente de despertar: se enciende de nuevo con el interruptor
#endif
}

void App::checkResetButton(uint32_t now) {
  const bool pressed = digitalRead(board::kPinResetButton) == LOW;
  if (pressed && !buttonPressed_) buttonPressedMs_ = now;
  buttonPressed_ = pressed;
  if (!pressed || now - buttonPressedMs_ < kResetHoldMs) return;

  Serial.println("Emparejamiento borrado. Reiniciando con una clave nueva.");
  ble_.forgetPairing();
  Serial.flush();
  ESP.restart();
}

DeviceState App::state() const {
  if (!sensorReady_) return DeviceState::kSensorFault;
  if (calibrator_.status() == CalibrationStatus::kRunning) return DeviceState::kCalibrating;
  return streaming_ ? DeviceState::kStreaming : DeviceState::kIdle;
}

// Fijo: enviando. Destello corto cada 2 s: esperando. Parpadeo rápido: falla del sensor.
void App::updateLed(uint32_t now) {
  bool on = false;
  switch (state()) {
    case DeviceState::kStreaming:
      on = true;
      break;
    case DeviceState::kCalibrating:
      on = now % 500 < 250;
      break;
    case DeviceState::kSensorFault:
      on = now % 200 < 100;
      break;
    case DeviceState::kIdle:
      on = now % 2000 < 60;
      break;
  }
  digitalWrite(board::kPinStatusLed, on ? HIGH : LOW);
}

void App::publishStatusIfChanged(uint32_t now) {
  DeviceStatus current;
  current.state = state();
  current.calibration = calibrator_.status();
  current.lostSamples = lostSamples_;
  current.flags = static_cast<uint8_t>((lowBattery_ ? kStatusLowBattery : 0) |
                                       (calibrator_.calibrated() ? kStatusGyroCalibrated : 0));
  if (current == published_) return;

  // Las pérdidas pueden cambiar en cada paquete: se informan como máximo una vez por segundo.
  DeviceStatus sameLosses = current;
  sameLosses.lostSamples = published_.lostSamples;
  if (sameLosses == published_ && now - lastPublishMs_ < kStatusRefreshMs) return;

  ble_.publishStatus(current);
  published_ = current;
  lastPublishMs_ = now;
}

}  // namespace hercules
