# hercules_ui

Sistema de diseño de Hércules para Flutter: tokens de la marca, tema Material 3 y 12 componentes. Es el equivalente en Dart de la biblioteca React del sistema de marca (`window.Hercules`), con los mismos nombres y el prefijo `Hx` (en Dart, la prop `required` de `SwitchRow` se llama `isRequired`).

## Uso

```yaml
dependencies:
  hercules_ui:
    path: ../hercules_ui
```

```dart
import 'package:hercules_ui/hercules_ui.dart';

MaterialApp(theme: hxTheme(), home: ...);
```

## Componentes

| Widget | Uso |
| --- | --- |
| `HxButton` | Acción principal, de marca, secundaria o enlace |
| `HxTextField` | Campo con etiqueta, ayuda y error |
| `HxSwitchRow` | Permiso de consentimiento |
| `HxChip` | Selección de programa, ejercicio o filtro |
| `HxBadge` | Estado o prioridad |
| `HxCard` | Superficie clara u oscura |
| `HxExerciseRow` | Fila de ejercicio del plan |
| `HxProgressBar` | Avance hacia una meta |
| `HxNotice` | Aviso, límite clínico o error |
| `HxTabBar` | Barra de pestañas inferior |
| `HxStatTile` | Cifra destacada |
| `HxYesNoQuestion` | Pregunta sí/no del PAR-Q |

## Tipografía

El tema usa la familia **Inter**. Descarga Inter de Google Fonts (licencia OFL), copia los archivos a `assets/fonts/` y descomenta la sección `fonts` del `pubspec.yaml`.

## Verificación

```sh
flutter pub get
flutter analyze
flutter test
cd example && flutter run
```

Requiere Flutter 3.50 o superior. Los componentes importan `package:material_ui/material_ui.dart`, que reemplaza a `package:flutter/material.dart` desde Flutter 3.47.
