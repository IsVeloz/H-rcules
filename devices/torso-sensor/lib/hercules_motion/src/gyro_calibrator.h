#pragma once

#include <array>
#include <cstdint>

#include "motion_types.h"

namespace hercules {

enum class CalibrationStatus : uint8_t { kIdle, kRunning, kDone, kMoved };

// Mide el desvío del giroscopio con el sensor quieto. Si detecta movimiento, falla y
// conserva la calibración anterior.
class GyroCalibrator {
 public:
  static constexpr uint32_t kSamples = 2 * kSampleRateHz;
  // Variación máxima (máximo menos mínimo) para considerar que está quieto.
  static constexpr int32_t kMaxGyroSpread = 32768 / kGyroRangeDps * 4;  // ~4 °/s
  static constexpr int32_t kMaxAccelSpread = 32768 / kAccelRangeG / 8;  // 0,125 g

  void start();
  void cancel();
  CalibrationStatus add(const MotionSample& sample);
  MotionSample apply(const MotionSample& sample) const;

  CalibrationStatus status() const { return status_; }
  bool calibrated() const { return calibrated_; }

 private:
  CalibrationStatus status_ = CalibrationStatus::kIdle;
  bool calibrated_ = false;
  uint32_t count_ = 0;
  MotionSample min_{};
  MotionSample max_{};
  std::array<int32_t, 3> sum_{};
  std::array<int16_t, 3> bias_{};
};

}  // namespace hercules
