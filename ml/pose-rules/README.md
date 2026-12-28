# Reglas de pose

Paquete Dart puro (`hercules_pose_rules`) que cuenta repeticiones y revisa la técnica sobre los 33 puntos de MediaPipe Pose. Corre dentro de la app: no abre la cámara, no guarda datos y no usa la red. Ver [ADR 0004](../../docs/adr/0004-reglas-de-pose-en-dart.md).

| Ejercicio | Estado |
|---|---|
| Flexo-extensiones | 🟡 Reglas listas con movimientos sintéticos; falta validar con personas |
| Abdominales, barras, burpees, plancha | ⏳ Por construir |

## Uso

```dart
final counter = PushUpCounter();

// Por cada cuadro que entrega MediaPipe:
final update = counter.update(PoseFrame.fromMediaPipe(
  timestamp: timestamp,      // desde el inicio del video
  landmarks: landmarks,      // los 33 puntos normalizados
  aspectRatio: width / height, // de la imagen ya rotada
));
showCue(update.cue?.message);

// Al terminar la serie:
final summary = counter.summary;
```

La persona va de lado, con todo el cuerpo en la imagen y el teléfono nivelado. Quien integre el paquete debe comprobar antes el consentimiento `evaluacion_corporal`.

## Qué revisa

| Regla | Umbral inicial | Efecto |
|---|---|---|
| Profundidad | Codo a 95° o menos | Invalida |
| Extensión | Codo a 155° o más | Invalida |
| Cadera alineada | Hombro-cadera-tobillo a 160° o más; tolera menos de 300 ms acumulados | Invalida |
| Ritmo de bajada | 700 ms o más | Solo avisa |

Los umbrales están en `PushUpConfig`. **Son valores de diseño, no clínicos ni validados.**

## Límites conocidos

- El ángulo se mide en 2D: si la persona no está bien de lado, el codo se ve más cerrado o más abierto de lo que está.
- No contempla variantes, como apoyar las rodillas o elevar los pies.
- Las pruebas usan un cuerpo sintético con temblor simulado, no la salida real de MediaPipe.

## Puerta G2

Antes de usarlo con personas, el conteo debe llegar a 90 % de acuerdo con jueces humanos sobre videos etiquetados. Los videos no se guardan en este repositorio.

## Desarrollo

```sh
dart pub get
dart format --output=none --set-exit-if-changed .
dart analyze --fatal-infos
dart test
```
