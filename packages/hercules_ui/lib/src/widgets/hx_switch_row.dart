import 'package:material_ui/material_ui.dart';

import '../tokens.dart';
import 'hx_badge.dart';

/// Fila de permiso de consentimiento. Con [isRequired] muestra «Requerido» y no se puede apagar.
class HxSwitchRow extends StatelessWidget {
  const HxSwitchRow({
    super.key,
    required this.title,
    this.description,
    this.value = false,
    this.onChanged,
    this.isRequired = false,
    this.requiredLabel = 'Requerido',
  });

  final String title;
  final String? description;
  final bool value;
  final ValueChanged<bool>? onChanged;
  final bool isRequired;
  final String requiredLabel;

  @override
  Widget build(BuildContext context) {
    final Widget text = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: <Widget>[
        Text(title, style: HxText.body.copyWith(fontWeight: FontWeight.w600)),
        if (description != null)
          Text(description!, style: HxText.small.copyWith(fontSize: 12.5)),
      ],
    );
    return DecoratedBox(
      decoration: BoxDecoration(
        color: HxColors.marmolClaro,
        border: Border.all(color: HxColors.piedra),
        borderRadius: HxRadius.mdAll,
      ),
      child: ConstrainedBox(
        constraints: const BoxConstraints(minHeight: hxMinTouch + 12),
        child: Padding(
          padding: const EdgeInsets.fromLTRB(HxSpace.s3, 10, HxSpace.s2, 10),
          child: Row(
            children: <Widget>[
              Expanded(child: text),
              const SizedBox(width: HxSpace.s3),
              if (isRequired)
                HxBadge(label: requiredLabel, tone: HxBadgeTone.success)
              else
                Semantics(
                  label: title,
                  child: Switch(
                    value: value,
                    onChanged: onChanged,
                    thumbColor:
                        const WidgetStatePropertyAll<Color>(Colors.white),
                    trackColor: WidgetStateProperty.resolveWith<Color>(
                      (Set<WidgetState> states) =>
                          states.contains(WidgetState.selected)
                              ? HxColors.patina
                              : HxColors.borde,
                    ),
                    trackOutlineColor:
                        const WidgetStatePropertyAll<Color>(Colors.transparent),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}
