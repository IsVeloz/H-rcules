import 'package:material_ui/material_ui.dart';

import '../tokens.dart';
import 'hx_badge.dart';

/// Fila de ejercicio del plan.
class HxExerciseRow extends StatelessWidget {
  const HxExerciseRow(
      {super.key,
      required this.name,
      this.index,
      this.detail,
      this.tag,
      this.onTap});

  final String name;
  final int? index;

  /// Formato: «series × repeticiones · carga · esfuerzo».
  final String? detail;
  final String? tag;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: HxColors.marmolClaro,
      shape: const RoundedRectangleBorder(
          borderRadius: HxRadius.mdAll,
          side: BorderSide(color: HxColors.piedra)),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding:
              const EdgeInsets.symmetric(horizontal: HxSpace.s3, vertical: 10),
          child: Row(
            children: <Widget>[
              if (index != null) ...<Widget>[
                ExcludeSemantics(
                  child: Container(
                    width: 28,
                    height: 28,
                    alignment: Alignment.center,
                    decoration: const BoxDecoration(
                        color: HxColors.neutralTinte,
                        borderRadius: HxRadius.smAll),
                    child: Text('$index',
                        style: HxText.small.copyWith(
                            color: HxColors.bronce,
                            fontWeight: FontWeight.w600)),
                  ),
                ),
                const SizedBox(width: HxSpace.s3),
              ],
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    Text(name,
                        style:
                            HxText.body.copyWith(fontWeight: FontWeight.w600)),
                    if (detail != null) Text(detail!, style: HxText.small),
                  ],
                ),
              ),
              if (tag != null) HxBadge(label: tag!, tone: HxBadgeTone.success),
            ],
          ),
        ),
      ),
    );
  }
}
