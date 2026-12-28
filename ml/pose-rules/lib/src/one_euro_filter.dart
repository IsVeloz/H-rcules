import 'dart:math' as math;

/// Filtro One Euro: suaviza el temblor en reposo sin atrasar lo rápido.
///
/// Casiez, Roussel y Vogel, CHI 2012.
class OneEuroFilter {
  /// Crea un filtro; [minCutoff] y [derivativeCutoff] van en hercios.
  OneEuroFilter({
    required this.minCutoff,
    required this.beta,
    this.derivativeCutoff = 1,
  });

  /// Frecuencia de corte con la señal quieta.
  final double minCutoff;

  /// Cuánto sube la frecuencia de corte con la velocidad.
  final double beta;

  /// Frecuencia de corte de la velocidad estimada.
  final double derivativeCutoff;

  double? _value;
  double _derivative = 0;

  /// Filtra [raw], medido [elapsed] después del valor anterior.
  double filter(double raw, Duration elapsed) {
    final previous = _value;
    final seconds = elapsed.inMicroseconds / Duration.microsecondsPerSecond;
    if (previous == null || seconds <= 0) return _value = raw;

    final rawDerivative = (raw - previous) / seconds;
    _derivative +=
        _alpha(derivativeCutoff, seconds) * (rawDerivative - _derivative);
    final cutoff = minCutoff + beta * _derivative.abs();
    return _value = previous + _alpha(cutoff, seconds) * (raw - previous);
  }

  /// Olvida la señal anterior.
  void reset() {
    _value = null;
    _derivative = 0;
  }

  static double _alpha(double cutoff, double seconds) {
    final tau = 1 / (2 * math.pi * cutoff);
    return 1 / (1 + tau / seconds);
  }
}
