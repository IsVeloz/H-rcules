#pragma once

#include <Arduino.h>

#include <atomic>

#include "ble_link.h"
#include "events.h"
#include "gyro_calibrator.h"
#include "imu.h"
#include "motion_packet.h"

namespace hercules {

// Une sensor, Bluetooth, batería, botón y LED. Corre completa en la tarea de Arduino.
class App {
 public:
  App();

  void begin();
  void step();

 private:
  static void onSampleReady(void* self);

  void handle(const Event& event);
  void handleCommand(const Event& event);
  void handleSample(uint32_t timestampMs);
  void startSampling();
  void updateSampling();
  void checkSensor(uint32_t now);
  void checkBattery(uint32_t now);
  void checkResetButton(uint32_t now);
  void updateLed(uint32_t now);
  void publishStatusIfChanged(uint32_t now);
  void loseSamples(uint32_t count);
  DeviceState state() const;

  QueueHandle_t events_ = nullptr;
  std::atomic<uint32_t> overflowedSamples_{0};

  Imu imu_;
  BleLink ble_;
  GyroCalibrator calibrator_;
  PacketBuilder packet_;

  bool sensorReady_ = false;
  bool sampling_ = false;
  bool streaming_ = false;
  bool lowBattery_ = false;
  uint16_t streamConnection_ = 0;
  uint32_t lostSamples_ = 0;
  uint32_t lastSampleMs_ = 0;
  uint32_t lastSensorRetryMs_ = 0;
  uint32_t lastBatteryMs_ = 0;
  uint8_t criticalReadings_ = 0;
  uint32_t buttonPressedMs_ = 0;
  bool buttonPressed_ = false;
  DeviceStatus published_;
  uint32_t lastPublishMs_ = 0;
  uint32_t benchSamples_ = 0;
};

}  // namespace hercules
