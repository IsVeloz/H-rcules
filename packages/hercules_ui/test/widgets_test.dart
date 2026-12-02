import 'package:material_ui/material_ui.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hercules_ui/hercules_ui.dart';

Widget _wrap(Widget child) => MaterialApp(
      theme: hxTheme(),
      home: Scaffold(
          body: Padding(padding: const EdgeInsets.all(16), child: child)),
    );

void main() {
  testWidgets('HxButton llama a onPressed y respeta el estado desactivado',
      (WidgetTester tester) async {
    int taps = 0;
    await tester.pumpWidget(_wrap(Column(children: <Widget>[
      HxButton(label: 'Ingresar', onPressed: () => taps++),
      const HxButton(
          label: 'Desactivado',
          onPressed: null,
          variant: HxButtonVariant.secondary),
    ])));
    await tester.tap(find.text('Ingresar'));
    await tester.tap(find.text('Desactivado'));
    expect(taps, 1);
    expect(tester.getSize(find.byType(FilledButton)).height,
        greaterThanOrEqualTo(hxMinTouch));
  });

  testWidgets('HxTextField muestra el error en lugar de la ayuda',
      (WidgetTester tester) async {
    await tester.pumpWidget(_wrap(const HxTextField(
        label: 'Correo', hint: 'Ayuda', errorText: 'Escribe un correo con @')));
    expect(find.text('Correo'), findsOneWidget);
    expect(find.text('Escribe un correo con @'), findsOneWidget);
    expect(find.text('Ayuda'), findsNothing);
  });

  testWidgets('HxSwitchRow cambia y el permiso requerido no se puede apagar',
      (WidgetTester tester) async {
    bool fotos = false;
    await tester.pumpWidget(_wrap(StatefulBuilder(
      builder: (BuildContext context, StateSetter setState) =>
          Column(children: <Widget>[
        const HxSwitchRow(title: 'Datos de salud', isRequired: true),
        HxSwitchRow(
            title: 'Guardar fotos',
            value: fotos,
            onChanged: (bool v) => setState(() => fotos = v)),
      ]),
    )));
    expect(find.text('Requerido'), findsOneWidget);
    expect(find.byType(Switch), findsOneWidget);
    await tester.tap(find.byType(Switch));
    await tester.pump();
    expect(fotos, isTrue);
  });

  testWidgets('HxChip expone su selección', (WidgetTester tester) async {
    int picks = 0;
    await tester.pumpWidget(_wrap(HxChip(
        label: 'Carabineros',
        subtitle: 'Prueba de admisión',
        selected: true,
        strong: true,
        onSelected: () => picks++)));
    await tester.tap(find.text('Carabineros'));
    expect(picks, 1);
    expect(tester.getSemantics(find.byType(HxChip)),
        isSemantics(isButton: true, isSelected: true));
  });

  testWidgets('HxProgressBar acota el valor entre 0 y el máximo',
      (WidgetTester tester) async {
    await tester
        .pumpWidget(_wrap(const HxProgressBar(value: 150, label: 'Meta')));
    final LinearProgressIndicator bar =
        tester.widget(find.byType(LinearProgressIndicator));
    expect(bar.value, 1.0);
  });

  testWidgets('HxYesNoQuestion informa la respuesta elegida',
      (WidgetTester tester) async {
    HxYesNo? answer;
    await tester.pumpWidget(_wrap(HxYesNoQuestion(
        question: '¿Dolor en el pecho?',
        value: null,
        onChanged: (HxYesNo v) => answer = v)));
    await tester.tap(find.text('Sí'));
    expect(answer, HxYesNo.si);
  });

  testWidgets('HxTabBar cambia de destino', (WidgetTester tester) async {
    int index = 0;
    await tester.pumpWidget(MaterialApp(
      theme: hxTheme(),
      home: Scaffold(
        bottomNavigationBar: HxTabBar(
          currentIndex: index,
          onSelected: (int i) => index = i,
          items: const <HxTabItem>[
            HxTabItem(label: 'Hoy', icon: Icons.today_outlined),
            HxTabItem(label: 'Progreso', icon: Icons.show_chart),
            HxTabItem(
                label: 'Mensajes',
                icon: Icons.chat_bubble_outline,
                badge: '1 sin leer'),
            HxTabItem(label: 'Perfil', icon: Icons.person_outline),
          ],
        ),
      ),
    ));
    await tester.tap(find.text('Progreso'));
    expect(index, 1);
  });

  testWidgets('Los demás componentes se dibujan sin errores',
      (WidgetTester tester) async {
    await tester.pumpWidget(_wrap(const SingleChildScrollView(
      child: Column(children: <Widget>[
        HxBadge(label: 'Alta', tone: HxBadgeTone.danger),
        HxCard(dark: true, child: Text('+3,5 a +4,5 kg')),
        HxExerciseRow(
            index: 1,
            name: 'Press de banca',
            detail: '4 × 6–8 · 62,5 kg',
            tag: 'Con cámara'),
        HxNotice(
            tone: HxNoticeTone.clinical,
            title: 'Límites',
            message: 'Sin press militar'),
        HxStatTile(value: '+12%', label: 'Fuerza'),
      ]),
    )));
    expect(tester.takeException(), isNull);
    expect(find.text('Press de banca'), findsOneWidget);
  });
}
