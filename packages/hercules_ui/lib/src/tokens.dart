import 'package:flutter/painting.dart';

/// Colores de la marca. Mismos valores que `tokens.json` del sistema de diseño.
abstract final class HxColors {
  /// Fondo principal.
  static const Color marmol = Color(0xFFF4EFE6);

  /// Tarjetas y superficies elevadas.
  static const Color marmolClaro = Color(0xFFFBF8F2);

  /// Bordes y divisores. Nunca como texto.
  static const Color piedra = Color(0xFFE2D9CA);

  /// Bordes de controles (3,2:1 sobre [marmol]).
  static const Color borde = Color(0xFF8F8574);

  /// Fondos decorativos. Nunca como texto.
  static const Color arenisca = Color(0xFFC9B79C);

  /// Texto principal y superficies oscuras (14,3:1 sobre [marmol]).
  static const Color bronce = Color(0xFF1C211F);

  /// Texto secundario (6,7:1 sobre [marmol]).
  static const Color bronceSuave = Color(0xFF4E5551);

  /// Color de marca (5,4:1 sobre [marmol]).
  static const Color patina = Color(0xFF2E6B5E);
  static const Color patinaOscura = Color(0xFF1F4D43);
  static const Color patinaTinte = Color(0xFFE1EDE7);

  /// Acento sobre fondos oscuros.
  static const Color patinaClara = Color(0xFF8FD3BE);

  /// Logros. Solo formas o texto de 24 px o más.
  static const Color oroBronce = Color(0xFFB07A3A);
  static const Color oroBronceTexto = Color(0xFF8A5A22);
  static const Color ambarTinte = Color(0xFFF6E9D3);

  static const Color error = Color(0xFFA3261B);
  static const Color errorTinte = Color(0xFFF8E3E0);
  static const Color neutralTinte = Color(0xFFECE5D8);
  static const Color neutralTexto = Color(0xFF3A403D);
}

/// Espaciado en px lógicos.
abstract final class HxSpace {
  static const double s1 = 4;
  static const double s2 = 8;
  static const double s3 = 12;
  static const double s4 = 16;
  static const double s6 = 24;
}

/// Radios de esquina.
abstract final class HxRadius {
  static const double sm = 8;
  static const double md = 12;
  static const double lg = 20;
  static const BorderRadius smAll = BorderRadius.all(Radius.circular(sm));
  static const BorderRadius mdAll = BorderRadius.all(Radius.circular(md));
  static const BorderRadius lgAll = BorderRadius.all(Radius.circular(lg));
  static const BorderRadius pill = BorderRadius.all(Radius.circular(999));
}

/// Tamaño táctil mínimo.
const double hxMinTouch = 44;

/// Estilos de texto. La familia es Inter; decláralo en tu pubspec.
abstract final class HxText {
  static const String family = 'Inter';

  static const TextStyle wordmark = TextStyle(
      fontFamily: family,
      fontSize: 40,
      height: 1.1,
      fontWeight: FontWeight.w800,
      letterSpacing: -0.8,
      color: HxColors.bronce);
  static const TextStyle display = TextStyle(
      fontFamily: family,
      fontSize: 56,
      height: 60 / 56,
      fontWeight: FontWeight.w800,
      letterSpacing: -1.1,
      color: HxColors.bronce);
  static const TextStyle h1 = TextStyle(
      fontFamily: family,
      fontSize: 28,
      height: 32 / 28,
      fontWeight: FontWeight.w700,
      color: HxColors.bronce);
  static const TextStyle h2 = TextStyle(
      fontFamily: family,
      fontSize: 20,
      height: 26 / 20,
      fontWeight: FontWeight.w600,
      color: HxColors.bronce);
  static const TextStyle cifra = TextStyle(
      fontFamily: family,
      fontSize: 48,
      height: 52 / 48,
      fontWeight: FontWeight.w700,
      color: HxColors.bronce);
  static const TextStyle body = TextStyle(
      fontFamily: family,
      fontSize: 15,
      height: 22 / 15,
      fontWeight: FontWeight.w400,
      color: HxColors.bronce);
  static const TextStyle small = TextStyle(
      fontFamily: family,
      fontSize: 13,
      height: 18 / 13,
      fontWeight: FontWeight.w400,
      color: HxColors.bronceSuave);
  static const TextStyle label = TextStyle(
      fontFamily: family,
      fontSize: 12,
      height: 16 / 12,
      fontWeight: FontWeight.w500,
      color: HxColors.bronceSuave);
}
