/// Umbrales de la flexo-extensión.
///
/// Son valores iniciales de diseño, no clínicos: deben calibrarse con videos
/// etiquetados por jueces antes de usarse con personas (puerta G2).
class PushUpConfig {
  /// Crea una configuración; los ángulos van en grados.
  const PushUpConfig({
    this.minVisibility = 0.5,
    this.lockoutAngle = 155,
    this.depthAngle = 95,
    this.minAttemptRange = 35,
    this.reversalAngle = 15,
    this.minBodyLineAngle = 160,
    this.maxBodyInclination = 40,
    this.bodyLineTolerance = const Duration(milliseconds: 300),
    this.minDescent = const Duration(milliseconds: 700),
    this.maxGap = const Duration(milliseconds: 500),
  })  : assert(minVisibility >= 0 && minVisibility <= 1),
        assert(depthAngle > 0 && lockoutAngle < 180),
        assert(reversalAngle > 0 && reversalAngle < minAttemptRange),
        assert(lockoutAngle - depthAngle > minAttemptRange),
        assert(minBodyLineAngle > 0 && minBodyLineAngle < 180),
        assert(maxBodyInclination > 0 && maxBodyInclination < 90);

  /// Visibilidad mínima de cada punto para confiar en el cuadro.
  final double minVisibility;

  /// Ángulo del codo desde el que el brazo se considera extendido.
  final double lockoutAngle;

  /// Ángulo del codo al que hay que llegar abajo.
  final double depthAngle;

  /// Recorrido mínimo del codo para contar un intento; menos es un ajuste.
  final double minAttemptRange;

  /// Cuánto debe devolverse el codo para aceptar un cambio de dirección.
  final double reversalAngle;

  /// Ángulo mínimo hombro-cadera-tobillo con el cuerpo alineado.
  final double minBodyLineAngle;

  /// Inclinación máxima del cuerpo para estar en posición de flexión.
  final double maxBodyInclination;

  /// Tiempo acumulado con la cadera desalineada que invalida la repetición.
  final Duration bodyLineTolerance;

  /// Bajada más corta que esto genera un aviso, sin invalidar.
  final Duration minDescent;

  /// Tiempo sin ver a la persona tras el que se descarta lo que iba en curso.
  final Duration maxGap;
}
