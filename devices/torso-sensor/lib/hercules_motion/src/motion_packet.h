#pragma once

#include <cstddef>
#include <cstdint>

#include "motion_types.h"

namespace hercules {

inline constexpr size_t kPacketHeaderBytes = 8;
inline constexpr size_t kSampleBytes = 12;
inline constexpr size_t kMaxSamplesPerPacket = 10;
inline constexpr size_t kMaxPacketBytes = kPacketHeaderBytes + kMaxSamplesPerPacket * kSampleBytes;

enum PacketFlag : uint8_t {
  kFlagGyroCalibrated = 1U << 0,
  kFlagGapBefore = 1U << 1,
};

// Cuántas muestras caben en una notificación. Con el MTU mínimo de BLE (23) cabe una.
size_t samplesPerPacket(uint16_t mtu);

// Agrupa muestras consecutivas. Nunca mezcla en un paquete muestras separadas por una pérdida,
// así el teléfono puede calcular el tiempo de cada muestra a partir de la primera.
class PacketBuilder {
 public:
  void reset(size_t samplesPerPacket);

  // Devuelve true si el paquete quedó lleno y hay que enviarlo con data()/size() y luego next().
  bool add(const MotionSample& sample, uint32_t timestampMs, bool calibrated);

  // Descarta el paquete a medio llenar y marca el siguiente con kFlagGapBefore.
  void markGap();

  // Prepara el paquete siguiente. La secuencia avanza aunque el envío haya fallado,
  // para que el teléfono detecte la pérdida.
  void next();

  const uint8_t* data() const { return buffer_; }
  size_t size() const { return kPacketHeaderBytes + count_ * kSampleBytes; }
  size_t count() const { return count_; }

 private:
  uint8_t buffer_[kMaxPacketBytes]{};
  size_t capacity_ = 1;
  size_t count_ = 0;
  uint16_t sequence_ = 0;
  bool gap_ = false;
};

}  // namespace hercules
