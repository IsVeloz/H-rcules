import 'geometry.dart';
import 'one_euro_filter.dart';
import 'pose_frame.dart';
import 'push_up_config.dart';
import 'push_up_result.dart';

/// Cuenta flexo-extensiones y revisa su técnica, cuadro a cuadro.
///
/// Necesita a la persona de lado y la cámara nivelada. No consulta el reloj:
/// el tiempo viene en cada [PoseFrame], así que un mismo video da siempre el
/// mismo resultado.
class PushUpCounter {
  /// Crea un contador para una serie.
  PushUpCounter({this.config = const PushUpConfig()});

  /// Umbrales en uso.
  final PushUpConfig config;

  final List<PushUpRep> _reps = [];
  final OneEuroFilter _elbowFilter = OneEuroFilter(minCutoff: 3, beta: 0.02);
  final OneEuroFilter _bodyLineFilter = OneEuroFilter(minCutoff: 2, beta: 0.02);

  PushUpPhase _phase = PushUpPhase.waiting;
  _Side? _side;
  _Attempt? _attempt;
  Duration? _lastTimestamp;
  Duration? _lastTracked;
  Duration _lastExtended = Duration.zero;
  PushUpCue? _repCue;
  PushUpUpdate _lastUpdate = const PushUpUpdate(
    tracking: PoseTracking.notVisible,
    phase: PushUpPhase.waiting,
    cue: PushUpCue.showFullBody,
  );

  /// Repeticiones terminadas, válidas o no, en orden.
  List<PushUpRep> get reps => List.unmodifiable(_reps);

  /// Resumen de lo hecho hasta ahora.
  PushUpSummary get summary => PushUpSummary.of(_reps);

  /// Analiza [frame]. Un cuadro repetido o atrasado se ignora.
  PushUpUpdate update(PoseFrame frame) {
    final now = frame.timestamp;
    final previous = _lastTimestamp;
    if (previous != null && now <= previous) {
      return PushUpUpdate(
        tracking: _lastUpdate.tracking,
        phase: _lastUpdate.phase,
        elbowAngle: _lastUpdate.elbowAngle,
        cue: _lastUpdate.cue,
      );
    }
    _lastTimestamp = now;

    final lastTracked = _lastTracked;
    if (lastTracked != null && now - lastTracked > config.maxGap) _abandon();

    return _lastUpdate = _analyze(frame, now);
  }

  PushUpUpdate _analyze(PoseFrame frame, Duration now) {
    final side = _selectSide(frame);
    if (side == null) {
      return _untracked(PoseTracking.notVisible, PushUpCue.showFullBody);
    }
    if (side != _side) {
      _side = side;
      _resetFilters();
    }

    final body = _Body(frame, side);
    final rawElbow = jointAngle(body.shoulder, body.elbow, body.wrist);
    final rawBodyLine = jointAngle(body.shoulder, body.hip, body.ankle);
    if (rawElbow == null || rawBodyLine == null || !_isInPosition(body)) {
      return _untracked(PoseTracking.notInPosition, PushUpCue.getInPosition);
    }

    final elapsed = now - (_lastTracked ?? now);
    _lastTracked = now;
    final elbow = _elbowFilter.filter(rawElbow, elapsed);
    final bodyLine = _bodyLineFilter.filter(rawBodyLine, elapsed);
    final hipFault = _hipFault(body, bodyLine);

    _attempt?.addHipTime(hipFault, elapsed);
    final completed = _advance(elbow, now);
    if (completed != null) {
      _reps.add(completed);
      _repCue = _cueFor(completed);
    }

    return PushUpUpdate(
      tracking: PoseTracking.ok,
      phase: _phase,
      elbowAngle: elbow,
      cue: _currentCue(hipFault),
      completedRep: completed,
    );
  }

  /// Mueve la máquina de estados y devuelve la repetición si terminó una.
  PushUpRep? _advance(double elbow, Duration now) {
    if (elbow >= config.lockoutAngle) {
      final attempt = _attempt;
      _attempt = null;
      _phase = PushUpPhase.top;
      _lastExtended = now;
      if (attempt == null ||
          config.lockoutAngle - attempt.minElbow < config.minAttemptRange) {
        return null;
      }
      return attempt.finish(config, end: now, lockedOut: true);
    }

    final attempt = _attempt;
    if (attempt == null) {
      if (_phase == PushUpPhase.top &&
          elbow < config.lockoutAngle - config.reversalAngle) {
        _startAttempt(_lastExtended, elbow, now);
      }
      return null;
    }

    if (_phase == PushUpPhase.lowering) {
      attempt.trackBottom(elbow, now);
      if (elbow > attempt.minElbow + config.reversalAngle) {
        _phase = PushUpPhase.rising;
        attempt.startRising(elbow, now);
      }
      return null;
    }

    attempt.trackPeak(elbow, now);
    if (elbow >= attempt.peakElbow - config.reversalAngle) return null;

    // Volvió a bajar sin extender. Un rebote corto sigue siendo el mismo
    // intento; un recorrido amplio es una repetición sin extensión.
    if (attempt.peakElbow - attempt.minElbow < config.minAttemptRange) {
      _phase = PushUpPhase.lowering;
      attempt.trackBottom(elbow, now);
      return null;
    }
    final rep = attempt.finish(
      config,
      end: attempt.peakAt,
      lockedOut: false,
    );
    _startAttempt(attempt.peakAt, elbow, now);
    return rep;
  }

  void _startAttempt(Duration start, double elbow, Duration now) {
    _phase = PushUpPhase.lowering;
    _repCue = null;
    _attempt = _Attempt(start: start, minElbow: elbow, minAt: now);
  }

  /// Elige el lado más visible. A mitad de un intento no cambia de lado.
  _Side? _selectSide(PoseFrame frame) {
    final current = _side;
    if (_attempt != null && current != null) {
      return _visibility(frame, current) >= config.minVisibility
          ? current
          : null;
    }
    final left = _visibility(frame, _Side.left);
    final right = _visibility(frame, _Side.right);
    if (left < config.minVisibility && right < config.minVisibility) {
      return null;
    }
    final best = left >= right ? _Side.left : _Side.right;
    if (current == null || best == current) return best;
    // Margen para no saltar de un lado a otro cuando se ven casi igual.
    final currentVisibility = current == _Side.left ? left : right;
    final keepsCurrent = currentVisibility >= config.minVisibility &&
        (left - right).abs() < _sideSwitchMargin;
    return keepsCurrent ? current : best;
  }

  static const double _sideSwitchMargin = 0.15;

  static double _visibility(PoseFrame frame, _Side side) {
    var lowest = double.infinity;
    for (final landmark in side.landmarks) {
      final point = frame[landmark];
      if (!point.isFinite) return 0;
      if (point.visibility < lowest) lowest = point.visibility;
    }
    return lowest;
  }

  bool _isInPosition(_Body body) =>
      inclination(body.shoulder, body.ankle) <= config.maxBodyInclination &&
      body.wrist.y > body.shoulder.y;

  PushUpFault? _hipFault(_Body body, double bodyLine) {
    if (bodyLine >= config.minBodyLineAngle) return null;
    return isBelowLine(body.hip, body.shoulder, body.ankle)
        ? PushUpFault.hipSag
        : PushUpFault.hipPike;
  }

  PushUpCue? _currentCue(PushUpFault? hipFault) {
    if (hipFault == PushUpFault.hipSag) return PushUpCue.raiseHips;
    if (hipFault == PushUpFault.hipPike) return PushUpCue.lowerHips;
    final attempt = _attempt;
    return switch (_phase) {
      PushUpPhase.waiting => PushUpCue.extendArmsToStart,
      PushUpPhase.rising
          when attempt != null && attempt.minElbow > config.depthAngle =>
        PushUpCue.goLower,
      _ => _repCue,
    };
  }

  static PushUpCue _cueFor(PushUpRep rep) {
    final faults = rep.faults;
    if (faults.contains(PushUpFault.hipSag)) return PushUpCue.raiseHips;
    if (faults.contains(PushUpFault.hipPike)) return PushUpCue.lowerHips;
    if (faults.contains(PushUpFault.insufficientDepth)) {
      return PushUpCue.goLower;
    }
    if (faults.contains(PushUpFault.incompleteLockout)) {
      return PushUpCue.extendArms;
    }
    if (faults.contains(PushUpFault.fastDescent)) return PushUpCue.slowDown;
    return PushUpCue.goodRep;
  }

  PushUpUpdate _untracked(PoseTracking tracking, PushUpCue cue) =>
      PushUpUpdate(tracking: tracking, phase: _phase, cue: cue);

  void _abandon() {
    _phase = PushUpPhase.waiting;
    _attempt = null;
    _side = null;
    _lastTracked = null;
    _repCue = null;
    _resetFilters();
  }

  void _resetFilters() {
    _elbowFilter.reset();
    _bodyLineFilter.reset();
  }
}

enum _Side {
  left(
    PoseLandmark.leftShoulder,
    PoseLandmark.leftElbow,
    PoseLandmark.leftWrist,
    PoseLandmark.leftHip,
    PoseLandmark.leftAnkle,
  ),
  right(
    PoseLandmark.rightShoulder,
    PoseLandmark.rightElbow,
    PoseLandmark.rightWrist,
    PoseLandmark.rightHip,
    PoseLandmark.rightAnkle,
  );

  const _Side(this.shoulder, this.elbow, this.wrist, this.hip, this.ankle);

  final PoseLandmark shoulder;
  final PoseLandmark elbow;
  final PoseLandmark wrist;
  final PoseLandmark hip;
  final PoseLandmark ankle;

  List<PoseLandmark> get landmarks => [shoulder, elbow, wrist, hip, ankle];
}

class _Body {
  _Body(PoseFrame frame, _Side side)
      : shoulder = frame[side.shoulder],
        elbow = frame[side.elbow],
        wrist = frame[side.wrist],
        hip = frame[side.hip],
        ankle = frame[side.ankle];

  final PosePoint shoulder;
  final PosePoint elbow;
  final PosePoint wrist;
  final PosePoint hip;
  final PosePoint ankle;
}

/// Intento en curso: desde que empieza a bajar hasta que vuelve arriba.
class _Attempt {
  _Attempt({required this.start, required this.minElbow, required this.minAt});

  final Duration start;
  double minElbow;
  Duration minAt;
  double peakElbow = 0;
  Duration peakAt = Duration.zero;
  Duration _sag = Duration.zero;
  Duration _pike = Duration.zero;

  void trackBottom(double elbow, Duration now) {
    if (elbow >= minElbow) return;
    minElbow = elbow;
    minAt = now;
  }

  void startRising(double elbow, Duration now) {
    peakElbow = elbow;
    peakAt = now;
  }

  void trackPeak(double elbow, Duration now) {
    if (elbow > peakElbow) startRising(elbow, now);
  }

  void addHipTime(PushUpFault? fault, Duration elapsed) {
    if (fault == PushUpFault.hipSag) _sag += elapsed;
    if (fault == PushUpFault.hipPike) _pike += elapsed;
  }

  PushUpRep finish(
    PushUpConfig config, {
    required Duration end,
    required bool lockedOut,
  }) {
    final descent = minAt - start;
    return PushUpRep(
      start: start,
      end: end,
      descent: descent,
      minElbowAngle: minElbow,
      faults: {
        if (minElbow > config.depthAngle) PushUpFault.insufficientDepth,
        if (!lockedOut) PushUpFault.incompleteLockout,
        if (_sag >= config.bodyLineTolerance) PushUpFault.hipSag,
        if (_pike >= config.bodyLineTolerance) PushUpFault.hipPike,
        if (descent < config.minDescent) PushUpFault.fastDescent,
      },
    );
  }
}
