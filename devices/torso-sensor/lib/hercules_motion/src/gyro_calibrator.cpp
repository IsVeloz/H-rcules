#include "gyro_calibrator.h"

#include <algorithm>
#include <limits>

namespace hercules {

namespace {

int16_t saturate(int32_t value) {
  return static_cast<int16_t>(std::clamp<int32_t>(value, std::numeric_limits<int16_t>::min(),
                                                  std::numeric_limits<int16_t>::max()));
}

int32_t spread(int16_t low, int16_t high) { return int32_t{high} - int32_t{low}; }

}  // namespace

void GyroCalibrator::start() {
  status_ = CalibrationStatus::kRunning;
  count_ = 0;
  sum_.fill(0);
}

void GyroCalibrator::cancel() {
  if (status_ == CalibrationStatus::kRunning) status_ = CalibrationStatus::kIdle;
}

CalibrationStatus GyroCalibrator::add(const MotionSample& sample) {
  if (status_ != CalibrationStatus::kRunning) return status_;

  if (count_ == 0) {
    min_ = sample;
    max_ = sample;
  }
  for (size_t axis = 0; axis < 3; ++axis) {
    min_.accel[axis] = std::min(min_.accel[axis], sample.accel[axis]);
    max_.accel[axis] = std::max(max_.accel[axis], sample.accel[axis]);
    min_.gyro[axis] = std::min(min_.gyro[axis], sample.gyro[axis]);
    max_.gyro[axis] = std::max(max_.gyro[axis], sample.gyro[axis]);
    sum_[axis] += sample.gyro[axis];

    if (spread(min_.gyro[axis], max_.gyro[axis]) > kMaxGyroSpread ||
        spread(min_.accel[axis], max_.accel[axis]) > kMaxAccelSpread) {
      status_ = CalibrationStatus::kMoved;
      return status_;
    }
  }

  if (++count_ == kSamples) {
    for (size_t axis = 0; axis < 3; ++axis) {
      bias_[axis] = static_cast<int16_t>(sum_[axis] / static_cast<int32_t>(kSamples));
    }
    calibrated_ = true;
    status_ = CalibrationStatus::kDone;
  }
  return status_;
}

MotionSample GyroCalibrator::apply(const MotionSample& sample) const {
  MotionSample corrected = sample;
  for (size_t axis = 0; axis < 3; ++axis) {
    corrected.gyro[axis] = saturate(int32_t{sample.gyro[axis]} - int32_t{bias_[axis]});
  }
  return corrected;
}

}  // namespace hercules
