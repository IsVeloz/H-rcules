# Protocolo Bluetooth del sensor de torso, versión 1

Contrato entre el firmware y la app. Los enteros van en *little-endian*. Un cambio incompatible sube la versión del protocolo.

- **Nombre anunciado:** `Hercules-XXXX`. La app debe buscar por el UUID del servicio, no por el nombre.
- **Seguridad:** emparejamiento con clave de 6 dígitos (LE Secure Connections) y cifrado. Sin eso, el sensor corta la conexión.
- **Conexiones:** un teléfono a la vez.

## Servicio `7b1e0001-5c0a-4e57-9d3b-4c8f6a2e9b10`

| Característica | UUID | Operaciones |
|---|---|---|
| Información | `7b1e0002-…` | Leer |
| Movimiento | `7b1e0003-…` | Notificar |
| Control | `7b1e0004-…` | Escribir |
| Estado | `7b1e0005-…` | Leer, notificar |

La versión con batería agrega el servicio estándar de batería (`0x180F`, característica `0x2A19`).

## Información (10 bytes)

| Byte | Tipo | Campo | Valor actual |
|---|---|---|---|
| 0 | u8 | Versión del protocolo | 1 |
| 1 a 3 | u8 × 3 | Versión del firmware | 0, 1, 0 |
| 4 | u16 | Muestras por segundo | 100 |
| 6 | u16 | Rango del giroscopio, ±°/s | 1000 |
| 8 | u8 | Rango del acelerómetro, ±g | 8 |
| 9 | u8 | Máximo de muestras por paquete | 10 |

Valor físico = cuenta × rango / 32768.

## Control (1 byte)

| Valor | Acción |
|---|---|
| `0x01` | Iniciar el envío. Reinicia la secuencia y el contador de pérdidas. |
| `0x02` | Detener el envío |
| `0x03` | Calibrar el giroscopio. El sensor debe estar quieto 2 segundos. |

El firmware ignora cualquier otro valor. La app debe suscribirse a Movimiento **antes** de escribir `0x01`. Al desconectarse, el envío se detiene.

## Movimiento (8 + 12 × n bytes)

| Byte | Tipo | Campo |
|---|---|---|
| 0 | u16 | Secuencia; vuelve a 0 después de 65535 |
| 2 | u8 | Cantidad de muestras `n` |
| 3 | u8 | Marcas: bit 0, giroscopio calibrado; bit 1, hubo una pérdida antes de este paquete |
| 4 | u32 | Milisegundos desde el encendido, de la primera muestra |
| 8 | i16 × 6 × n | Aceleración x, y, z y giro x, y, z de cada muestra |

Dentro de un paquete las muestras son consecutivas: el tiempo de la muestra `i` es `primera + i × 10 ms`. `n` depende del MTU: 10 con 185 o más, 1 con el mínimo de 23. Un salto en la secuencia también indica pérdida.

**Ejemplo:** una muestra a los 1000 ms, calibrada, con aceleración `(4096, −1, 0)` y giro `(328, 0, −328)`:

```
00 00 01 01 E8 03 00 00 00 10 FF FF 00 00 48 01 00 00 B8 FE
```

Es 1 g en x y unos ±10 °/s en x y z. La prueba `test_packet_matches_documented_bytes` verifica este ejemplo.

## Estado (8 bytes)

| Byte | Tipo | Campo |
|---|---|---|
| 0 | u8 | Versión del protocolo |
| 1 | u8 | 0 en espera, 1 enviando, 2 calibrando, 3 falla del sensor |
| 2 | u8 | Calibración: 0 sin hacer, 1 en curso, 2 lista, 3 falló porque se movió |
| 3 | u8 | Marcas: bit 0, batería baja; bit 1, giroscopio calibrado |
| 4 | u32 | Muestras perdidas desde el último inicio |

El contador es aproximado y sirve para diagnóstico. Para ubicar una pérdida en el tiempo, usa la secuencia y las marcas de cada paquete.
