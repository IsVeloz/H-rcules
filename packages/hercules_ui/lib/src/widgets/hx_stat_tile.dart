import 'package:material_ui/material_ui.dart';

import '../tokens.dart';

/// Cifra destacada con su etiqueta.
class HxStatTile extends StatelessWidget {
  const HxStatTile({super.key, required this.value, required this.label});

  /// Valor corto con unidad y signo: «+12%», «+1,2 cm».
  final String value;
  final String label;

  @override
  Widget build(BuildContext context) {
    return MergeSemantics(
      child: DecoratedBox(
        decoration: BoxDecoration(
          color: HxColors.marmolClaro,
          border: Border.all(color: HxColors.piedra),
          borderRadius: HxRadius.mdAll,
        ),
        child: Padding(
          padding: const EdgeInsets.all(10),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: <Widget>[
              Text(value,
                  style: HxText.h2.copyWith(
                      fontWeight: FontWeight.w800, letterSpacing: -0.4)),
              Text(label,
                  style: HxText.label
                      .copyWith(fontWeight: FontWeight.w400, height: 1.35)),
            ],
          ),
        ),
      ),
    );
  }
}
