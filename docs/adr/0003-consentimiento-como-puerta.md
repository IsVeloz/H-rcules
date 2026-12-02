# ADR 0003: El consentimiento es la puerta de cada dato

- Estado: aceptada
- Fecha: 2026-12-02

## Contexto
La Ley 21.719 exige consentimiento explícito para datos de salud y biométricos, revocable en todo momento.

## Decisión
- Los consentimientos se guardan como registros de solo agregar (otorgado o revocado), con versión del texto, fecha y actor. El estado vigente es el último registro por propósito.
- Todo módulo que lea o escriba datos de salud llama a `ConsentService.assertAllowed(sujeto, propósito)` antes de operar.
- Cada otorgamiento, revocación y acceso denegado queda en el registro de auditoría encadenado por hash.
- La identidad (correo, nombre) vive en el esquema `identity`; los datos de salud en `health`, unidos solo por un `subject_id` seudónimo.

## Consecuencias
Revocar es inmediato y verificable. La auditoría detecta alteraciones. Los módulos futuros (evaluación, programación, supervisión) no pueden saltarse la puerta sin que una prueba lo note.
