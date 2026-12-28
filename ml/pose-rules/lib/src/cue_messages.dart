import 'push_up_result.dart';

/// Textos en español para cada indicación.
extension PushUpCueMessage on PushUpCue {
  /// Frase breve para mostrar o leer en voz alta.
  String get message => switch (this) {
        PushUpCue.showFullBody =>
          'Aleja el teléfono hasta que se vea todo tu cuerpo',
        PushUpCue.getInPosition =>
          'Ponte de lado a la cámara, en posición de flexión',
        PushUpCue.extendArmsToStart => 'Extiende los brazos para partir',
        PushUpCue.goLower => 'Baja un poco más',
        PushUpCue.extendArms => 'Extiende los brazos al subir',
        PushUpCue.raiseHips => 'Sube la cadera',
        PushUpCue.lowerHips => 'Baja la cadera',
        PushUpCue.slowDown => 'Baja más lento',
        PushUpCue.goodRep => 'Buen rango',
      };
}
