#pragma once

#include <cstdint>

#include "device_status.h"

namespace hercules {

enum class EventType : uint8_t { kSampleReady, kCommand, kDisconnected };

// Las interrupciones y el Bluetooth solo encolan eventos. Todo el estado lo modifica
// la tarea principal, así que no hacen falta candados.
struct Event {
  EventType type;
  Command command;
  uint16_t connHandle;
  uint32_t timestampMs;
};

}  // namespace hercules
