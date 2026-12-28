#pragma once

#include <cstdint>

namespace hercules {

inline void putU16(uint8_t* out, uint16_t value) {
  out[0] = static_cast<uint8_t>(value & 0xFFU);
  out[1] = static_cast<uint8_t>(value >> 8U);
}

inline void putU32(uint8_t* out, uint32_t value) {
  putU16(out, static_cast<uint16_t>(value & 0xFFFFU));
  putU16(out + 2, static_cast<uint16_t>(value >> 16U));
}

}  // namespace hercules
