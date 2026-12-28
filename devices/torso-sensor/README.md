# Sensor de torso

Accesorio opcional que mide el movimiento del torso con una ESP32 y lo envía por Bluetooth a la app. La cámara sigue siendo la fuente principal; el sensor ayuda cuando el cuerpo queda tapado o fuera de cuadro. Ver [ADR 0005](../../docs/adr/0005-sensor-de-torso.md).

> **Estado:** el firmware compila y su lógica pasa las pruebas en el computador. Todavía no se ha probado en una tarjeta real ni con personas. No es un dispositivo médico.

![Conexiones](docs/conexiones.svg)

## Lista de compra

Precios en CLP vistos el 28 de diciembre de 2026, sin despacho. Confirma el stock antes de comprar.

### Etapa 1: probar en la mesa

| Pieza | Precio |
|---|---|
| [ESP32 de 30 pines](https://mcielectronics.cl/shop/product/tarjeta-de-desarrollo-esp32-con-wifi-bluetooth-dual-core/) (MCI Electronics) | $8.990 |
| [Módulo GY-521 con MPU-6050](https://maxelectronica.cl/acceleracion/200-modulo-sensor-de-3-ejes-acelerometro-y-giroscopio-gy-521-6dof-mpu-6050.html) (Max Electrónica) | $4.490 |
| **Subtotal** | **$13.480** |

También necesitas una *protoboard*, cinco cables Dupont y un cable micro USB **de datos**. Si los pines del GY-521 vienen sueltos, hay que soldarlos.

### Etapa 2: usarlo en el cuerpo

| Pieza | Precio |
|---|---|
| [Batería Li-Po de 2000 mAh](https://maxelectronica.cl/fuentes-de-alimentacion/910-bateria-li-po-37v-74wh-2000mah-modelo-103450-con-conector-jst-ph20.html) | $7.990 |
| [Cargador TP4056 con salida protegida](https://maxelectronica.cl/fuentes-de-alimentacion/175-modulo-cargador-de-bateria-li-ion-lipo-micro-usb-tp4056-incluye-salida-con-proteccion.html) (quedaba 1) | $1.990 |
| [Elevador MT3608](https://maxelectronica.cl/fuentes-de-alimentacion/399-modulo-convertidor-step-up-dc-dc-fuente-de-poder-regulable-2a-mt3608.html) | $2.490 |
| **Subtotal** | **$12.470** |

Sin cotizar: interruptor deslizante, dos resistencias de 100 kΩ, un condensador de 100 nF, banda elástica ajustable y caja rígida. Necesitas cautín y multímetro. Si compras otro TP4056, debe tener los pines `OUT+` y `OUT−`; los que solo traen `B+` y `B−` no sirven aquí.

## Etapa 1: armado y prueba

1. Con el USB desconectado, une los cinco cables:

   | GY-521 | ESP32 |
   |---|---|
   | VCC | 3V3 |
   | GND | GND |
   | SDA | D21 |
   | SCL | D22 |
   | INT | D19 |

2. Instala [PlatformIO](https://platformio.org/platformio-ide) y, si el computador no reconoce la tarjeta, el controlador USB que enlaza la tienda.
3. Conecta el USB y, desde esta carpeta, carga el firmware:

   ```sh
   pio run -e banco -t upload -t monitor
   ```

   Si se queda en `Connecting…`, mantén presionado BOOT hasta que empiece a escribir.
4. El monitor debe mostrar `Sensor listo (id 0x68)`, la clave de emparejamiento y la aceleración cada segundo. Con el módulo quieto y plano, un eje marca cerca de 1 g (o −1) y los otros dos cerca de 0.
5. Prueba el Bluetooth con la app nRF Connect: conecta `Hercules-XXXX`, ingresa la clave, suscríbete a la característica `7b1e0003-…` y escribe `01` en `7b1e0004-…`. Deben llegar unas 10 notificaciones por segundo si el teléfono negoció un MTU de 185 o más.

### Si algo falla

| Síntoma | Qué revisar |
|---|---|
| `sensor no detectado (id 0x00)` | VCC, GND, y que SDA y SCL no estén cruzados |
| `sensor no detectado` con otro id | El módulo trae un chip distinto; anota el id |
| `el sensor dejó de responder` | El cable de INT a D19 |
| El teléfono pide una clave que ya no sirve | Olvida el dispositivo en el teléfono y empareja de nuevo |

## Etapa 2: batería

**Una Li-Po mal conectada puede incendiarse.** El módulo no protege contra polaridad invertida. Si no has trabajado con estas baterías, pide que alguien con experiencia revise el circuito antes de conectarla.

1. Mide con el multímetro qué cable de la batería es positivo. No confíes en el color ni en el conector.
2. Une la batería a `B+` y `B−`, y la salida `OUT+` y `OUT−` al MT3608 pasando por el interruptor.
3. **Con la ESP32 desconectada**, gira el potenciómetro del MT3608 hasta medir 5,0 V en su salida.
4. Apaga el interruptor. Conecta la salida del MT3608 a VIN y GND, y arma el divisor hacia D34.
5. Con la batería apagada, carga la versión con batería por USB: `pio run -e bateria -t upload`. Desconecta el USB y enciende el interruptor.

Reglas de uso:

- Carga la batería con el interruptor apagado, sobre una superficie que no se queme y a la vista. **Nunca con el sensor puesto.**
- No conectes el USB de la ESP32 con el interruptor encendido.
- Usa el sensor dentro de una caja rígida, sin tornillos ni puntas contra la batería. Si se hincha, se golpea o se calienta, deja de usarla y llévala a un punto de reciclaje.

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
```

La lógica pura está en `lib/hercules_motion`; `src` contiene el sensor, el Bluetooth y la placa. El formato de los datos está en [docs/protocolo-ble.md](docs/protocolo-ble.md).
