#include "motion_packet.h"

#include <algorithm>

#include "byte_order.h"

namespace hercules {

namespace {
constexpr size_t kAttHeaderBytes = 3;
}

size_t samplesPerPacket(uint16_t mtu) {
  constexpr size_t overhead = kAttHeaderBytes + kPacketHeaderBytes;
  if (mtu < overhead + kSampleBytes) return 1;
  return std::min((mtu - overhead) / kSampleBytes, kMaxSamplesPerPacket);
}

void PacketBuilder::reset(size_t samplesPerPacket) {
  capacity_ = std::clamp<size_t>(samplesPerPacket, 1, kMaxSamplesPerPacket);
  count_ = 0;
  sequence_ = 0;
  gap_ = false;
}

bool PacketBuilder::add(const MotionSample& sample, uint32_t timestampMs, bool calibrated) {
  if (count_ >= capacity_) return true;

  if (count_ == 0) {
    putU16(buffer_, sequence_);
    buffer_[3] = static_cast<uint8_t>((calibrated ? kFlagGyroCalibrated : 0) |
                                      (gap_ ? kFlagGapBefore : 0));
    putU32(buffer_ + 4, timestampMs);
    gap_ = false;
  }

  uint8_t* out = buffer_ + kPacketHeaderBytes + count_ * kSampleBytes;
  for (size_t axis = 0; axis < 3; ++axis) {
    putU16(out + axis * 2, static_cast<uint16_t>(sample.accel[axis]));
    putU16(out + 6 + axis * 2, static_cast<uint16_t>(sample.gyro[axis]));
  }

  ++count_;
  buffer_[2] = static_cast<uint8_t>(count_);
  return count_ == capacity_;
}

void PacketBuilder::markGap() {
  count_ = 0;
  gap_ = true;
}

void PacketBuilder::next() {
  count_ = 0;
  ++sequence_;
}

}  // namespace hercules
