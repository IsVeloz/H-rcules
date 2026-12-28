# Guía de armado desde cero

Para armar el sensor sin saber electrónica y sin soldar. Son dos placas unidas por cinco cables, alimentadas por USB.

> Nadie ha probado todavía este montaje con las piezas reales. Si algo no coincide con la guía, detente y pregunta antes de seguir.

## Qué es cada cosa

- **ESP32:** la placa negra. Es un computador pequeño con Bluetooth, y ahí va el programa.
- **GY-521:** la placa azul pequeña. Mide el movimiento.
- **Pin:** cada patita metálica de una placa. Tiene su nombre impreso al lado.
- **Cable Dupont hembra-hembra:** un cable con un conector hueco en cada punta. Se empuja sobre el pin y queda firme, sin soldar.

## 1. Comprar

Precios en CLP vistos el 28 de diciembre de 2026, sin despacho.

| Pieza | Precio |
|---|---|
| [ESP32 de 30 pines](https://mcielectronics.cl/shop/product/tarjeta-de-desarrollo-esp32-con-wifi-bluetooth-dual-core/) (MCI Electronics) | $8.990 |
| [40 cables Dupont hembra-hembra](https://mcielectronics.cl/shop/product/cable-dupont-hembra-hembra-20cm-pack-40-unidades-2/) (MCI Electronics) | $2.990 |
| [Sensor GY-521](https://hubot.cl/producto/modulo-acelerometro-giroscopico-3-ejes-gy-521/) (Hubot) | $3.900 |
| **Total** | **$15.880** |

También necesitas un cable micro USB **de datos**. Algunos cables solo cargan: si con uno puedes pasar fotos de un aparato al computador, sirve.

**Pregunta antes de pagar.** El GY-521 suele venderse con los pines sueltos, y así habría que soldarlos. Ninguna de las tiendas revisadas aclara cómo viene. Puedes copiar este mensaje:

> Hola. ¿El módulo GY-521 (MPU-6050) viene con los pines ya soldados a la placa? Si vienen sueltos, ¿pueden entregarlo soldado? No tengo cautín.

Haz la misma pregunta a MCI por la ESP32. Si Hubot dice que no, pregunta en [Max Electrónica](https://maxelectronica.cl/acceleracion/200-modulo-sensor-de-3-ejes-acelerometro-y-giroscopio-gy-521-6dof-mpu-6050.html) ($4.490). MechatronicStore [suelda pines](https://www.mechatronicstore.cl/servicio-soldadura/) desde $10.000, solo en productos comprados ahí, y el 28 de diciembre no tenía este sensor.

## 2. Cargar el programa

Primero solo la ESP32, **sin el sensor**. Necesitas un computador con Chrome o Edge.

1. Entra a GitHub con tu cuenta y abre las [compilaciones del sensor](https://github.com/IsVeloz/H-rcules/actions/workflows/torso-sensor.yml?query=is%3Asuccess). Entra a la primera de la lista, baja hasta **Artifacts** y descarga `firmware-torso-sensor`.
2. Descomprime el archivo. Vas a usar `sensor-torso-banco.bin`. El otro es para la versión con batería.
3. Conecta la ESP32 al computador con el cable USB. Debe encenderse una luz.
4. Abre el [cargador web de Espressif](https://espressif.github.io/esptool-js/), el fabricante del chip.
5. En **Program**, presiona **Connect** y elige el puerto que diga `CP210x`, `CH340` o `USB Serial`.
6. En la dirección (*Flash Address*) escribe `0x0`. **Viene con `0x1000` y hay que cambiarlo.** Elige el archivo `sensor-torso-banco.bin`.
7. Presiona **Program** y espera a que llegue al 100 %. Después presiona **Disconnect**.

| Problema | Solución |
|---|---|
| No aparece ningún puerto | Prueba otro cable USB. Si sigue igual, instala el [controlador CP210x](https://www.silabs.com/developer-tools/usb-to-uart-bridge-vcp-drivers) y reinicia el navegador |
| Se queda intentando conectar | Mantén presionado el botón **BOOT** de la placa, presiona **Connect** y suéltalo cuando conecte |

## 3. Ver los mensajes

1. En la misma página, en **Console**, deja la velocidad en `115200` y presiona **Start**. Elige el mismo puerto.
2. Presiona **Reset**. Entre otras líneas, debe aparecer algo así, con tus propios números:

```
Bluetooth listo: Hercules-A1B2, clave de emparejamiento 482913
Error: sensor no detectado (id 0x00). Revisa 3V3, GND, D21 y D22.
```

**Ese error es correcto por ahora**, porque el sensor aún no está conectado. Anota la clave de 6 dígitos. La luz azul debe parpadear rápido.

## 4. Conectar los cinco cables

**Desconecta el cable USB.** No conectes ni muevas cables con la placa encendida.

![Los cinco cables](cinco-cables.svg)

| Cable | Del GY-521 | A la ESP32 | Para qué sirve |
|---|---|---|---|
| 1, azul | SCL | D22 | Marca el ritmo de los datos |
| 2, verde | SDA | D21 | Lleva los datos |
| 3, morado | INT | D19 | Avisa que hay una medición nueva |
| 4, negro | GND | GND | Completa el circuito |
| 5, rojo | VCC | 3V3 | Da energía al sensor |

- Guíate por el **nombre impreso**, no por la posición. La ESP32 puede tener más de un GND y sirve cualquiera.
- Entre D21 y D22 suele haber otros dos pines, RX0 y TX0. No los uses.
- **VCC va a 3V3, nunca a VIN.** VIN entrega más voltaje.
- Tira suavemente de cada cable para comprobar que quedó firme.

Antes de seguir, lee en voz alta los cinco pares y revisa cada uno. Un error entre 3V3 y GND puede dañar las placas. Si quieres, envía una foto antes de encender.

## 5. Encender y comprobar

1. Deja las placas sobre una superficie que no sea metálica y conecta el USB. **Si algo se calienta o huele a quemado, desconéctalo de inmediato.**
2. Abre la consola como en el paso 3 y presiona **Reset**. Ahora debe aparecer:

```
Bluetooth listo: Hercules-A1B2, clave de emparejamiento 482913
Sensor listo (id 0x68)
Aceleración en g: x=0.02 y=-0.01 z=1.01
```

3. La última línea se repite cada segundo. Con el sensor plano y quieto, uno de los tres números queda cerca de 1 o −1, y los otros cerca de 0. Ese 1 es la gravedad.
4. Gira el sensor: el 1 debe pasar a otra letra. **Si ocurre, funciona.**

| Lo que ves | Qué hacer |
|---|---|
| `sensor no detectado (id 0x00)` | Desconecta el USB. Revisa el rojo y el negro, y que el azul y el verde no estén cruzados |
| `sensor no detectado` con otro id | Los cables están bien, pero el sensor trae otro chip. Anota el id y envíalo |
| `el sensor dejó de responder` | Revisa el cable morado, de INT a D19 |
| No aparece nada | Revisa que la velocidad sea `115200` y presiona **Reset** |

## 6. Probar el Bluetooth

1. Instala **nRF Connect** en el teléfono, de Nordic Semiconductor. Es una app de prueba; la de Hércules todavía no lee el sensor.
2. Busca `Hercules-` seguido de tus letras y presiona **Connect**. Ingresa la clave de 6 dígitos.
3. Abre el servicio que empieza con `7b1e0001`.
4. En `7b1e0003`, activa las notificaciones con el ícono de flechas hacia abajo.
5. En `7b1e0004`, escribe `01` y envíalo. La luz azul queda fija y en `7b1e0003` los datos cambian sin parar.
6. Para detenerlo, escribe `02`.

## 7. Usarlo sin el computador

Conecta la ESP32 a un **cargador portátil USB** (*power bank*) con el mismo cable. No hay que soldar ni manejar una batería suelta.

- Algunos cargadores se apagan solos porque la placa consume poco. Si te pasa, prueba con otro.
- Para llevarlo en el cuerpo, las placas deben ir en una caja plástica cerrada y fija a una banda elástica. No las uses descubiertas sobre la piel ni con sudor.
- Para probar la idea, basta con sostenerlo en la mano y moverlo.

No armes la [versión con batería integrada](bateria.md) sin ayuda de alguien con experiencia.
