import 'package:material_ui/material_ui.dart';

import '../tokens.dart';

/// Superficie para agrupar contenido. [dark] solo una vez por pantalla.
class HxCard extends StatelessWidget {
  const HxCard(
      {super.key,
      required this.child,
      this.dark = false,
      this.padding = const EdgeInsets.all(HxSpace.s4)});

  final Widget child;
  final bool dark;
  final EdgeInsetsGeometry padding;

  @override
  Widget build(BuildContext context) {
    final Widget content = Padding(padding: padding, child: child);
    return DecoratedBox(
      decoration: BoxDecoration(
        color: dark ? HxColors.bronce : HxColors.marmolClaro,
        borderRadius:
            dark ? const BorderRadius.all(Radius.circular(16)) : HxRadius.mdAll,
        border: Border.all(color: dark ? HxColors.bronce : HxColors.piedra),
      ),
      child: dark
          ? DefaultTextStyle.merge(
              style: const TextStyle(color: HxColors.marmol), child: content)
          : content,
    );
  }
}
