import 'dart:math' as math;

import 'pose_frame.dart';

/// Ángulo en [vertex], en grados de 0 a 180, entre [a] y [b].
///
/// Devuelve `null` si dos puntos coinciden y el ángulo no existe.
double? jointAngle(PosePoint a, PosePoint vertex, PosePoint b) {
  final ax = a.x - vertex.x;
  final ay = a.y - vertex.y;
  final bx = b.x - vertex.x;
  final by = b.y - vertex.y;
  final cross = ax * by - ay * bx;
  final dot = ax * bx + ay * by;
  if (cross == 0 && dot == 0) return null;
  return math.atan2(cross.abs(), dot) * 180 / math.pi;
}

/// Inclinación de la recta [a]-[b] respecto de la horizontal, de 0 a 90 grados.
double inclination(PosePoint a, PosePoint b) =>
    math.atan2((b.y - a.y).abs(), (b.x - a.x).abs()) * 180 / math.pi;

/// Si [point] queda por debajo de la recta [a]-[b] en la imagen.
///
/// La recta no puede ser vertical.
bool isBelowLine(PosePoint point, PosePoint a, PosePoint b) {
  final lineY = a.y + (point.x - a.x) * (b.y - a.y) / (b.x - a.x);
  return point.y > lineY;
}
