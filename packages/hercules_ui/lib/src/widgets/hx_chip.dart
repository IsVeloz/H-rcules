import 'package:material_ui/material_ui.dart';

import '../tokens.dart';

/// Botón de selección para programas, ejercicios y filtros.
class HxChip extends StatelessWidget {
  const HxChip({
    super.key,
    required this.label,
    required this.selected,
    required this.onSelected,
    this.subtitle,
    this.strong = false,
  });

  final String label;
  final bool selected;
  final VoidCallback onSelected;

  /// Segunda línea corta, por ejemplo «Prueba de admisión».
  final String? subtitle;

  /// Selección en bronce sólido para el filtro principal.
  final bool strong;

  @override
  Widget build(BuildContext context) {
    final Color bg = !selected
        ? HxColors.marmolClaro
        : (strong ? HxColors.bronce : HxColors.patinaTinte);
    final Color fg = !selected
        ? HxColors.bronce
        : (strong ? HxColors.marmol : HxColors.patinaOscura);
    final Color border = !selected
        ? HxColors.piedra
        : (strong ? HxColors.bronce : HxColors.patina);
    final BorderRadius radius =
        subtitle == null ? HxRadius.pill : HxRadius.mdAll;
    return Semantics(
      button: true,
      selected: selected,
      child: Material(
        color: bg,
        shape: RoundedRectangleBorder(
            borderRadius: radius, side: BorderSide(color: border)),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onSelected,
          child: ConstrainedBox(
            constraints:
                BoxConstraints(minHeight: subtitle == null ? 36 : hxMinTouch),
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                mainAxisAlignment: MainAxisAlignment.center,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  Text(label,
                      style: HxText.small.copyWith(
                          color: fg,
                          fontWeight: subtitle == null
                              ? FontWeight.w500
                              : FontWeight.w600,
                          fontSize: subtitle == null ? 13 : 14)),
                  if (subtitle != null)
                    Text(subtitle!,
                        style: HxText.label.copyWith(
                            color: fg,
                            fontSize: 11.5,
                            fontWeight: FontWeight.w400)),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
