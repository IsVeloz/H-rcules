#include <Arduino.h>

#include "app.h"

namespace {
hercules::App app;
}

void setup() {
  app.begin();
  enableLoopWDT();  // si la tarea principal se cuelga, la tarjeta se reinicia
}

void loop() { app.step(); }
