import 'package:material_ui/material_ui.dart';

import '../tokens.dart';

/// Respuesta de [HxYesNoQuestion].
enum HxYesNo { si, no }

/// Pregunta de sí o no del cuestionario PAR-Q. Un «sí» debe abrir un caso clínico.
class HxYesNoQuestion extends StatelessWidget {
  const HxYesNoQuestion(
      {super.key,
      required this.question,
      required this.value,
      required this.onChanged});

  final String question;
  final HxYesNo? value;
  final ValueChanged<HxYesNo> onChanged;

  @override
  Widget build(BuildContext context) {
    Widget option(HxYesNo v, String text) {
      final bool on = value == v;
      return Expanded(
        child: Semantics(
          button: true,
          selected: on,
          label: '$text: $question',
          excludeSemantics: true,
          child: OutlinedButton(
            onPressed: () => onChanged(v),
            style: OutlinedButton.styleFrom(
              minimumSize: const Size.fromHeight(hxMinTouch),
              backgroundColor: on ? HxColors.patinaTinte : Colors.white,
              foregroundColor: on ? HxColors.patinaOscura : HxColors.bronce,
              side: BorderSide(
                  color: on ? HxColors.patina : HxColors.borde,
                  width: on ? 2 : 1),
              shape: const RoundedRectangleBorder(
                  borderRadius: BorderRadius.all(Radius.circular(10))),
              textStyle: HxText.body
                  .copyWith(fontWeight: on ? FontWeight.w600 : FontWeight.w500),
            ),
            child: Text(text),
          ),
        ),
      );
    }

    return DecoratedBox(
      decoration: BoxDecoration(
        color: HxColors.marmolClaro,
        border: Border.all(color: HxColors.piedra),
        borderRadius: HxRadius.mdAll,
      ),
      child: Padding(
        padding:
            const EdgeInsets.symmetric(horizontal: HxSpace.s3, vertical: 10),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          children: <Widget>[
            Text(question,
                style: HxText.body.copyWith(fontSize: 14, height: 1.4)),
            const SizedBox(height: HxSpace.s2),
            Row(
              children: <Widget>[
                option(HxYesNo.si, 'Sí'),
                const SizedBox(width: HxSpace.s2),
                option(HxYesNo.no, 'No'),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
