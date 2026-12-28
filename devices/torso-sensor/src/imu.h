#pragma once

#include <Wire.h>

#include <optional>

#include "motion_types.h"

namespace hercules {

// Controlador del MPU-6050 (módulo GY-521). Acepta también los chips compatibles MPU-6500 y
// MPU-9250, que algunas tiendas entregan con el mismo nombre.
class Imu {
 public:
  explicit Imu(TwoWire& wire) : wire_(wire) {}

  bool begin();
  bool setActive(bool active);
  std::optional<MotionSample> read();
  uint8_t chipId() const { return chipId_; }

 private:
  bool write(uint8_t reg, uint8_t value);
  bool readRegisters(uint8_t reg, uint8_t* out, size_t length);

  TwoWire& wire_;
  uint8_t chipId_ = 0;
};

}  // namespace hercules
