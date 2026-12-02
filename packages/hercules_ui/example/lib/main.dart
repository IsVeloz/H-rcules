import 'package:material_ui/material_ui.dart';
import 'package:hercules_ui/hercules_ui.dart';

void main() => runApp(const GalleryApp());

class GalleryApp extends StatelessWidget {
  const GalleryApp({super.key});

  @override
  Widget build(BuildContext context) => MaterialApp(
      title: 'Hércules UI', theme: hxTheme(), home: const GalleryPage());
}

class GalleryPage extends StatefulWidget {
  const GalleryPage({super.key});

  @override
  State<GalleryPage> createState() => _GalleryPageState();
}

class _GalleryPageState extends State<GalleryPage> {
  bool _fotos = false;
  String _programa = 'Carabineros';
  HxYesNo? _parq;
  int _tab = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('hércules', style: HxText.h2)),
      body: ListView(
        padding: const EdgeInsets.all(HxSpace.s6),
        children: <Widget>[
          const Text('Componentes', style: HxText.h1),
          const SizedBox(height: HxSpace.s4),
          HxButton(
              label: 'Ingresar',
              large: true,
              fullWidth: true,
              onPressed: () {}),
          const SizedBox(height: HxSpace.s2),
          HxButton(
              label: 'Continuar con Google',
              variant: HxButtonVariant.secondary,
              fullWidth: true,
              onPressed: () {}),
          const SizedBox(height: HxSpace.s4),
          const HxTextField(
              label: 'Correo',
              placeholder: 'tu@correo.cl',
              keyboardType: TextInputType.emailAddress,
              autofillHints: <String>[AutofillHints.email]),
          const SizedBox(height: HxSpace.s4),
          const HxSwitchRow(
              title: 'Datos de salud',
              description: 'Cuestionario, dolor y esfuerzo',
              isRequired: true),
          const SizedBox(height: 6),
          HxSwitchRow(
              title: 'Guardar fotos',
              description: 'Fotos cifradas para ver tu avance',
              value: _fotos,
              onChanged: (bool v) => setState(() => _fotos = v)),
          const SizedBox(height: HxSpace.s4),
          Wrap(spacing: 6, runSpacing: 6, children: <Widget>[
            for (final String p in <String>[
              'Carabineros',
              'PDI',
              'FF.AA.',
              'Gimnasio'
            ])
              HxChip(
                  label: p,
                  strong: true,
                  selected: _programa == p,
                  onSelected: () => setState(() => _programa = p)),
          ]),
          const SizedBox(height: HxSpace.s4),
          HxYesNoQuestion(
              question:
                  '¿Un médico te ha dicho que tienes un problema al corazón o presión alta?',
              value: _parq,
              onChanged: (HxYesNo v) => setState(() => _parq = v)),
          const SizedBox(height: HxSpace.s4),
          const HxNotice(
              tone: HxNoticeTone.clinical,
              title: 'Límites fijados por tu kinesiólogo',
              message:
                  'Sin press militar · Hombro: máximo 8 series por semana'),
          const SizedBox(height: HxSpace.s4),
          const HxExerciseRow(
              index: 1,
              name: 'Flexo-extensiones',
              detail: '3 × 12 · peso corporal',
              tag: 'Con cámara'),
          const SizedBox(height: HxSpace.s4),
          const HxCard(
              dark: true,
              child: HxProgressBar(
                  value: 27, dark: true, label: 'Vas en +1,1 kg estimados')),
          const SizedBox(height: HxSpace.s4),
          const Row(children: <Widget>[
            Expanded(
                child: HxStatTile(
                    value: '+12%', label: 'Fuerza en press de banca')),
            SizedBox(width: HxSpace.s2),
            Expanded(
                child:
                    HxStatTile(value: '+1,2 cm', label: 'Perímetro de brazo')),
          ]),
          const SizedBox(height: HxSpace.s4),
          const Wrap(spacing: 6, children: <Widget>[
            HxBadge(label: 'Alta', tone: HxBadgeTone.danger),
            HxBadge(label: 'Media', tone: HxBadgeTone.warning),
            HxBadge(label: 'Respondido', tone: HxBadgeTone.success),
          ]),
        ],
      ),
      bottomNavigationBar: HxTabBar(
        currentIndex: _tab,
        onSelected: (int i) => setState(() => _tab = i),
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
    );
  }
}
