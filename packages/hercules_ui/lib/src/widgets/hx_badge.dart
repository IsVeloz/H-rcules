import 'package:material_ui/material_ui.dart';

import '../tokens.dart';

/// Tonos de [HxBadge].
enum HxBadgeTone { neutral, success, warning, danger }

/// Etiqueta corta de estado o prioridad. El texto siempre acompaña al color.
class HxBadge extends StatelessWidget {
  const HxBadge(
      {super.key, required this.label, this.tone = HxBadgeTone.neutral});

  final String label;
  final HxBadgeTone tone;

  @override
  Widget build(BuildContext context) {
    final (Color bg, Color fg) = switch (tone) {
      HxBadgeTone.neutral => (HxColors.neutralTinte, HxColors.neutralTexto),
      HxBadgeTone.success => (HxColors.patinaTinte, HxColors.patinaOscura),
      HxBadgeTone.warning => (HxColors.ambarTinte, HxColors.oroBronceTexto),
      HxBadgeTone.danger => (HxColors.errorTinte, HxColors.error),
    };
    return DecoratedBox(
      decoration: BoxDecoration(color: bg, borderRadius: HxRadius.pill),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
        child: Text(label,
            style:
                HxText.label.copyWith(color: fg, fontWeight: FontWeight.w600)),
      ),
    );
  }
}
