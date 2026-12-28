import 'package:hercules_pose_rules/hercules_pose_rules.dart';
import 'package:test/test.dart';

import 'support/synthetic_athlete.dart';

void main() {
  const oneSecond = Duration(seconds: 1);
  const top = SyntheticAthlete.topAngle;

  List<PushUpUpdate> run(PushUpCounter counter, List<PoseFrame> frames) =>
      [for (final frame in frames) counter.update(frame)];

  group('conteo', () {
    test('cuenta cada repetición completa una sola vez', () {
      final athlete = SyntheticAthlete();
      final counter = PushUpCounter();
      final updates = run(counter, [
        ...athlete.hold(oneSecond),
        for (var i = 0; i < 5; i++) ...athlete.rep(),
      ]);

      expect(counter.reps, hasLength(5));
      expect(counter.reps.every((rep) => rep.faults.isEmpty), isTrue);
      expect(updates.where((u) => u.completedRep != null), hasLength(5));
      expect(updates.last.cue, PushUpCue.goodRep);
      expect(counter.reps.first.minElbowAngle, closeTo(80, 3));
      expect(counter.reps.first.descent.inMilliseconds, closeTo(1500, 500));
    });

    for (final fps in [15, 20, 30, 60]) {
      for (final rightSide in [false, true]) {
        test('$fps cuadros/s con temblor, lado derecho: $rightSide', () {
          final athlete =
              SyntheticAthlete(fps: fps, rightSide: rightSide, noise: 0.004);
          final counter = PushUpCounter();
          run(counter, [
            ...athlete.hold(oneSecond),
            for (var i = 0; i < 10; i++) ...athlete.rep(),
          ]);

          expect(counter.summary.attempts, 10);
          expect(counter.summary.valid, 10);
        });
      }
    }

    test('funciona igual con el teléfono vertical u horizontal', () {
      for (final aspectRatio in [9 / 16, 1.0, 16 / 9]) {
        final athlete = SyntheticAthlete(aspectRatio: aspectRatio);
        final counter = PushUpCounter();
        run(counter, [...athlete.hold(oneSecond), ...athlete.rep()]);
        expect(counter.summary.valid, 1, reason: 'proporción $aspectRatio');
      }
    });

    test('no cuenta estar quieto, un ajuste corto ni el temblor', () {
      final athlete = SyntheticAthlete(noise: 0.004);
      final counter = PushUpCounter();
      run(counter, [
        ...athlete.hold(const Duration(seconds: 10)),
        ...athlete.rep(bottom: 135),
      ]);
      expect(counter.reps, isEmpty);
    });

    test('no cuenta doblar el brazo de pie', () {
      final counter = PushUpCounter();
      final updates = run(counter, SyntheticAthlete().standingCurl());
      expect(counter.reps, isEmpty);
      expect(updates.last.tracking, PoseTracking.notInPosition);
      expect(updates.last.cue, PushUpCue.getInPosition);
    });

    test('no cuenta empujar acostado de espaldas', () {
      final athlete = SyntheticAthlete(onBack: true);
      final counter = PushUpCounter();
      final updates = run(counter, [
        ...athlete.hold(oneSecond),
        ...athlete.rep(),
      ]);
      expect(counter.reps, isEmpty);
      expect(updates.last.tracking, PoseTracking.notInPosition);
    });

    test('partir desde abajo no cuenta hasta extender los brazos', () {
      final athlete = SyntheticAthlete();
      final counter = PushUpCounter();
      final updates = run(counter, athlete.hold(oneSecond, elbow: 80));
      expect(updates.last.cue, PushUpCue.extendArmsToStart);
      run(counter, athlete.move(80, top));
      expect(counter.reps, isEmpty);
      run(counter, athlete.rep());
      expect(counter.summary.valid, 1);
    });
  });

  group('técnica', () {
    PushUpRep only(PushUpCounter counter) => counter.reps.single;

    test('avisa mientras sube si faltó bajar, y no la valida', () {
      final athlete = SyntheticAthlete();
      final counter = PushUpCounter();
      final updates = run(counter, [
        ...athlete.hold(oneSecond),
        ...athlete.rep(bottom: 112),
      ]);
      expect(only(counter).faults, {PushUpFault.insufficientDepth});
      expect(only(counter).isValid, isFalse);
      expect(
        updates.where((u) => u.phase == PushUpPhase.rising).map((u) => u.cue),
        everyElement(PushUpCue.goLower),
      );
    });

    test('detecta que volvió a bajar sin extender los brazos', () {
      final athlete = SyntheticAthlete();
      final counter = PushUpCounter();
      run(counter, [
        ...athlete.hold(oneSecond),
        ...athlete.move(top, 80),
        ...athlete.move(80, 135),
        ...athlete.move(135, 80),
        ...athlete.move(80, top),
      ]);
      expect(counter.reps, hasLength(2));
      expect(counter.reps.first.faults, {PushUpFault.incompleteLockout});
      expect(counter.reps.last.isValid, isTrue);
      expect(counter.reps.last.start, counter.reps.first.end);
    });

    test('un rebote corto abajo no duplica la repetición', () {
      final athlete = SyntheticAthlete();
      final counter = PushUpCounter();
      run(counter, [
        ...athlete.hold(oneSecond),
        ...athlete.move(top, 80),
        ...athlete.move(80, 105),
        ...athlete.move(105, 78),
        ...athlete.move(78, top),
      ]);
      expect(only(counter).isValid, isTrue);
      expect(only(counter).minElbowAngle, closeTo(78, 3));
    });

    test('distingue cadera caída de cadera levantada', () {
      for (final (offset, fault, cue) in [
        (0.12, PushUpFault.hipSag, PushUpCue.raiseHips),
        (-0.12, PushUpFault.hipPike, PushUpCue.lowerHips),
      ]) {
        final athlete = SyntheticAthlete();
        final counter = PushUpCounter();
        final updates = run(counter, [
          ...athlete.hold(oneSecond),
          ...athlete.rep(hipOffset: offset),
        ]);
        expect(only(counter).faults, {fault});
        expect(updates.map((u) => u.cue), contains(cue));
      }
    });

    test('bajar muy rápido avisa, pero no invalida', () {
      final athlete = SyntheticAthlete(fps: 30);
      final counter = PushUpCounter();
      run(counter, [
        ...athlete.hold(oneSecond),
        ...athlete.rep(descent: const Duration(milliseconds: 400)),
      ]);
      expect(only(counter).faults, {PushUpFault.fastDescent});
      expect(only(counter).isValid, isTrue);
    });
  });

  group('cámara', () {
    test('perder a la persona un momento no corta la repetición', () {
      final athlete = SyntheticAthlete();
      final counter = PushUpCounter();
      run(counter, [
        ...athlete.hold(oneSecond),
        ...athlete.move(top, 80),
        ...athlete.hidden(const Duration(milliseconds: 300)),
        ...athlete.move(80, top),
      ]);
      expect(counter.summary.valid, 1);
    });

    test('perderla más tiempo descarta el intento y conserva lo contado', () {
      final athlete = SyntheticAthlete();
      final counter = PushUpCounter();
      final updates = run(counter, [
        ...athlete.hold(oneSecond),
        ...athlete.rep(),
        ...athlete.move(top, 80),
        ...athlete.hidden(oneSecond),
      ]);
      expect(updates.last.tracking, PoseTracking.notVisible);
      expect(updates.last.phase, PushUpPhase.waiting);
      expect(updates.last.cue, PushUpCue.showFullBody);
      run(counter, athlete.move(80, top));
      expect(counter.reps, hasLength(1));
    });

    test('ignora cuadros repetidos o atrasados', () {
      final athlete = SyntheticAthlete();
      final frames = [...athlete.hold(oneSecond), ...athlete.rep()];
      final counter = PushUpCounter();
      final updates = run(counter, [
        for (final frame in frames) ...[frame, frame],
        ...frames,
      ]);
      expect(counter.reps, hasLength(1));
      expect(updates.where((u) => u.completedRep != null), hasLength(1));
    });

    test('un punto inválido cuenta como no visible', () {
      final counter = PushUpCounter();
      final update = counter.update(PoseFrame.fromMediaPipe(
        timestamp: oneSecond,
        landmarks: List.filled(33, const PosePoint(double.nan, 0.5)),
        aspectRatio: 1,
      ));
      expect(update.tracking, PoseTracking.notVisible);
    });
  });

  test('el resumen separa intentos, válidas, rango y cadera', () {
    final athlete = SyntheticAthlete();
    final counter = PushUpCounter();
    expect(counter.summary.averageDescent, isNull);
    run(counter, [
      ...athlete.hold(oneSecond),
      ...athlete.rep(),
      ...athlete.rep(bottom: 112),
      ...athlete.rep(hipOffset: 0.12),
    ]);
    final summary = counter.summary;
    expect(summary.attempts, 3);
    expect(summary.valid, 1);
    expect(summary.fullRange, 2);
    expect(summary.alignedHips, 2);
    expect(summary.averageDescent, isNotNull);
  });

  test('rechaza entradas mal formadas', () {
    PoseFrame build(int count, double aspectRatio) => PoseFrame.fromMediaPipe(
          timestamp: Duration.zero,
          landmarks: List.filled(count, const PosePoint(0, 0)),
          aspectRatio: aspectRatio,
        );
    expect(() => build(32, 1), throwsArgumentError);
    expect(() => build(33, 0), throwsArgumentError);
    expect(() => build(33, double.nan), throwsArgumentError);
  });

  test('cada indicación tiene un texto distinto', () {
    final messages = PushUpCue.values.map((cue) => cue.message).toSet();
    expect(messages, hasLength(PushUpCue.values.length));
  });
}
