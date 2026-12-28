# Batería integrada (avanzado)

> **Este montaje exige soldar y manejar una batería de litio.** Si estás partiendo, usa un cargador portátil USB, como indica la [guía de armado](guia-armado.md). Este documento es para quien ya tiene experiencia o cuenta con alguien que la tenga.

![Conexiones con batería](conexiones.svg)

## Piezas

Precios en CLP vistos el 28 de diciembre de 2026, sin despacho.

| Pieza | Precio |
|---|---|
| [Batería Li-Po de 2000 mAh](https://maxelectronica.cl/fuentes-de-alimentacion/910-bateria-li-po-37v-74wh-2000mah-modelo-103450-con-conector-jst-ph20.html) | $7.990 |
| [Cargador TP4056 con salida protegida](https://maxelectronica.cl/fuentes-de-alimentacion/175-modulo-cargador-de-bateria-li-ion-lipo-micro-usb-tp4056-incluye-salida-con-proteccion.html) (quedaba 1) | $1.990 |
| [Elevador MT3608](https://maxelectronica.cl/fuentes-de-alimentacion/399-modulo-convertidor-step-up-dc-dc-fuente-de-poder-regulable-2a-mt3608.html) | $2.490 |
| **Subtotal** | **$12.470** |

Sin cotizar: interruptor deslizante, dos resistencias de 100 kΩ, un condensador de 100 nF, banda elástica ajustable y caja rígida. Necesitas cautín y multímetro. Si compras otro TP4056, debe tener los pines `OUT+` y `OUT−`; los que solo traen `B+` y `B−` no sirven aquí.

## Armado

**Una Li-Po mal conectada puede incendiarse.** El módulo no protege contra polaridad invertida. Si no has trabajado con estas baterías, pide que alguien con experiencia revise el circuito antes de conectarla.

1. Mide con el multímetro qué cable de la batería es positivo. No confíes en el color ni en el conector.
2. Une la batería a `B+` y `B−`, y la salida `OUT+` y `OUT−` al MT3608 pasando por el interruptor.
3. **Con la ESP32 desconectada**, gira el potenciómetro del MT3608 hasta medir 5,0 V en su salida.
4. Apaga el interruptor. Conecta la salida del MT3608 a VIN y GND, y arma el divisor hacia D34.
5. Con la batería apagada, carga la versión con batería por USB: `pio run -e bateria -t upload`. Desconecta el USB y enciende el interruptor.

## Reglas de uso

- Carga la batería con el interruptor apagado, sobre una superficie que no se queme y a la vista. **Nunca con el sensor puesto.**
- No conectes el USB de la ESP32 con el interruptor encendido.
- Usa el sensor dentro de una caja rígida, sin tornillos ni puntas contra la batería. Si se hincha, se golpea o se calienta, deja de usarla y llévala a un punto de reciclaje.
