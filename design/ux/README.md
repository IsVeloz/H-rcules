# Experiencia de usuario

Prototipo navegable de Hércules: la app del usuario, el portal profesional y la landing con lista de espera. Los datos que aparecen son de ejemplo.

## App del usuario

El flujo va del consentimiento al plan supervisado: cada permiso se acepta por separado, un «sí» en el cuestionario de salud bloquea el plan hasta que un profesional lo revise, y la cámara solo envía métricas.

<table><tr><td align="center"><img src="capturas/00-login.png" width="180" alt="Inicio de sesión"><br><sub>Inicio de sesión</sub></td><td align="center"><img src="capturas/01-consentimiento.png" width="180" alt="1. Consentimiento"><br><sub>1. Consentimiento</sub></td><td align="center"><img src="capturas/02-cuestionario-salud.png" width="180" alt="2. Cuestionario de salud (PAR-Q)"><br><sub>2. Cuestionario de salud (PAR-Q)</sub></td><td align="center"><img src="capturas/03-evaluacion-camara.png" width="180" alt="3. Evaluación por cámara"><br><sub>3. Evaluación por cámara</sub></td></tr><tr><td align="center"><img src="capturas/04-plan-de-hoy.png" width="180" alt="4. Plan de hoy"><br><sub>4. Plan de hoy</sub></td><td align="center"><img src="capturas/05-progreso.png" width="180" alt="5. Progreso"><br><sub>5. Progreso</sub></td><td align="center"><img src="capturas/06-respuesta-profesional.png" width="180" alt="6. Respuesta del profesional"><br><sub>6. Respuesta del profesional</sub></td><td align="center"><img src="capturas/07-explorador-3d.png" width="180" alt="7. Explorador muscular 3D"><br><sub>7. Explorador muscular 3D</sub></td></tr></table>

## Portal profesional

La cola clínica ordena los casos por prioridad. Al abrir uno, el profesional ve solo los datos autorizados, fija límites al plan y notifica a la persona.

![Portal profesional: cola clínica](capturas/08-portal-cola-clinica.png)

## Landing con lista de espera

![Landing](capturas/10-landing.png)

## Archivos

| Ruta | Qué es |
| --- | --- |
| [`index.html`](index.html) | Índice de pantallas con enlaces a cada prototipo |
| [`mockups/`](mockups/) | Pantallas de la app, el portal y la lámina de logos (`*.dc.html`), con su orden en `canvas.json` |
| [`landing/`](landing/) | Landing con el formulario de lista de espera, hecha con los componentes de [`../components`](../components/README.md) |
| [`capturas/`](capturas/) | Capturas en PNG de cada pantalla |
| [`hx-runtime.js`](hx-runtime.js) | Intérprete que permite abrir las pantallas fuera de claude.ai |

### Cómo funcionan los `*.dc.html`

Las pantallas se diseñaron en un lienzo de claude.ai. Cada archivo trae su plantilla en `<x-dc>` y su lógica en una clase `Component`; `support.js` carga [`hx-runtime.js`](hx-runtime.js), que dibuja la plantilla con React 18. Así los archivos originales se abren tal cual, con su interacción (interruptores, preguntas, modelo 3D). Para verlos, sigue las instrucciones de [`design/README.md`](../README.md).

Son prototipos de diseño, no código de producción: la app se construye en Flutter con `packages/hercules_ui` y el portal en React con `design/components`.

### Explorador muscular 3D

Muestra qué músculos trabaja cada ejercicio de las pruebas físicas de Carabineros, PDI y Fuerzas Armadas. Usa three.js y un modelo anatómico derivado de BodyParts3D (© DBCLS, CC BY 4.0), simplificado y agrupado en 14 grupos musculares ([`../vendor/hercules-anatomia.js`](../vendor/hercules-anatomia.js)).
