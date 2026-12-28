# Componentes web de Hércules

Doce componentes React 18 que se exponen en `window.Hercules`. Los usan la landing y los mockups, y son la base del portal profesional.

![Galería de componentes](captura.png)

## Uso

```html
<link rel="stylesheet" href="design/tokens/tokens.css">
<link rel="stylesheet" href="design/components/bundle.css">
<script src="design/vendor/react.production.min.js"></script>
<script src="design/vendor/react-dom.production.min.js"></script>
<script src="design/components/bundle.js"></script>
<script>
  const h = React.createElement;
  ReactDOM.createRoot(document.getElementById('root')).render(
    h(Hercules.Button, { variant: 'primary' }, 'Ingresar')
  );
</script>
```

Las props están tipadas en [`index.d.ts`](index.d.ts). La galería completa se abre en [`index.html`](index.html) con un servidor estático (ver [`design/README.md`](../README.md)).

| Componente | Uso | Flutter |
| --- | --- | --- |
| [`Button`](Button/README.md) | Acción principal (bronce), de marca (pátina), secundaria o enlace | `HxButton` |
| [`TextField`](TextField/README.md) | Campo con etiqueta, ayuda y error accesible | `HxTextField` |
| [`SwitchRow`](SwitchRow/README.md) | Permiso de consentimiento con interruptor o «Requerido» | `HxSwitchRow` |
| [`Chip`](Chip/README.md) | Selección de programa, ejercicio o filtro | `HxChip` |
| [`Badge`](Badge/README.md) | Estado o prioridad con texto | `HxBadge` |
| [`Card`](Card/README.md) | Superficie clara o tarjeta oscura destacada | `HxCard` |
| [`ExerciseRow`](ExerciseRow/README.md) | Fila de ejercicio del plan | `HxExerciseRow` |
| [`ProgressBar`](ProgressBar/README.md) | Avance hacia una meta o en un cuestionario | `HxProgressBar` |
| [`Notice`](Notice/README.md) | Aviso, límite clínico o error | `HxNotice` |
| [`TabBar`](TabBar/README.md) | Barra de pestañas de la app | `HxTabBar` |
| [`StatTile`](StatTile/README.md) | Cifra destacada del progreso | `HxStatTile` |
| [`YesNoQuestion`](YesNoQuestion/README.md) | Pregunta sí/no del PAR-Q | `HxYesNoQuestion` |

`Cover/` es la portada de la marca, no un componente.

## Próximo paso

`bundle.js` es la versión distribuible, escrita sin compilador. Cuando empiece `apps/portal`, conviene moverla a un paquete `packages/hercules_web_ui` en TypeScript con pruebas, manteniendo estas mismas props.
