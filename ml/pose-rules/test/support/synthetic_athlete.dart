import 'dart:math' as math;

import 'package:hercules_pose_rules/hercules_pose_rules.dart';

/// Postura que se dibuja en un instante.
typedef Posture = ({double elbow, double hipOffset});

/// Genera poses sintéticas de una flexión vista de lado. Sin datos de personas.
class SyntheticAthlete {
  SyntheticAthlete({
    this.fps = 20,
    this.aspectRatio = 16 / 9,
    this.rightSide = false,
    this.noise = 0,
    this.onBack = false,
    int seed = 7,
  }) : _random = math.Random(seed);

  final int fps;
  final double aspectRatio;
  final bool rightSide;

  /// Desviación máxima de cada coordenada, relativa al alto de la imagen.
  final double noise;

  /// Refleja la postura: brazos hacia arriba, como en un press de banca.
  final bool onBack;
  final math.Random _random;
  Duration _now = Duration.zero;

  static const double topAngle = 172;
  static const double _arm = 0.15;
  static const double _ground = 0.85;

  Duration get _step => Duration(microseconds: 1000000 ~/ fps);

  /// Mantiene una postura.
  List<PoseFrame> hold(
    Duration duration, {
    double elbow = topAngle,
    double hipOffset = 0,
  }) =>
      _sample(duration, (_) => (elbow: elbow, hipOffset: hipOffset));

  /// Mueve el codo de [from] a [to], partiendo y frenando suave.
  List<PoseFrame> move(
    double from,
    double to, {
    Duration duration = const Duration(milliseconds: 1500),
    double hipOffset = 0,
  }) =>
      _sample(duration, (t) {
        final eased = (1 - math.cos(math.pi * t)) / 2;
        return (elbow: from + (to - from) * eased, hipOffset: hipOffset);
      });

  /// Una repetición completa, con una pausa arriba.
  List<PoseFrame> rep({
    double bottom = 80,
    double hipOffset = 0,
    Duration descent = const Duration(milliseconds: 1500),
  }) =>
      [
        ...move(topAngle, bottom, duration: descent, hipOffset: hipOffset),
        ...move(bottom, topAngle, hipOffset: hipOffset),
        ...hold(const Duration(milliseconds: 400)),
      ];

  /// Cuadros en que la cámara no ve a la persona.
  List<PoseFrame> hidden(Duration duration) =>
      _sample(duration, (_) => (elbow: topAngle, hipOffset: 0),
          visibility: 0.1);

  /// De pie, doblando el brazo como en un curl de bíceps.
  List<PoseFrame> standingCurl() => [
        for (var i = 0; i < 4 * fps; i++)
          _frame({
            'shoulder': (0.8, 0.3),
            'elbow': (0.8, 0.45),
            'wrist': (
              0.8 + 0.15 * math.sin(i / fps * math.pi).abs(),
              0.45 + 0.15 * math.cos(i / fps * math.pi),
            ),
            'hip': (0.8, 0.55),
            'ankle': (0.8, 0.9),
          }, 0.95),
      ];

  List<PoseFrame> _sample(
    Duration duration,
    Posture Function(double t) posture, {
    double visibility = 0.95,
  }) {
    final count = duration.inMicroseconds ~/ _step.inMicroseconds;
    return [
      for (var i = 1; i <= count; i++) _pose(posture(i / count), visibility),
    ];
  }

  PoseFrame _pose(Posture posture, double visibility) {
    // Muñeca y tobillo fijos en el suelo; el hombro baja sobre la muñeca.
    final half = posture.elbow / 2 * math.pi / 180;
    final height = 2 * _arm * math.sin(half);
    const wrist = (1.2, _ground);
    const ankle = (0.45, _ground - 0.03);
    final shoulder = (1.2, _ground - height);
    final elbow = (1.2 - _arm * math.cos(half), _ground - height / 2);
    final hip = (
      (shoulder.$1 + ankle.$1) / 2,
      (shoulder.$2 + ankle.$2) / 2 + posture.hipOffset,
    );
    return _frame({
      'shoulder': shoulder,
      'elbow': elbow,
      'wrist': wrist,
      'hip': hip,
      'ankle': ankle,
    }, visibility);
  }

  PoseFrame _frame(Map<String, (double, double)> joints, double visibility) {
    _now += _step;
    final points = List.filled(
      PoseFrame.landmarkCount,
      const PosePoint(0.5, 0.5, visibility: 0.2),
    );
    final prefix = rightSide ? 'right' : 'left';
    joints.forEach((name, position) {
      final id = '$prefix${name[0].toUpperCase()}${name.substring(1)}';
      points[PoseLandmark.values.byName(id).mediaPipeIndex] = PosePoint(
        (position.$1 + _jitter()) / aspectRatio,
        (onBack ? 1 - position.$2 : position.$2) + _jitter(),
        visibility: visibility,
      );
    });
    return PoseFrame.fromMediaPipe(
      timestamp: _now,
      landmarks: points,
      aspectRatio: aspectRatio,
    );
  }

  double _jitter() => (_random.nextDouble() * 2 - 1) * noise;
}
