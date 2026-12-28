#include "battery.h"

#include <array>
#include <cstddef>

namespace hercules {

namespace {

struct Point {
  uint16_t millivolts;
  uint8_t percent;
};

constexpr std::array<Point, 7> kCurve{{
    {3300, 0}, {3500, 10}, {3700, 35}, {3800, 55}, {3900, 70}, {4000, 82}, {4150, 100},
}};

}  // namespace

uint8_t batteryPercent(uint16_t millivolts) {
  if (millivolts <= kCurve.front().millivolts) return 0;
  for (size_t i = 1; i < kCurve.size(); ++i) {
    const Point& high = kCurve[i];
    if (millivolts > high.millivolts) continue;
    const Point& low = kCurve[i - 1];
    const int32_t rise = (millivolts - low.millivolts) * (high.percent - low.percent);
    return static_cast<uint8_t>(low.percent + rise / (high.millivolts - low.millivolts));
  }
  return 100;
}

bool isBatteryPlausible(uint16_t millivolts) { return millivolts >= kMinPlausibleBatteryMv; }

bool isBatteryLow(uint16_t millivolts) {
  return isBatteryPlausible(millivolts) && millivolts <= kLowBatteryMv;
}

bool isBatteryCritical(uint16_t millivolts) {
  return isBatteryPlausible(millivolts) && millivolts <= kCriticalBatteryMv;
}

}  // namespace hercules
