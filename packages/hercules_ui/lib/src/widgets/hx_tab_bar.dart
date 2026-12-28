import 'package:material_ui/material_ui.dart';

import '../tokens.dart';

/// Destino de [HxTabBar].
@immutable
class HxTabItem {
  const HxTabItem({required this.label, required this.icon, this.badge});

  final String label;
  final IconData icon;

  /// Texto accesible del punto de aviso, por ejemplo «1 sin leer».
  final String? badge;
}

/// Barra de pestañas inferior. Máximo cuatro destinos.
class HxTabBar extends StatelessWidget {
  const HxTabBar(
      {super.key,
      required this.items,
      required this.currentIndex,
      required this.onSelected});

  final List<HxTabItem> items;
  final int currentIndex;
  final ValueChanged<int> onSelected;

  @override
  Widget build(BuildContext context) {
    // La validación va aquí y no en el constructor: un constructor const no puede leer `items.length`.
    assert(items.length >= 2 && items.length <= 4, 'Usa entre 2 y 4 destinos');
    return NavigationBarTheme(
      data: NavigationBarThemeData(
        height: 72,
        backgroundColor: Colors.white,
        indicatorColor: HxColors.patinaTinte,
        labelTextStyle: WidgetStateProperty.resolveWith<TextStyle>(
          (Set<WidgetState> s) => HxText.label.copyWith(
            color: s.contains(WidgetState.selected)
                ? HxColors.bronce
                : HxColors.bronceSuave,
            fontWeight: s.contains(WidgetState.selected)
                ? FontWeight.w600
                : FontWeight.w400,
          ),
        ),
        iconTheme: WidgetStateProperty.resolveWith<IconThemeData>(
          (Set<WidgetState> s) => IconThemeData(
              color: s.contains(WidgetState.selected)
                  ? HxColors.bronce
                  : HxColors.bronceSuave),
        ),
      ),
      child: DecoratedBox(
        decoration: const BoxDecoration(
            border: Border(top: BorderSide(color: HxColors.piedra))),
        child: NavigationBar(
          selectedIndex: currentIndex,
          onDestinationSelected: onSelected,
          destinations: <Widget>[
            for (final HxTabItem item in items)
              NavigationDestination(
                label: item.label,
                tooltip: item.badge == null
                    ? item.label
                    : '${item.label}, ${item.badge}',
                icon: Badge(
                    isLabelVisible: item.badge != null,
                    backgroundColor: HxColors.error,
                    smallSize: 8,
                    child: Icon(item.icon)),
              ),
          ],
        ),
      ),
    );
  }
}
