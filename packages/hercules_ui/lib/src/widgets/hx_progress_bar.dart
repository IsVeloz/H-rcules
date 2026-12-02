import 'package:material_ui/material_ui.dart';

import '../tokens.dart';

/// Barra de avance hacia una meta o en un cuestionario.
class HxProgressBar extends StatelessWidget {
  const HxProgressBar(
      {super.key,
      required this.value,
      this.max = 100,
      this.label,
      this.dark = false})
      : assert(max > 0, 'max debe ser positivo');

  final double value;
  final double max;
  final String? label;
  final bool dark;

  @override
  Widget build(BuildContext context) {
    final double fraction = (value / max).clamp(0.0, 1.0).toDouble();
    return Semantics(
      label: label ?? 'Avance',
      value: '${(fraction * 100).round()}%',
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: <Widget>[
          ClipRRect(
            borderRadius: HxRadius.pill,
            child: LinearProgressIndicator(
              value: fraction,
              minHeight: 8,
              backgroundColor: dark ? const Color(0xFF2C3330) : HxColors.piedra,
              valueColor: AlwaysStoppedAnimation<Color>(
                  dark ? HxColors.patinaClara : HxColors.patina),
            ),
          ),
          if (label != null) ...<Widget>[
            const SizedBox(height: 6),
            ExcludeSemantics(
              child: Text(label!,
                  style: HxText.small.copyWith(
                      color: dark
                          ? const Color(0xFFBDC4C0)
                          : HxColors.bronceSuave)),
            ),
          ],
        ],
      ),
    );
  }
}
