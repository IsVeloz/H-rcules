# ADR 0005: Sensor de torso opcional con ESP32

- Estado: propuesta
- Fecha: 2026-12-28

## Contexto
La cámara pierde precisión cuando el cuerpo queda tapado o fuera de cuadro. Isaiah decidió construir un accesorio con una ESP32 para Hércules. El documento de producto deja la integración con wearables fuera del prototipo, y los ejercicios previstos son con peso corporal, sin barra.

## Decisión
- El accesorio mide movimiento con un acelerómetro y giroscopio MPU-6050 en el torso. Es opcional: la app debe funcionar completa sin él.
- El firmware solo mide, calibra y envía. Contar repeticiones y revisar técnica ocurre en el teléfono, donde se puede corregir sin actualizar el accesorio y combinar con la cámara.
- No mide pulso. Un sensor óptico pierde precisión con el movimiento, y el pulso agrega un dato de salud más sensible. Si se necesita, conviene una banda comercial con el perfil Bluetooth estándar.
- La conexión exige una clave propia de cada unidad y va cifrada.
- Vive en `devices/torso-sensor` y no cambia el alcance del MVP.

## Consecuencias
Hay una segunda señal, barata y explicable, para validar el conteo. A cambio se suma hardware con batería, que exige cuidado al armarlo y usarlo. El consentimiento vigente describe solo la cámara y debe ampliarse antes de integrar el sensor en la app. Falta comprobar con personas la ubicación y el aporte real frente a usar solo la cámara; si no mejora el conteo, se descarta.
