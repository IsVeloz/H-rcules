import 'package:material_ui/material_ui.dart';

import '../tokens.dart';

/// Campo de texto con etiqueta visible, ayuda y error.
class HxTextField extends StatelessWidget {
  const HxTextField({
    super.key,
    required this.label,
    this.controller,
    this.hint,
    this.placeholder,
    this.errorText,
    this.obscureText = false,
    this.keyboardType,
    this.autofillHints,
    this.onChanged,
  });

  final String label;
  final TextEditingController? controller;

  /// Ayuda bajo el campo.
  final String? hint;
  final String? placeholder;

  /// Mensaje de error; reemplaza la ayuda.
  final String? errorText;
  final bool obscureText;
  final TextInputType? keyboardType;
  final Iterable<String>? autofillHints;
  final ValueChanged<String>? onChanged;

  static const OutlineInputBorder _border = OutlineInputBorder(
    borderRadius: HxRadius.mdAll,
    borderSide: BorderSide(color: HxColors.borde),
  );

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      children: <Widget>[
        Text(label, style: HxText.small.copyWith(fontWeight: FontWeight.w500)),
        const SizedBox(height: 6),
        TextField(
          controller: controller,
          obscureText: obscureText,
          keyboardType: keyboardType,
          autofillHints: autofillHints,
          onChanged: onChanged,
          style: HxText.body,
          decoration: InputDecoration(
            hintText: placeholder,
            helperText: errorText == null ? hint : null,
            errorText: errorText,
            filled: true,
            fillColor: HxColors.marmolClaro,
            contentPadding:
                const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
            border: _border,
            enabledBorder: _border,
            focusedBorder: _border.copyWith(
                borderSide: const BorderSide(color: HxColors.patina, width: 2)),
            errorBorder: _border.copyWith(
                borderSide: const BorderSide(color: HxColors.error)),
            focusedErrorBorder: _border.copyWith(
                borderSide: const BorderSide(color: HxColors.error, width: 2)),
          ),
        ),
      ],
    );
  }
}
