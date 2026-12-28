#include "ble_link.h"

#include <Preferences.h>

#include "events.h"
#include "motion_packet.h"
#include "version.h"

namespace hercules {

namespace {

constexpr char kServiceUuid[] = "7b1e0001-5c0a-4e57-9d3b-4c8f6a2e9b10";
constexpr char kInfoUuid[] = "7b1e0002-5c0a-4e57-9d3b-4c8f6a2e9b10";
constexpr char kMotionUuid[] = "7b1e0003-5c0a-4e57-9d3b-4c8f6a2e9b10";
constexpr char kControlUuid[] = "7b1e0004-5c0a-4e57-9d3b-4c8f6a2e9b10";
constexpr char kStatusUuid[] = "7b1e0005-5c0a-4e57-9d3b-4c8f6a2e9b10";

constexpr uint16_t kPreferredMtu = 185;
constexpr TickType_t kEnqueueTimeout = pdMS_TO_TICKS(100);

constexpr char kStorageNamespace[] = "hercules";
constexpr char kPasskeyKey[] = "passkey";
constexpr uint32_t kPasskeyMin = 100000;
constexpr uint32_t kPasskeyMax = 999999;
constexpr uint32_t kLibraryDefaultPasskey = 123456;

class ServerCallbacks final : public NimBLEServerCallbacks {
 public:
  explicit ServerCallbacks(QueueHandle_t events) : events_(events) {}

  void onConnect(NimBLEServer*, NimBLEConnInfo& info) override {
    NimBLEDevice::startSecurity(info.getConnHandle());
  }

  void onDisconnect(NimBLEServer*, NimBLEConnInfo& info, int) override {
    const Event event{EventType::kDisconnected, Command::kStop, info.getConnHandle(), millis()};
    xQueueSend(events_, &event, kEnqueueTimeout);
  }

  void onAuthenticationComplete(NimBLEConnInfo& info) override {
    if (info.isEncrypted() && info.isAuthenticated()) return;
    NimBLEDevice::getServer()->disconnect(info);
  }

 private:
  QueueHandle_t events_;
};

class ControlCallbacks final : public NimBLECharacteristicCallbacks {
 public:
  explicit ControlCallbacks(QueueHandle_t events) : events_(events) {}

  void onWrite(NimBLECharacteristic* characteristic, NimBLEConnInfo& info) override {
    const NimBLEAttValue value = characteristic->getValue();
    const auto command = parseCommand(value.data(), value.size());
    if (!command) return;
    const Event event{EventType::kCommand, *command, info.getConnHandle(), millis()};
    xQueueSend(events_, &event, kEnqueueTimeout);
  }

 private:
  QueueHandle_t events_;
};

uint32_t randomPasskey() {
  constexpr uint32_t range = kPasskeyMax - kPasskeyMin + 1;
  constexpr uint32_t limit = UINT32_MAX - UINT32_MAX % range;
  uint32_t value;
  uint32_t passkey;
  do {
    value = esp_random();
    passkey = kPasskeyMin + value % range;
  } while (value >= limit || passkey == kLibraryDefaultPasskey);
  return passkey;
}

bool loadOrCreatePasskey(uint32_t& passkey) {
  Preferences storage;
  if (!storage.begin(kStorageNamespace, false)) return false;
  passkey = storage.getUInt(kPasskeyKey, 0);
  bool ok = true;
  if (passkey < kPasskeyMin || passkey > kPasskeyMax) {
    passkey = randomPasskey();
    ok = storage.putUInt(kPasskeyKey, passkey) == sizeof(passkey);
  }
  storage.end();
  return ok;
}

}  // namespace

bool BleLink::begin(QueueHandle_t events) {
  char name[16];
  const uint64_t mac = ESP.getEfuseMac();  // el último byte de la MAC queda en la posición alta
  snprintf(name, sizeof(name), "Hercules-%02X%02X", static_cast<unsigned>((mac >> 32U) & 0xFFU),
           static_cast<unsigned>((mac >> 40U) & 0xFFU));

  // La radio va primero: sin ella, esp_random() no tiene entropía suficiente para la clave.
  if (!NimBLEDevice::init(name)) return false;
  uint32_t passkey = 0;
  if (!loadOrCreatePasskey(passkey)) return false;

  NimBLEDevice::setMTU(kPreferredMtu);
  NimBLEDevice::setSecurityAuth(/*bonding=*/true, /*mitm=*/true, /*sc=*/true);
  NimBLEDevice::setSecurityIOCap(BLE_HS_IO_DISPLAY_ONLY);
  NimBLEDevice::setSecurityPasskey(passkey);

  server_ = NimBLEDevice::createServer();
  server_->setCallbacks(new ServerCallbacks(events));  // vive tanto como el servidor
  server_->advertiseOnDisconnect(true);

  NimBLEService* service = server_->createService(kServiceUuid);
  constexpr uint32_t secureRead =
      NIMBLE_PROPERTY::READ | NIMBLE_PROPERTY::READ_ENC | NIMBLE_PROPERTY::READ_AUTHEN;

  const auto info = encodeDeviceInfo(kVersionMajor, kVersionMinor, kVersionPatch);
  service->createCharacteristic(kInfoUuid, secureRead)->setValue(info.data(), info.size());

  motion_ = service->createCharacteristic(kMotionUuid, NIMBLE_PROPERTY::NOTIFY, kMaxPacketBytes);
  status_ = service->createCharacteristic(kStatusUuid, secureRead | NIMBLE_PROPERTY::NOTIFY);
  service
      ->createCharacteristic(kControlUuid, NIMBLE_PROPERTY::WRITE | NIMBLE_PROPERTY::WRITE_ENC |
                                               NIMBLE_PROPERTY::WRITE_AUTHEN)
      ->setCallbacks(new ControlCallbacks(events));

#if HERCULES_HAS_BATTERY
  battery_ = server_->createService(NimBLEUUID(uint16_t{0x180F}))
                 ->createCharacteristic(NimBLEUUID(uint16_t{0x2A19}),
                                        NIMBLE_PROPERTY::READ | NIMBLE_PROPERTY::NOTIFY);
#endif

  if (!server_->start()) return false;

  NimBLEAdvertising* advertising = NimBLEDevice::getAdvertising();
  advertising->enableScanResponse(true);
  advertising->addServiceUUID(kServiceUuid);
  advertising->setName(name);
  if (!advertising->start()) return false;

  Serial.printf("Bluetooth listo: %s, clave de emparejamiento %06u\n", name,
                static_cast<unsigned>(passkey));
  return true;
}

bool BleLink::sendMotion(uint16_t connHandle, const uint8_t* data, size_t length) {
  return motion_->notify(data, length, connHandle);
}

void BleLink::publishStatus(const DeviceStatus& status) {
  const auto encoded = encodeStatus(status);
  status_->setValue(encoded.data(), encoded.size());
  if (!connected()) return;
  const NimBLEConnInfo peer = server_->getPeerInfo(0);
  // El estado solo se notifica a un teléfono ya autenticado.
  if (peer.isAuthenticated()) status_->notify(peer.getConnHandle());
}

void BleLink::publishBattery(uint8_t percent) {
  if (battery_ == nullptr) return;
  battery_->setValue(&percent, sizeof(percent));
  if (connected()) battery_->notify();
}

size_t BleLink::packetCapacity(uint16_t connHandle) const {
  return samplesPerPacket(server_->getPeerMTU(connHandle));
}

bool BleLink::connected() const { return server_->getConnectedCount() > 0; }

void BleLink::forgetPairing() {
  NimBLEDevice::deleteAllBonds();
  Preferences storage;
  if (storage.begin(kStorageNamespace, false)) {
    storage.remove(kPasskeyKey);
    storage.end();
  }
}

}  // namespace hercules
