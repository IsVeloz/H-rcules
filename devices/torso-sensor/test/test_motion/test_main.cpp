#include <unity.h>

#include "battery.h"
#include "device_status.h"
#include "gyro_calibrator.h"
#include "motion_packet.h"

using namespace hercules;

namespace {

MotionSample still(int16_t gyroX = 40) {
  MotionSample sample;
  sample.accel = {4096, 0, 0};
  sample.gyro = {gyroX, -12, 5};
  return sample;
}

CalibrationStatus feed(GyroCalibrator& calibrator, const MotionSample& sample, uint32_t times) {
  CalibrationStatus status = calibrator.status();
  for (uint32_t i = 0; i < times; ++i) status = calibrator.add(sample);
  return status;
}

void test_mtu_defines_batch_size() {
  TEST_ASSERT_EQUAL(1, samplesPerPacket(0));
  TEST_ASSERT_EQUAL(1, samplesPerPacket(23));
  TEST_ASSERT_EQUAL(2, samplesPerPacket(35));
  TEST_ASSERT_EQUAL(10, samplesPerPacket(185));
  TEST_ASSERT_EQUAL(10, samplesPerPacket(517));
}

void test_packet_matches_documented_bytes() {
  // Mismo ejemplo que docs/protocolo-ble.md.
  PacketBuilder builder;
  builder.reset(1);
  MotionSample sample;
  sample.accel = {4096, -1, 0};
  sample.gyro = {328, 0, -328};
  TEST_ASSERT_TRUE(builder.add(sample, 1000, true));
  const uint8_t expected[] = {0x00, 0x00, 0x01, 0x01, 0xE8, 0x03, 0x00, 0x00, 0x00, 0x10,
                              0xFF, 0xFF, 0x00, 0x00, 0x48, 0x01, 0x00, 0x00, 0xB8, 0xFE};
  TEST_ASSERT_EQUAL(sizeof(expected), builder.size());
  TEST_ASSERT_EQUAL_HEX8_ARRAY(expected, builder.data(), sizeof(expected));
}

void test_packet_keeps_first_timestamp() {
  PacketBuilder builder;
  builder.reset(3);
  TEST_ASSERT_FALSE(builder.add(still(), 0x01020304, false));
  TEST_ASSERT_FALSE(builder.add(still(), 0x0102030E, false));
  TEST_ASSERT_TRUE(builder.add(still(), 0x01020318, false));
  const uint8_t timestamp[] = {0x04, 0x03, 0x02, 0x01};
  TEST_ASSERT_EQUAL_HEX8_ARRAY(timestamp, builder.data() + 4, 4);
  TEST_ASSERT_EQUAL(3, builder.data()[2]);
}

void test_full_packet_is_not_overrun() {
  PacketBuilder builder;
  builder.reset(99);
  for (size_t i = 0; i < kMaxSamplesPerPacket; ++i) builder.add(still(), 0, false);
  TEST_ASSERT_TRUE(builder.add(still(), 0, false));
  TEST_ASSERT_EQUAL(kMaxPacketBytes, builder.size());
}

void test_gap_discards_partial_packet_and_is_flagged_once() {
  PacketBuilder builder;
  builder.reset(2);
  builder.add(still(), 0, false);
  builder.markGap();
  builder.add(still(), 50, false);
  TEST_ASSERT_TRUE(builder.add(still(), 60, false));
  TEST_ASSERT_EQUAL(50, builder.data()[4]);
  TEST_ASSERT_EQUAL(kFlagGapBefore, builder.data()[3]);
  builder.next();
  builder.add(still(), 70, false);
  TEST_ASSERT_EQUAL(0, builder.data()[3]);
}

void test_sequence_advances_and_wraps() {
  PacketBuilder builder;
  builder.reset(1);
  for (uint32_t i = 0; i < 65535; ++i) builder.next();
  builder.add(still(), 0, false);
  TEST_ASSERT_EQUAL_HEX8(0xFF, builder.data()[0]);
  TEST_ASSERT_EQUAL_HEX8(0xFF, builder.data()[1]);
  builder.next();
  builder.add(still(), 0, false);
  TEST_ASSERT_EQUAL_HEX8(0x00, builder.data()[0]);
  TEST_ASSERT_EQUAL_HEX8(0x00, builder.data()[1]);
}

void test_calibration_removes_bias() {
  GyroCalibrator calibrator;
  calibrator.start();
  TEST_ASSERT_TRUE(feed(calibrator, still(), GyroCalibrator::kSamples - 1) ==
                   CalibrationStatus::kRunning);
  TEST_ASSERT_TRUE(feed(calibrator, still(), 1) == CalibrationStatus::kDone);
  TEST_ASSERT_TRUE(calibrator.calibrated());
  const MotionSample corrected = calibrator.apply(still());
  TEST_ASSERT_EQUAL(0, corrected.gyro[0]);
  TEST_ASSERT_EQUAL(0, corrected.gyro[1]);
  TEST_ASSERT_EQUAL(0, corrected.gyro[2]);
  TEST_ASSERT_EQUAL(4096, corrected.accel[0]);
}

void test_movement_rejects_calibration_and_keeps_previous() {
  GyroCalibrator calibrator;
  calibrator.start();
  feed(calibrator, still(), GyroCalibrator::kSamples);
  calibrator.start();
  feed(calibrator, still(), 10);
  TEST_ASSERT_TRUE(feed(calibrator, still(2000), 1) == CalibrationStatus::kMoved);
  TEST_ASSERT_TRUE(calibrator.calibrated());
  TEST_ASSERT_EQUAL(0, calibrator.apply(still()).gyro[0]);
}

void test_tilt_rejects_calibration() {
  GyroCalibrator calibrator;
  calibrator.start();
  feed(calibrator, still(), 10);
  MotionSample tilted = still();
  tilted.accel = {3000, 2500, 0};
  TEST_ASSERT_TRUE(calibrator.add(tilted) == CalibrationStatus::kMoved);
  TEST_ASSERT_FALSE(calibrator.calibrated());
}

void test_correction_saturates() {
  GyroCalibrator calibrator;
  calibrator.start();
  feed(calibrator, still(-100), GyroCalibrator::kSamples);
  TEST_ASSERT_EQUAL(32767, calibrator.apply(still(32767)).gyro[0]);
}

void test_battery_curve() {
  TEST_ASSERT_EQUAL(0, batteryPercent(0));
  TEST_ASSERT_EQUAL(0, batteryPercent(3300));
  TEST_ASSERT_EQUAL(45, batteryPercent(3750));
  TEST_ASSERT_EQUAL(100, batteryPercent(4200));
  uint8_t previous = 0;
  for (uint16_t mv = 3200; mv <= 4250; ++mv) {
    const uint8_t percent = batteryPercent(mv);
    TEST_ASSERT_TRUE(percent >= previous);
    previous = percent;
  }
}

void test_missing_battery_is_not_critical() {
  TEST_ASSERT_FALSE(isBatteryCritical(150));
  TEST_ASSERT_FALSE(isBatteryLow(150));
  TEST_ASSERT_TRUE(isBatteryCritical(3300));
  TEST_ASSERT_TRUE(isBatteryLow(3500));
  TEST_ASSERT_FALSE(isBatteryLow(3501));
}

void test_commands_are_validated() {
  const uint8_t start[] = {0x01, 0x00};
  const uint8_t unknown[] = {0x7F};
  TEST_ASSERT_TRUE(parseCommand(start, 1) == Command::kStart);
  TEST_ASSERT_FALSE(parseCommand(start, 2).has_value());
  TEST_ASSERT_FALSE(parseCommand(start, 0).has_value());
  TEST_ASSERT_FALSE(parseCommand(nullptr, 1).has_value());
  TEST_ASSERT_FALSE(parseCommand(unknown, 1).has_value());
}

void test_status_and_info_encoding() {
  DeviceStatus status;
  status.state = DeviceState::kStreaming;
  status.calibration = CalibrationStatus::kDone;
  status.flags = kStatusGyroCalibrated;
  status.lostSamples = 258;
  const uint8_t expectedStatus[] = {1, 1, 2, 2, 0x02, 0x01, 0, 0};
  TEST_ASSERT_EQUAL_HEX8_ARRAY(expectedStatus, encodeStatus(status).data(), 8);

  const uint8_t expectedInfo[] = {1, 0, 1, 0, 100, 0, 0xE8, 0x03, 8, 10};
  TEST_ASSERT_EQUAL_HEX8_ARRAY(expectedInfo, encodeDeviceInfo(0, 1, 0).data(), 10);
}

}  // namespace

void setUp() {}
void tearDown() {}

int main() {
  UNITY_BEGIN();
  RUN_TEST(test_mtu_defines_batch_size);
  RUN_TEST(test_packet_matches_documented_bytes);
  RUN_TEST(test_packet_keeps_first_timestamp);
  RUN_TEST(test_full_packet_is_not_overrun);
  RUN_TEST(test_gap_discards_partial_packet_and_is_flagged_once);
  RUN_TEST(test_sequence_advances_and_wraps);
  RUN_TEST(test_calibration_removes_bias);
  RUN_TEST(test_movement_rejects_calibration_and_keeps_previous);
  RUN_TEST(test_tilt_rejects_calibration);
  RUN_TEST(test_correction_saturates);
  RUN_TEST(test_battery_curve);
  RUN_TEST(test_missing_battery_is_not_critical);
  RUN_TEST(test_commands_are_validated);
  RUN_TEST(test_status_and_info_encoding);
  return UNITY_END();
}
