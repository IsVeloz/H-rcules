#pragma once

#include <array>
#include <cstdint>

namespace hercules {

// Lectura cruda del sensor, en cuentas del conversor. La escala viaja en DeviceInfo.
struct MotionSample {
  std::array<int16_t, 3> accel{};
  std::array<int16_t, 3> gyro{};
};

inline constexpr uint8_t kProtocolVersion = 1;
inline constexpr uint16_t kSampleRateHz = 100;
inline constexpr uint32_t kSamplePeriodMs = 1000 / kSampleRateHz;
inline constexpr uint8_t kAccelRangeG = 8;
inline constexpr uint16_t kGyroRangeDps = 1000;

}  // namespace hercules
