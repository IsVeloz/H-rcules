#pragma once

#include <array>
#include <cstddef>
#include <cstdint>
#include <optional>

#include "gyro_calibrator.h"

namespace hercules {

enum class Command : uint8_t { kStart = 0x01, kStop = 0x02, kCalibrate = 0x03 };

enum class DeviceState : uint8_t { kIdle = 0, kStreaming = 1, kCalibrating = 2, kSensorFault = 3 };

enum StatusFlag : uint8_t {
  kStatusLowBattery = 1U << 0,
  kStatusGyroCalibrated = 1U << 1,
};

struct DeviceStatus {
  DeviceState state = DeviceState::kIdle;
  CalibrationStatus calibration = CalibrationStatus::kIdle;
  uint8_t flags = 0;
  uint32_t lostSamples = 0;

  bool operator==(const DeviceStatus& other) const;
};

std::optional<Command> parseCommand(const uint8_t* data, size_t length);
std::array<uint8_t, 8> encodeStatus(const DeviceStatus& status);
std::array<uint8_t, 10> encodeDeviceInfo(uint8_t major, uint8_t minor, uint8_t patch);

}  // namespace hercules
