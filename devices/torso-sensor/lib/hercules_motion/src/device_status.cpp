#include "device_status.h"

#include "byte_order.h"
#include "motion_packet.h"

namespace hercules {

bool DeviceStatus::operator==(const DeviceStatus& other) const {
  return state == other.state && calibration == other.calibration && flags == other.flags &&
         lostSamples == other.lostSamples;
}

std::optional<Command> parseCommand(const uint8_t* data, size_t length) {
  if (data == nullptr || length != 1) return std::nullopt;
  switch (data[0]) {
    case static_cast<uint8_t>(Command::kStart):
      return Command::kStart;
    case static_cast<uint8_t>(Command::kStop):
      return Command::kStop;
    case static_cast<uint8_t>(Command::kCalibrate):
      return Command::kCalibrate;
    default:
      return std::nullopt;
  }
}

std::array<uint8_t, 8> encodeStatus(const DeviceStatus& status) {
  std::array<uint8_t, 8> out{};
  out[0] = kProtocolVersion;
  out[1] = static_cast<uint8_t>(status.state);
  out[2] = static_cast<uint8_t>(status.calibration);
  out[3] = status.flags;
  putU32(out.data() + 4, status.lostSamples);
  return out;
}

std::array<uint8_t, 10> encodeDeviceInfo(uint8_t major, uint8_t minor, uint8_t patch) {
  std::array<uint8_t, 10> out{};
  out[0] = kProtocolVersion;
  out[1] = major;
  out[2] = minor;
  out[3] = patch;
  putU16(out.data() + 4, kSampleRateHz);
  putU16(out.data() + 6, kGyroRangeDps);
  out[8] = kAccelRangeG;
  out[9] = static_cast<uint8_t>(kMaxSamplesPerPacket);
  return out;
}

}  // namespace hercules
