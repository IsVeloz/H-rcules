/// Puntos de MediaPipe Pose que usan las reglas, con su índice en la salida.
enum PoseLandmark {
  /// Hombro izquierdo.
  leftShoulder(11),

  /// Hombro derecho.
  rightShoulder(12),

  /// Codo izquierdo.
  leftElbow(13),

  /// Codo derecho.
  rightElbow(14),

  /// Muñeca izquierda.
  leftWrist(15),

  /// Muñeca derecha.
  rightWrist(16),

  /// Cadera izquierda.
  leftHip(23),

  /// Cadera derecha.
  rightHip(24),

  /// Tobillo izquierdo.
  leftAnkle(27),

  /// Tobillo derecho.
  rightAnkle(28);

  const PoseLandmark(this.mediaPipeIndex);

  /// Posición del punto en la lista de 33 de MediaPipe.
  final int mediaPipeIndex;
}

/// Punto en la imagen. El eje Y crece hacia abajo.
class PosePoint {
  /// Crea un punto con su [visibility], entre 0 y 1.
  const PosePoint(this.x, this.y, {this.visibility = 1});

  /// Coordenada horizontal.
  final double x;

  /// Coordenada vertical, creciente hacia abajo.
  final double y;

  /// Probabilidad de que el punto se vea en la imagen.
  final double visibility;

  /// Si las coordenadas y la visibilidad son números utilizables.
  bool get isFinite => x.isFinite && y.isFinite && visibility.isFinite;
}

/// Pose detectada en un cuadro de video.
class PoseFrame {
  PoseFrame._(this.timestamp, this._points);

  /// Crea un cuadro desde los 33 puntos normalizados de MediaPipe.
  ///
  /// MediaPipe divide X por el ancho e Y por el alto. Si la imagen no es
  /// cuadrada, eso deforma los ángulos, así que aquí se corrige con
  /// [aspectRatio] (ancho dividido por alto, ya aplicada la rotación).
  factory PoseFrame.fromMediaPipe({
    required Duration timestamp,
    required List<PosePoint> landmarks,
    required double aspectRatio,
  }) {
    if (landmarks.length != landmarkCount) {
      throw ArgumentError.value(
        landmarks.length,
        'landmarks',
        'Se esperaban $landmarkCount puntos',
      );
    }
    if (!aspectRatio.isFinite || aspectRatio <= 0) {
      throw ArgumentError.value(
        aspectRatio,
        'aspectRatio',
        'Debe ser un número mayor que cero',
      );
    }
    return PoseFrame._(
      timestamp,
      List.unmodifiable([
        for (final point in landmarks)
          PosePoint(point.x * aspectRatio, point.y,
              visibility: point.visibility),
      ]),
    );
  }

  /// Cantidad de puntos que entrega MediaPipe Pose por persona.
  static const int landmarkCount = 33;

  /// Momento del cuadro, medido desde el inicio del video.
  final Duration timestamp;

  final List<PosePoint> _points;

  /// Punto [landmark], con la misma escala en ambos ejes.
  PosePoint operator [](PoseLandmark landmark) =>
      _points[landmark.mediaPipeIndex];
}
