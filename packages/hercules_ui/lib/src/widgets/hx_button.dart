import 'package:material_ui/material_ui.dart';

import '../tokens.dart';

/// Variantes de [HxButton].
enum HxButtonVariant {
  /// Acción principal de la pantalla (bronce).
  primary,

  /// Acción de marca (pátina).
  brand,

  /// Alternativa con borde.
  secondary,

  /// Enlace sin fondo.
  ghost,
}

/// Botón de acción. Una sola variante [HxButtonVariant.primary] por pantalla.
class HxButton extends StatelessWidget {
  const HxButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.variant = HxButtonVariant.primary,
    this.large = false,
    this.fullWidth = false,
    this.icon,
  });

  final String label;

  /// `null` desactiva el botón.
  final VoidCallback? onPressed;
  final HxButtonVariant variant;
  final bool large;
  final bool fullWidth;
  final IconData? icon;

  @override
  Widget build(BuildContext context) {
    final double height = large ? 52 : hxMinTouch;
    final TextStyle text = HxText.body
        .copyWith(fontSize: large ? 16 : 15, fontWeight: FontWeight.w600);
    final ButtonStyle base = switch (variant) {
      HxButtonVariant.primary => FilledButton.styleFrom(
          backgroundColor: HxColors.bronce,
          foregroundColor: Colors.white,
          disabledBackgroundColor: HxColors.bronce.withValues(alpha: 0.45),
          disabledForegroundColor: Colors.white,
        ),
      HxButtonVariant.brand => FilledButton.styleFrom(
          backgroundColor: HxColors.patina,
          foregroundColor: HxColors.marmol,
        ),
      HxButtonVariant.secondary => OutlinedButton.styleFrom(
          backgroundColor: HxColors.marmolClaro,
          foregroundColor: HxColors.bronce,
          side: const BorderSide(color: HxColors.borde),
        ),
      HxButtonVariant.ghost =>
        TextButton.styleFrom(foregroundColor: HxColors.patina),
    };
    final ButtonStyle style = base.copyWith(
      minimumSize: WidgetStatePropertyAll<Size>(
          Size(fullWidth ? double.infinity : hxMinTouch, height)),
      shape: const WidgetStatePropertyAll<OutlinedBorder>(
          RoundedRectangleBorder(borderRadius: HxRadius.mdAll)),
      textStyle: WidgetStatePropertyAll<TextStyle>(text),
      padding: WidgetStatePropertyAll<EdgeInsets>(
          EdgeInsets.symmetric(horizontal: large ? 22 : 18)),
    );

    final Widget child = icon == null
        ? Text(label)
        : Row(
            mainAxisSize: MainAxisSize.min,
            children: <Widget>[
              Icon(icon, size: 20),
              const SizedBox(width: HxSpace.s2),
              Text(label)
            ],
          );

    return switch (variant) {
      HxButtonVariant.primary ||
      HxButtonVariant.brand =>
        FilledButton(onPressed: onPressed, style: style, child: child),
      HxButtonVariant.secondary =>
        OutlinedButton(onPressed: onPressed, style: style, child: child),
      HxButtonVariant.ghost =>
        TextButton(onPressed: onPressed, style: style, child: child),
    };
  }
}
