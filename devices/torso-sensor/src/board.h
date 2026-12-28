#pragma once

#include <Arduino.h>

// Conexiones de la ESP32 de 30 pines. Deben coincidir con docs/conexiones.svg.
namespace hercules::board {

inline constexpr uint8_t kPinSda = 21;
inline constexpr uint8_t kPinScl = 22;
inline constexpr uint8_t kPinImuInterrupt = 19;
inline constexpr uint8_t kPinBatterySense = 34;
inline constexpr uint8_t kPinStatusLed = 2;     // LED azul en la mayoría de estas tarjetas
inline constexpr uint8_t kPinResetButton = 0;   // botón BOOT

inline constexpr uint32_t kI2cClockHz = 400000;
inline constexpr uint16_t kI2cTimeoutMs = 10;
inline constexpr uint32_t kBatteryDividerRatio = 2;  // 100 kΩ + 100 kΩ

}  // namespace hercules::board
