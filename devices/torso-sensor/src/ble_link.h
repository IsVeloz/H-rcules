#pragma once

#include <Arduino.h>
#include <NimBLEDevice.h>

#include "device_status.h"

namespace hercules {

// Servidor BLE. Exige emparejamiento con clave de 6 dígitos y cifrado para leer el estado,
// enviar comandos y recibir movimiento. Contrato: docs/protocolo-ble.md.
class BleLink {
 public:
  bool begin(QueueHandle_t events);

  bool sendMotion(uint16_t connHandle, const uint8_t* data, size_t length);
  void publishStatus(const DeviceStatus& status);
  void publishBattery(uint8_t percent);
  size_t packetCapacity(uint16_t connHandle) const;
  bool connected() const;

  // Borra los teléfonos emparejados y la clave. Hay que reiniciar después.
  void forgetPairing();

 private:
  NimBLEServer* server_ = nullptr;
  NimBLECharacteristic* motion_ = nullptr;
  NimBLECharacteristic* status_ = nullptr;
  NimBLECharacteristic* battery_ = nullptr;
};

}  // namespace hercules
