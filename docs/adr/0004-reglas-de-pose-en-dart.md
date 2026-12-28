# ADR 0004: Reglas de pose en Dart puro

- Estado: propuesta
- Fecha: 2026-12-28

## Contexto
El conteo de repeticiones y la revisión de técnica deben correr en el teléfono, en tiempo real y sin enviar imágenes. MediaPipe entrega 33 puntos por cuadro; falta decidir dónde y cómo se interpretan.

## Decisión
- Las reglas viven en `ml/pose-rules` como paquete Dart sin dependencias de producción ni de Flutter. La app lo importa y le pasa los puntos.
- Se usan reglas geométricas con umbrales explícitos (ángulos, tiempos y una máquina de estados), no un modelo entrenado.
- El tiempo llega con cada cuadro. El mismo video produce siempre el mismo resultado.
- El resultado contiene métricas y fallas, nunca imágenes ni puntos del cuerpo.

## Consecuencias
Cada falla se puede explicar a la persona y al profesional, y las reglas se prueban sin teléfono ni cámara. A cambio, cada ejercicio necesita sus propias reglas y los umbrales deben calibrarse con videos etiquetados. Si las reglas no llegan al 90 % de acuerdo de la puerta G2, se evaluará un clasificador entrenado.
