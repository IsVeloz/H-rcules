import 'package:material_ui/material_ui.dart';

import '../tokens.dart';

/// Tonos de [HxNotice].
enum HxNoticeTone {
  /// Avisos generales.
  warning,

  /// Límites o notas del profesional de salud.
  clinical,

  /// Errores.
  danger,
}

/// Aviso en línea con título opcional.
class HxNotice extends StatelessWidget {
  const HxNotice(
      {super.key,
      required this.message,
      this.title,
      this.tone = HxNoticeTone.warning});

  final String message;
  final String? title;
  final HxNoticeTone tone;

  @override
  Widget build(BuildContext context) {
    final (Color bg, Color border, Color fg, IconData icon) = switch (tone) {
      HxNoticeTone.warning => (
          HxColors.ambarTinte,
          const Color(0xFFE8D2AE),
          const Color(0xFF5A3A14),
          Icons.info_outline
        ),
      HxNoticeTone.clinical => (
          HxColors.patinaTinte,
          const Color(0xFFC4D9CF),
          HxColors.patinaOscura,
          Icons.verified_user_outlined
        ),
      HxNoticeTone.danger => (
          HxColors.errorTinte,
          const Color(0xFFEFC2BC),
          const Color(0xFF7A1C14),
          Icons.error_outline
        ),
    };
    return Semantics(
      liveRegion: tone == HxNoticeTone.danger,
      container: true,
      child: DecoratedBox(
        decoration: BoxDecoration(
            color: bg,
            border: Border.all(color: border),
            borderRadius: HxRadius.mdAll),
        child: Padding(
          padding:
              const EdgeInsets.symmetric(horizontal: HxSpace.s3, vertical: 10),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              Icon(icon, size: 18, color: fg),
              const SizedBox(width: 10),
              Expanded(
                child: Text.rich(
                  TextSpan(
                    children: <InlineSpan>[
                      if (title != null)
                        TextSpan(
                            text: '$title\n',
                            style:
                                const TextStyle(fontWeight: FontWeight.w600)),
                      TextSpan(text: message),
                    ],
                  ),
                  style: HxText.small
                      .copyWith(color: fg, fontSize: 13.5, height: 1.45),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
