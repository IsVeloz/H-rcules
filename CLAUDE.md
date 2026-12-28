# Hércules: guía para Claude Code

Responde siempre en español. Código y nombres técnicos en inglés; mensajes al usuario, comentarios y documentación en español.

## Qué es

Prototipo de entrenamiento de fuerza personalizado. La persona entrega sus datos con consentimiento explícito, la cámara del teléfono calcula métricas corporales y un profesional de salud supervisa el plan. Meta del programa: un 15 % más de masa muscular con seguimiento profesional. No es un dispositivo médico.

## Mapa del repositorio

- `services/api`: backend NestJS 11 + Kysely + PostgreSQL 16. Es la única parte con pruebas automatizadas hoy. Ver `services/api/README.md`.
- `packages/hercules_ui`: sistema de diseño en Flutter (componentes `Hx*`).
- `packages/api-contract/openapi.json`: contrato generado. No se edita a mano: `cd services/api && npm run openapi`.
- `apps/mobile`, `apps/portal`, `ml/pose-rules`, `infra/k8s`, `infra/ansible`: por construir (solo README).
- `infra/docker`: Docker Compose de desarrollo (PostgreSQL, Keycloak con el realm `hercules`, NATS, API).
- `docs/adr`: decisiones de arquitectura. Lee 0003 antes de tocar datos de salud.
- `docs/producto/documentacion-inicial.md`: requisitos (RF/RNF), reglas clínicas, modelo de datos y hoja de ruta.
- `devices/torso-sensor`: firmware C++ (PlatformIO) y guía de armado (`docs/guia-armado.md`) del sensor opcional con ESP32. Se verifica con `pio test -e native` y `pio run -e banco -e bateria`.
- `design/`: marca (`branding/`), tokens, 12 componentes React (`components/`) y mockups navegables (`ux/`). Las pantallas nuevas deben respetar `design/branding/README.md` y usar los tokens. `design/vendor/` es de terceros: no se edita (ver `THIRD_PARTY_NOTICES.md`).

## Comandos (desde `services/api`)

```bash
npm ci
npm run lint && npm run typecheck
npm test                      # pg-mem, sin Docker
npm run test:pg               # requiere TEST_DATABASE_URL apuntando a PostgreSQL (crea una base por prueba)
npm run build
npm run openapi               # regenera el contrato
npm run start:dev             # requiere .env (copia .env.example)
```

Desde la raíz: `make up`, `make test`, `make test-pg`.

## Reglas que no se rompen

1. **Consentimiento primero.** Todo acceso a datos de salud llama antes a `ConsentService.assertAllowed(subjectId, purpose, actorId)`. Sin excepción, ni siquiera para profesionales.
2. **Seudónimo.** Las tablas de `health` usan `subject_id`, nunca el id de Keycloak, el correo ni el nombre.
3. **Solo agregar.** `health.consent_record` y `audit.audit_event` no se editan ni se borran. Un cambio de estado es un registro nuevo.
4. **Migraciones.** Nunca edites una migración aplicada en `src/database/migrations.ts`; agrega una nueva con el siguiente número.
5. **Límites entre módulos.** Un módulo importa a otro solo por su `index.ts`. `test/module-boundaries.spec.ts` lo verifica.
6. **Textos de consentimiento.** Si cambias la descripción de un propósito en `consent.catalog.ts`, sube su `textVersion`.
7. **Datos sintéticos.** Nunca datos reales de personas en pruebas, semillas ni ejemplos.
8. **Sin secretos en el repo.** `.env` está ignorado; usa `.env.example`.

## Estilo de código

- TypeScript estricto (`noUncheckedIndexedAccess`), tipos de retorno explícitos, `import type` para tipos.
- Errores HTTP con `code` estable en mayúsculas (`CONSENT_REQUIRED`); la app depende de esos códigos.
- Reloj inyectado con `CLOCK`; nada de `new Date()` en la lógica de negocio.
- Lógica pura separada de la E/S (ver `consent.policy.ts`, `audit.chain.ts`) y con pruebas unitarias.
- Cada endpoint nuevo lleva prueba e2e del caso feliz, del 401/403 y del caso sin consentimiento.
- No uses `tsx` ni esbuild para ejecutar la API: no emiten los metadatos de decoradores que NestJS necesita para inyectar dependencias y validar DTO.

## Antes de dar algo por terminado

`npm run lint && npm run typecheck && npm test && npm run build`. Si cambiaste rutas o DTO, también `npm run openapi` y versiona el contrato. Si tocaste SQL o concurrencia, corre `npm run test:pg` contra PostgreSQL real.

## Commits

Conventional Commits en español: `feat(consent): …`, `fix(audit): …`. Ramas cortas sobre `main`.
