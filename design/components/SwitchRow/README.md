# SwitchRow

Fila de permiso con interruptor, usada en la pantalla de consentimiento.

## Uso

- Un permiso por fila, título corto y descripción de una línea.
- Los permisos obligatorios usan `required`: muestran «Requerido» y no se pueden apagar.
- Cada cambio debe registrarse en el módulo de consentimiento con versión y fecha.

Props en `components/index.d.ts` (`SwitchRowProps`). Equivalente Flutter: `HxSwitchRow` en el paquete `hercules_ui`.
