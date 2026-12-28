# Sensor de torso

Accesorio opcional que mide el movimiento del torso con una ESP32 y lo envía por Bluetooth a la app. La cámara sigue siendo la fuente principal; el sensor ayuda cuando el cuerpo queda tapado o fuera de cuadro. Ver [ADR 0005](../../docs/adr/0005-sensor-de-torso.md).

> **Estado:** el firmware compila y su lógica pasa las pruebas en el computador. Todavía no se ha probado en una tarjeta real ni con personas. No es un dispositivo médico.

## Documentos

| Documento | Para qué |
|---|---|
| [Guía de armado](docs/guia-armado.md) | Construirlo desde cero, sin soldar ni saber electrónica |
| [Protocolo Bluetooth](docs/protocolo-ble.md) | Integrarlo en la app |
| [Batería integrada](docs/bateria.md) | Reemplazar el cargador portátil. Avanzado: exige soldar |

## Dónde se usa

En una banda elástica, al costado del torso y a la altura del pecho. Así no toca el suelo en flexo-extensiones ni en abdominales. El eje X del módulo apunta hacia la cabeza y el módulo va fijo a la caja, porque si se suelta mide su propio rebote. Es una ubicación de diseño que falta comprobar con personas.

## Luz y botón

| LED azul | Significado |
|---|---|
| Destello cada 2 s | En espera |
| Fijo | Enviando movimiento |
| Parpadeo lento | Calibrando: no lo muevas |
| Parpadeo rápido | Falla del sensor |

Mantener BOOT 5 segundos borra los teléfonos emparejados y crea una clave nueva. No lo presiones al encender: en ese momento la tarjeta entra en modo de carga.

## Datos personales

- El sensor no guarda movimiento ni datos de la persona. Solo guarda su clave y los teléfonos emparejados.
- El texto actual del consentimiento `evaluacion_corporal` habla solo de la cámara. **Antes de que la app use este sensor hay que ampliar ese texto y subir su `textVersion`, o crear un propósito nuevo.**
- La clave aparece por el puerto USB: quien tenga la tarjeta en la mano puede leerla.

## Desarrollo

```sh
pio test -e native              # lógica, sin tarjeta
pio run -e banco -e bateria     # compila ambas versiones
pio run -e banco -t upload -t monitor   # carga por USB y muestra los mensajes
```

La lógica pura está en `lib/hercules_motion`; `src` contiene el sensor, el Bluetooth y la placa.

Cada compilación de GitHub Actions deja `sensor-torso-banco.bin` y `sensor-torso-bateria.bin`, listos para cargar en la dirección `0x0`.
