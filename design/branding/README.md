# Marca Hércules

**Fuerza con respaldo.** Hércules es una app de entrenamiento de fuerza que evalúa el cuerpo con la cámara del teléfono y ajusta el plan bajo supervisión de profesionales de salud. La paleta toma el bronce clásico del *Perseo* de Cellini, la referencia visual del proyecto: pátina verde, bronce oscuro y mármol. El logo, una barra con discos que forma la H, la lleva al mundo del entrenamiento.

## Esencia de marca

- **Propósito:** que cualquier persona gane fuerza y masa muscular de forma segura y medible.
- **Promesa:** un plan que se adapta a tu cuerpo y que un profesional respalda.
- **Personalidad:** heroica pero sobria, exigente pero cuidadosa, científica sin ser fría.
- **Lo que no somos:** culto al físico, promesas mágicas ni antes/después milagrosos.

## Logo

El símbolo es una **barra con dos discos que forma la H**: se lee como entrenamiento de fuerza a primera vista y como la inicial de Hércules. Los discos van en `patina`, la barra y los topes en `bronce`.

| Versión | Archivo | Uso |
| --- | --- | --- |
| Principal | [`logo/hercules-pesa.svg`](logo/hercules-pesa.svg) | Discos `patina`, barra `bronce`. Uso por defecto. |
| Bronce | [`logo/hercules-pesa-bronce.svg`](logo/hercules-pesa-bronce.svg) | Todo `bronce`. Impresos a una tinta o fondos de color. |
| Claro | [`logo/hercules-pesa-claro.svg`](logo/hercules-pesa-claro.svg) | Discos `patina-clara`, barra `marmol`. Sobre fondos oscuros. |

- **Wordmark:** «hércules» en minúsculas, Inter 800, espaciado −0,02 em, a la derecha del símbolo; alto de la x = 35% del alto del símbolo.
- **Área de respeto:** el ancho de un disco libre en cada lado.
- **Tamaño mínimo:** 20 px en pantalla; 8 mm impreso.
- **No hacer:** cambiar colores fuera de las tres versiones, rotar, estirar, agregar más discos, sombras o usar el símbolo sobre fotos sin fondo sólido.

Versiones PNG con fondo transparente, en 512 y 1024 px, en [`logo/png/`](logo/png/).

<p>
<img src="logo/hercules-pesa.svg" width="96" alt="Logo principal">
<img src="logo/hercules-pesa-bronce.svg" width="96" alt="Logo bronce">
<img src="logo/hercules-pesa-claro.svg" width="96" alt="Logo claro" style="background:#1C211F">
</p>

El símbolo anterior (arco con H y ala) queda en [`anterior/`](anterior/) solo como referencia; no se usa. Las cinco direcciones que se exploraron antes de elegir la D están en [`exploraciones/`](exploraciones/) y en la [lámina de opciones](../ux/capturas/09-opciones-logo.png).

## Paleta

Los valores viven en [`../tokens/tokens.json`](../tokens/tokens.json) y, como variables CSS, en [`../tokens/tokens.css`](../tokens/tokens.css).


| Rol | Token | Hex | Contraste sobre `marmol` |
| --- | --- | --- | --- |
| Fondo | `marmol` | #F4EFE6 | — |
| Texto principal | `bronce` | #1C211F | 14,3:1 |
| Texto secundario | `bronce-suave` | #4E5551 | 6,7:1 |
| Marca | `patina` | #2E6B5E | 5,4:1 |
| Acento (formas) | `oro-bronce` | #B07A3A | 3,2:1, solo formas o texto ≥ 24 px |
| Aviso (texto) | `oro-bronce-texto` | #8A5A22 | 5,1:1 |
| Error | `error` | #A3261B | 6,4:1 |
| Acento en oscuro | `patina-clara` | #8FD3BE | 9,5:1 sobre `bronce` |

**Proporción:** 60% `marmol`, 25% `bronce`, 10% `patina`, 5% `oro-bronce`. El oro es escaso a propósito: marca logros y detalles de marketing. La app usa `bronce` para el botón principal y `patina` para enlaces, insignias y estados positivos.

## Tipografía

**Inter** (Google Fonts) es la única familia de la marca:
- `wordmark` y `display` (800, espaciado −0,02 em) para el logo, titulares de marketing y portadas.
- Interfaz: `h1` 28 px, `h2` 20 px, `body` 15 px, `small` 13 px, `label` 12 px y `cifra` 48 px para números grandes.

## Voz y tono

Hablamos de tú, en español de Chile neutro, con frases cortas y datos concretos.

| Sí | No |
| --- | --- |
| «Principiantes pueden ganar de 3,5 a 4,5 kg de músculo en 12 meses.» | «¡Aumenta un 15% tu masa en semanas!» |
| «Tu kinesiólogo ajustó tu plan.» | «El algoritmo decidió por ti.» |
| «Baja más: el codo llega a 80°.» | «Mal hecho, repite.» |
| «Tus fotos nunca salen de tu teléfono.» | «Usamos IA avanzada de última generación.» |

## Imagen e iconografía

- **Fotografía:** personas reales entrenando, luz natural, texturas de piedra y metal. Sin cuerpos retocados ni fotos de antes/después sin consentimiento escrito.
- **Gráficos:** discos y barras como recurso decorativo; puntos corporales en `patina-clara` sobre `bronce`.
- **Íconos:** de contorno, trazo 2 px, esquinas redondeadas (estilo Tabler o Lucide). Sin emoji.

## Componentes

La biblioteca expone 12 componentes React 18 en `window.Hercules` ([`../components/`](../components/README.md)). El paquete Flutter `hercules_ui` tiene los mismos componentes con prefijo `Hx` y las mismas props.

| Componente | Uso |
| --- | --- |
| `Button` | Acción principal (bronce), de marca (pátina), secundaria o enlace |
| `TextField` | Campo con etiqueta, ayuda y error accesible |
| `SwitchRow` | Permiso de consentimiento con interruptor o «Requerido» |
| `Chip` | Selección de programa, ejercicio o filtro |
| `Badge` | Estado o prioridad con texto |
| `Card` | Superficie clara o tarjeta oscura destacada |
| `ExerciseRow` | Fila de ejercicio del plan |
| `ProgressBar` | Avance hacia una meta o en un cuestionario |
| `Notice` | Aviso, límite clínico o error |
| `TabBar` | Barra de pestañas de la app (Hoy, Progreso, Mensajes, Perfil) |
| `StatTile` | Cifra destacada del progreso |
| `YesNoQuestion` | Pregunta sí/no del PAR-Q |

Bordes de controles en `#8F8574` (3,2:1 sobre `marmol`), foco con contorno `patina` de 3 px y objetivos táctiles de 44 px como mínimo.

## Accesibilidad

Texto con contraste 4,5:1 o más; `oro-bronce` y `arenisca` nunca como texto pequeño. Objetivos táctiles de 44 px. El color nunca es la única señal: prioridad y errores llevan siempre texto.
