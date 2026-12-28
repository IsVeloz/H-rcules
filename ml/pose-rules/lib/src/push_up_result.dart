/// Falla de técnica de una repetición.
enum PushUpFault {
  /// El codo no llegó a la profundidad pedida.
  insufficientDepth(invalidates: true),

  /// Volvió a bajar sin extender los brazos.
  incompleteLockout(invalidates: true),

  /// La cadera cayó bajo la línea del cuerpo.
  hipSag(invalidates: true),

  /// La cadera subió sobre la línea del cuerpo.
  hipPike(invalidates: true),

  /// Bajó demasiado rápido.
  fastDescent(invalidates: false);

  const PushUpFault({required this.invalidates});

  /// Si la repetición deja de ser válida; si no, es solo un aviso.
  final bool invalidates;
}

/// Si el cuadro sirve para analizar.
enum PoseTracking {
  /// La persona se ve y está en posición.
  ok,

  /// Faltan puntos del cuerpo en la imagen.
  notVisible,

  /// Se ve el cuerpo, pero no de lado y en posición de flexión.
  notInPosition,
}

/// Momento del movimiento.
enum PushUpPhase {
  /// Falta ver los brazos extendidos para partir.
  waiting,

  /// Arriba, con los brazos extendidos.
  top,

  /// Bajando.
  lowering,

  /// Subiendo.
  rising,
}

/// Indicación para mostrar o decir a la persona.
enum PushUpCue {
  /// Alejar el teléfono hasta que entre todo el cuerpo.
  showFullBody,

  /// Ponerse de lado a la cámara, en posición de flexión.
  getInPosition,

  /// Extender los brazos para partir.
  extendArmsToStart,

  /// Bajar más.
  goLower,

  /// Extender los brazos arriba.
  extendArms,

  /// Subir la cadera.
  raiseHips,

  /// Bajar la cadera.
  lowerHips,

  /// Bajar más lento.
  slowDown,

  /// Repetición bien hecha.
  goodRep,
}

/// Repetición terminada, válida o no. Solo contiene métricas.
class PushUpRep {
  /// Crea el resultado de una repetición.
  PushUpRep({
    required this.start,
    required this.end,
    required this.descent,
    required this.minElbowAngle,
    required Set<PushUpFault> faults,
  }) : faults = Set.unmodifiable(faults);

  /// Inicio de la bajada.
  final Duration start;

  /// Fin de la subida.
  final Duration end;

  /// Lo que duró la bajada.
  final Duration descent;

  /// Menor ángulo del codo, en grados.
  final double minElbowAngle;

  /// Fallas y avisos detectados.
  final Set<PushUpFault> faults;

  /// Si cuenta como repetición válida.
  bool get isValid => !faults.any((fault) => fault.invalidates);
}

/// Resultado de analizar un cuadro.
class PushUpUpdate {
  /// Crea el resultado de un cuadro.
  const PushUpUpdate({
    required this.tracking,
    required this.phase,
    this.elbowAngle,
    this.cue,
    this.completedRep,
  });

  /// Si el cuadro se pudo analizar.
  final PoseTracking tracking;

  /// Momento del movimiento.
  final PushUpPhase phase;

  /// Ángulo suavizado del codo, o `null` si no se pudo medir.
  final double? elbowAngle;

  /// Indicación más importante, o `null` si no hay nada que decir.
  final PushUpCue? cue;

  /// Repetición que terminó justo en este cuadro.
  final PushUpRep? completedRep;
}

/// Resumen de una serie.
class PushUpSummary {
  /// Resume las repeticiones [reps].
  factory PushUpSummary.of(List<PushUpRep> reps) {
    int without(Set<PushUpFault> faults) =>
        reps.where((rep) => rep.faults.intersection(faults).isEmpty).length;
    final descents =
        reps.fold(Duration.zero, (total, rep) => total + rep.descent);
    return PushUpSummary._(
      attempts: reps.length,
      valid: reps.where((rep) => rep.isValid).length,
      fullRange: without(const {
        PushUpFault.insufficientDepth,
        PushUpFault.incompleteLockout,
      }),
      alignedHips: without(const {PushUpFault.hipSag, PushUpFault.hipPike}),
      averageDescent: reps.isEmpty ? null : descents ~/ reps.length,
    );
  }

  const PushUpSummary._({
    required this.attempts,
    required this.valid,
    required this.fullRange,
    required this.alignedHips,
    required this.averageDescent,
  });

  /// Intentos, válidos o no.
  final int attempts;

  /// Repeticiones válidas.
  final int valid;

  /// Intentos con profundidad y extensión completas.
  final int fullRange;

  /// Intentos con la cadera alineada.
  final int alignedHips;

  /// Bajada promedio, o `null` si no hubo intentos.
  final Duration? averageDescent;
}
