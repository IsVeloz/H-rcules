import 'package:material_ui/material_ui.dart';

import 'tokens.dart';

/// Tema Material 3 de Hércules.
ThemeData hxTheme() {
  const ColorScheme scheme = ColorScheme(
    brightness: Brightness.light,
    primary: HxColors.bronce,
    onPrimary: Colors.white,
    secondary: HxColors.patina,
    onSecondary: HxColors.marmol,
    tertiary: HxColors.oroBronce,
    onTertiary: HxColors.bronce,
    error: HxColors.error,
    onError: Colors.white,
    surface: HxColors.marmol,
    onSurface: HxColors.bronce,
    surfaceContainerLowest: Colors.white,
    surfaceContainerLow: HxColors.marmolClaro,
    outline: HxColors.borde,
    outlineVariant: HxColors.piedra,
  );
  final ThemeData base = ThemeData(
      useMaterial3: true, colorScheme: scheme, fontFamily: HxText.family);
  return base.copyWith(
    scaffoldBackgroundColor: HxColors.marmol,
    textTheme: base.textTheme.copyWith(
      headlineSmall: HxText.h1,
      titleLarge: HxText.h2,
      bodyLarge: HxText.body,
      bodyMedium: HxText.body,
      bodySmall: HxText.small,
      labelSmall: HxText.label,
    ),
    materialTapTargetSize: MaterialTapTargetSize.padded,
    focusColor: HxColors.patina.withValues(alpha: 0.24),
    dividerColor: HxColors.piedra,
  );
}
