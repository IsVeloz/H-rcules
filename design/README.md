# Diseño de Hércules

Marca, sistema de diseño, componentes de interfaz y experiencia de usuario. Todo lo que está aquí se diseñó junto con el producto y es la referencia para construir la app móvil (`apps/mobile`), el portal (`apps/portal`) y la landing.

| Carpeta | Contenido |
| --- | --- |
| [`branding/`](branding/README.md) | Guía de marca: logo «Pesa» y sus versiones, paleta, tipografía, voz y tono, imagen |
| [`tokens/`](tokens/) | Tokens de diseño en JSON y como variables CSS |
| [`components/`](components/README.md) | Biblioteca de 12 componentes React (`window.Hercules`) con vistas previas |
| [`ux/`](ux/README.md) | Mockups navegables de la app y el portal, landing con lista de espera y capturas |
| [`vendor/`](vendor/) | React 18, three.js y el modelo anatómico 3D (licencias en [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md)) |

Los componentes Flutter equivalentes (`HxButton`, `HxTextField`…) están en [`packages/hercules_ui`](../packages/hercules_ui).

<p align="center">
<img src="ux/capturas/01-consentimiento.png" width="180" alt="Pantalla de consentimiento">
<img src="ux/capturas/04-plan-de-hoy.png" width="180" alt="Plan de hoy">
<img src="ux/capturas/05-progreso.png" width="180" alt="Progreso">
<img src="ux/capturas/07-explorador-3d.png" width="180" alt="Explorador muscular 3D">
</p>

## Ver los prototipos en tu equipo

Las páginas HTML se abren con cualquier servidor estático desde la raíz del repositorio:

```sh
python3 -m http.server 8000
```

- Pantallas: http://localhost:8000/design/ux/
- Componentes: http://localhost:8000/design/components/

Usan la fuente Inter desde Google Fonts; sin conexión se ven con la fuente del sistema.

## Reglas

- Los colores, espacios y radios salen de `tokens/`; no se escriben valores sueltos en las apps.
- Contraste de texto 4,5:1 o más, objetivos táctiles de 44 px y el color nunca como única señal.
- Los datos de las pantallas son de ejemplo. Nunca se usan datos ni fotos de personas reales.
