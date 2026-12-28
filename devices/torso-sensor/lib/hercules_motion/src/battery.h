#pragma once

#include <cstdint>

namespace hercules {

inline constexpr uint16_t kLowBatteryMv = 3500;
inline constexpr uint16_t kCriticalBatteryMv = 3300;
// Bajo este valor no hay una celda Li-Po conectada: es un divisor ausente o mal cableado.
inline constexpr uint16_t kMinPlausibleBatteryMv = 2500;

// Porcentaje aproximado de una celda Li-Po a partir de su voltaje. Orientativo.
uint8_t batteryPercent(uint16_t millivolts);

bool isBatteryPlausible(uint16_t millivolts);
bool isBatteryLow(uint16_t millivolts);
bool isBatteryCritical(uint16_t millivolts);

}  // namespace hercules
