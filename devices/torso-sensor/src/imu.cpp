#include "imu.h"

#include <Arduino.h>

namespace hercules {

namespace {

constexpr uint8_t kAddress = 0x68;

constexpr uint8_t kRegSampleRateDivider = 0x19;
constexpr uint8_t kRegConfig = 0x1A;
constexpr uint8_t kRegGyroConfig = 0x1B;
constexpr uint8_t kRegAccelConfig = 0x1C;
constexpr uint8_t kRegAccelConfig2 = 0x1D;  // solo MPU-6500/9250
constexpr uint8_t kRegInterruptPin = 0x37;
constexpr uint8_t kRegInterruptEnable = 0x38;
constexpr uint8_t kRegAccelOut = 0x3B;
constexpr uint8_t kRegPower = 0x6B;
constexpr uint8_t kRegWhoAmI = 0x75;

constexpr uint8_t kPowerReset = 0x80;
constexpr uint8_t kPowerSleep = 0x41;
constexpr uint8_t kPowerActive = 0x01;  // reloj del giroscopio, más estable que el interno
constexpr uint8_t kLowPass44Hz = 0x03;
constexpr uint8_t kGyro1000Dps = 0x10;
constexpr uint8_t kAccel8G = 0x10;
constexpr uint8_t kDataReady = 0x01;
constexpr uint8_t kRateDivider = 1000 / kSampleRateHz - 1;

static_assert(kGyroRangeDps == 1000 && kAccelRangeG == 8, "La escala no coincide con los registros");

constexpr uint8_t kChipMpu6050 = 0x68;
constexpr uint8_t kChipMpu6500 = 0x70;
constexpr uint8_t kChipMpu9250 = 0x71;

int16_t bigEndian(const uint8_t* data) {
  return static_cast<int16_t>((uint16_t{data[0]} << 8U) | data[1]);
}

}  // namespace

bool Imu::begin() {
  if (!readRegisters(kRegWhoAmI, &chipId_, 1)) {
    chipId_ = 0;
    return false;
  }
  if (chipId_ != kChipMpu6050 && chipId_ != kChipMpu6500 && chipId_ != kChipMpu9250) return false;

  if (!write(kRegPower, kPowerReset)) return false;
  delay(100);
  if (!write(kRegPower, kPowerActive)) return false;
  delay(50);

  if (chipId_ != kChipMpu6050 && !write(kRegAccelConfig2, kLowPass44Hz)) return false;
  return write(kRegConfig, kLowPass44Hz) && write(kRegSampleRateDivider, kRateDivider) &&
         write(kRegGyroConfig, kGyro1000Dps) && write(kRegAccelConfig, kAccel8G) &&
         write(kRegInterruptPin, 0x00) && write(kRegInterruptEnable, kDataReady);
}

bool Imu::setActive(bool active) { return write(kRegPower, active ? kPowerActive : kPowerSleep); }

std::optional<MotionSample> Imu::read() {
  uint8_t raw[14];  // aceleración, temperatura y giro
  if (!readRegisters(kRegAccelOut, raw, sizeof(raw))) return std::nullopt;

  MotionSample sample;
  for (size_t axis = 0; axis < 3; ++axis) {
    sample.accel[axis] = bigEndian(raw + axis * 2);
    sample.gyro[axis] = bigEndian(raw + 8 + axis * 2);
  }
  return sample;
}

bool Imu::write(uint8_t reg, uint8_t value) {
  wire_.beginTransmission(kAddress);
  wire_.write(reg);
  wire_.write(value);
  return wire_.endTransmission() == 0;
}

bool Imu::readRegisters(uint8_t reg, uint8_t* out, size_t length) {
  wire_.beginTransmission(kAddress);
  wire_.write(reg);
  if (wire_.endTransmission(false) != 0) return false;
  if (wire_.requestFrom(kAddress, static_cast<uint8_t>(length)) != length) return false;
  for (size_t i = 0; i < length; ++i) out[i] = static_cast<uint8_t>(wire_.read());
  return true;
}

}  // namespace hercules
