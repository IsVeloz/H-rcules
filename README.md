# Hércules

[![API](https://github.com/IsVeloz/H-rcules/actions/workflows/api.yml/badge.svg)](https://github.com/IsVeloz/H-rcules/actions/workflows/api.yml)
![Estado](https://img.shields.io/badge/estado-prototipo-C8A24B)
![Licencia](https://img.shields.io/badge/licencia-propietaria-1F1B16)

**Entrenamiento de fuerza personalizado, con evaluación corporal por cámara, consentimiento explícito y supervisión profesional.**

Hércules reconoce el cuerpo de la persona con la cámara del teléfono, arma un programa de fuerza a su medida y lo pone bajo la mirada de un profesional de salud que revisa el caso y ajusta el plan. La meta del programa base es aumentar un 15 % la masa muscular con progresión medible y segura.

> Hércules es un prototipo. No es un dispositivo médico y no reemplaza la evaluación de un profesional de la salud.

## Principios

- **Consentimiento como puerta.** Ningún dato de salud se lee ni se escribe sin un consentimiento vigente para ese propósito. Revocar tiene efecto inmediato.
- **Las fotos no salen del teléfono.** La evaluación corporal corre en el dispositivo; al servidor llegan métricas, salvo que la persona acepte guardar fotos cifradas.
- **Supervisión humana.** El plan lo revisa un profesional (médico, kinesiólogo, nutricionista o entrenador), con retroalimentación sobre cada caso.
- **Trazabilidad.** Cada acceso, permitido o negado, queda en una auditoría encadenada por hash que delata cualquier alteración.

<p align="center">
<img src="design/ux/capturas/00-login.png" width="160" alt="Inicio de sesión">
<img src="design/ux/capturas/01-consentimiento.png" width="160" alt="Consentimiento">
<img src="design/ux/capturas/03-evaluacion-camara.png" width="160" alt="Evaluación por cámara">
<img src="design/ux/capturas/06-respuesta-profesional.png" width="160" alt="Respuesta del profesional">
<img src="design/ux/capturas/07-explorador-3d.png" width="160" alt="Explorador muscular 3D">
</p>

## Estado

| Componente | Ruta | Estado |
|---|---|---|
| Backend: identidad, consentimiento, auditoría | `services/api` | ✅ Funcional y probado (27 pruebas, PostgreSQL real en CI) |
| Contrato OpenAPI | `packages/api-contract` | ✅ Generado desde el backend |
| Marca y sistema de diseño | `design/branding`, `design/tokens` | ✅ Logo, paleta, tipografía y voz |
| Componentes web | `design/components` | ✅ 12 componentes React con galería |
| Mockups y landing | `design/ux` | ✅ 11 pantallas navegables con capturas |
| Documentación de producto | `docs/producto` | ✅ Requisitos, arquitectura, datos y hoja de ruta |
| Sistema de diseño Flutter | `packages/hercules_ui` | 🟡 Componentes listos, primera compilación en CI |
| Sensor de torso (ESP32, opcional) | `devices/torso-sensor` | 🟡 Firmware compilado y con pruebas; falta probarlo en la tarjeta |
| Infraestructura de desarrollo | `infra/docker` | ✅ PostgreSQL, Keycloak, NATS y API |
| App móvil | `apps/mobile` | ⏳ Por construir |
| Portal profesional | `apps/portal` | ⏳ Por construir |
| Conteo de repeticiones | `ml/pose-rules` | ⏳ Por construir |
| Despliegue (k3s, Ansible) | `infra/k8s`, `infra/ansible` | ⏳ Fase 5 |

## Estructura

```
hercules/
├── apps/
│   ├── mobile/            App Flutter (Android e iOS)
│   └── portal/            Portal web para profesionales de salud (React)
├── services/
│   └── api/               Backend NestJS: identidad, consentimiento, auditoría
├── packages/
│   ├── hercules_ui/       Sistema de diseño en Flutter (componentes Hx*)
│   └── api-contract/      Contrato OpenAPI generado desde el backend
├── devices/
│   └── torso-sensor/      Firmware y guía de armado del sensor con ESP32
├── ml/
│   └── pose-rules/        Reglas de conteo de repeticiones y datos de validación
├── design/
│   ├── branding/          Guía de marca, logo y exploraciones
│   ├── tokens/            Tokens de diseño (JSON y CSS)
│   ├── components/        12 componentes React (window.Hercules)
│   └── ux/                Mockups navegables, landing y capturas
├── infra/
│   ├── docker/            Docker Compose para desarrollo y piloto en Linux
│   ├── k8s/               Manifiestos de k3s
│   └── ansible/           Preparación de servidores Ubuntu
└── docs/
    ├── adr/               Decisiones de arquitectura
    └── producto/          Requisitos, arquitectura, datos, seguridad y hoja de ruta
```

## Stack

| Capa | Tecnología |
|---|---|
| App móvil | Flutter 3.50+ con `material_ui`, evaluación de pose en el dispositivo |
| Portal | React + TypeScript |
| Backend | NestJS 11, TypeScript estricto, Kysely |
| Datos | PostgreSQL 16 (esquemas `identity`, `health`, `audit`) |
| Identidad | Keycloak 26 (OIDC, PKCE, roles por profesión) |
| Mensajería | NATS JetStream |
| Plataforma | Linux (Ubuntu), Docker, k3s |

## Inicio rápido

Requisitos: Node.js 22.12+, Docker 24+ con Compose v2, y Flutter 3.50+ solo para el móvil.

```sh
cp infra/docker/.env.example infra/docker/.env   # y cambia las claves
make up          # PostgreSQL, Keycloak, NATS y la API
make test        # pruebas del backend en memoria, sin Docker
make test-pg     # las mismas pruebas contra el PostgreSQL de Docker
```

- API: http://localhost:3000 · documentación interactiva en `/docs`
- Keycloak: http://localhost:8080 (realm `hercules`)

Detalle del backend en [`services/api/README.md`](services/api/README.md).

## Trabajar con Claude Code

El repositorio incluye [`CLAUDE.md`](CLAUDE.md), con el mapa del proyecto, los comandos y las reglas que no se rompen (consentimiento, datos seudónimos, migraciones, límites entre módulos). En [`.claude/settings.json`](.claude/settings.json) están los comandos que puede correr sin preguntar, y tiene bloqueada la lectura de `.env` y llaves.

```sh
git clone https://github.com/IsVeloz/H-rcules.git hercules && cd hercules
claude
```

## Diseño

La marca, los componentes y los prototipos están en [`design/`](design/README.md); la documentación de producto, en [`docs/producto/documentacion-inicial.md`](docs/producto/documentacion-inicial.md).

## Decisiones de arquitectura

- [0001: Monorepo](docs/adr/0001-monorepo.md)
- [0002: Backend en NestJS](docs/adr/0002-backend-nestjs.md)
- [0003: El consentimiento como puerta](docs/adr/0003-consentimiento-como-puerta.md)

## Contribuir

Issues y pull requests son bienvenidos. Usa Conventional Commits en español (`feat(consent): …`) y verifica antes de abrir el PR:

```sh
cd services/api && npm run lint && npm run typecheck && npm test && npm run build
```

Al contribuir aceptas los términos de la sección 1.c de la [licencia](LICENSE). Para reportar vulnerabilidades, sigue [SECURITY.md](SECURITY.md).

## Licencia

Código visible, **no código abierto**. Todos los derechos reservados: se puede leer y revisar, pero usarlo, copiarlo, modificarlo o distribuirlo requiere autorización escrita. Ver [LICENSE](LICENSE).
