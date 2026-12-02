# API Hércules (`services/api`)

NestJS 11 · TypeScript estricto · PostgreSQL 16 con Kysely · Keycloak (OIDC) · Node 22.12 o superior.

Primer servicio del backend. Implementa la base de la que depende todo lo demás: **identidad seudónima, consentimiento como puerta y auditoría inalterable** ([ADR 0003](../../docs/adr/0003-consentimiento-como-puerta.md)).

## Endpoints

| Método | Ruta | Rol | Qué hace |
|---|---|---|---|
| GET | `/health` | público | Estado del servicio y de la base (503 si no hay base) |
| GET | `/v1/consent/purposes` | autenticado | Propósitos y versión vigente de cada texto |
| GET | `/v1/me/consents` | usuario | Estado de mis consentimientos |
| PUT | `/v1/me/consents/:purpose` | usuario | Aceptar `{ "textVersion": "2026-12-v1" }` |
| DELETE | `/v1/me/consents/:purpose` | usuario | Revocar con efecto inmediato |
| GET | `/v1/admin/audit/verify` | admin | Verifica la cadena de hashes de auditoría |

Documentación interactiva en `/docs` (fuera de producción). Contrato en `packages/api-contract/openapi.json` (`npm run openapi`).

Errores con código estable para la app: `AUTH_REQUIRED`, `AUTH_INVALID`, `ROLE_REQUIRED`, `CONSENT_REQUIRED`, `CONSENT_TEXT_OUTDATED`, `PURPOSE_UNKNOWN`.

## Reglas que el código garantiza

- **Seudónimo.** Los datos de salud usan `subject_id`; el id de Keycloak solo vive en `identity.subject`.
- **Solo agregar.** `consent_record` y `audit_event` no se editan ni se borran: lo impiden triggers de PostgreSQL. Revocar es un registro nuevo.
- **Texto versionado.** Si cambia el texto de un propósito, sube su `textVersion`; los consentimientos anteriores pasan a `outdated` y no dan acceso.
- **La puerta.** Todo módulo que lea o escriba datos de salud llama primero a `ConsentService.assertAllowed(subjectId, purpose, actorId)`. Una negación queda auditada.
- **Auditoría encadenada.** Cada evento guarda el hash del anterior; `verify` detecta ediciones, borrados e inserciones. Al apagar, la cola se vacía antes de cerrar la base.
- **Límites entre módulos.** Un módulo solo importa a otro por su `index.ts`, y solo `consent` escribe en `consent_record`. Lo vigila `test/module-boundaries.spec.ts`.

## Desarrollo

```bash
cp .env.example .env    # ajusta credenciales
npm ci
npm run start:dev       # recarga en caliente (ts-node, con metadatos de decoradores)
npm run lint && npm run typecheck
npm test                # PostgreSQL en memoria (pg-mem): rápido, sin Docker
TEST_DATABASE_URL=postgres://usuario:clave@localhost:5432/postgres npm run test:pg   # PostgreSQL real
```

Con `TEST_DATABASE_URL`, cada prueba crea y borra su propia base, con migraciones completas y triggers activos. El CI corre así.

## Estructura

```
src/
  config/     variables de entorno validadas (falla al arrancar si falta algo)
  database/   conexión, migraciones SQL versionadas y su ejecutor
  auth/       verificación de JWT de Keycloak, guardia global, @Public, @Roles
  identity/   id externo → subject_id seudónimo
  consent/    catálogo de propósitos, reglas puras, repositorio, servicio y API
  audit/      cadena de hashes, servicio con cola, escucha de eventos de consentimiento
  health/     /health
test/         e2e (supertest), límites entre módulos y utilidades de prueba
```

## Agregar un módulo de datos de salud

1. Crea `src/<modulo>/` con su `index.ts` como única API pública.
2. Antes de cada lectura o escritura: `await consents.assertAllowed(subjectId, '<propósito>', user.userId)`.
3. Tablas nuevas en el esquema `health`, en una migración nueva de `migrations.ts` (nunca edites una aplicada).
4. Agrega pruebas e2e para el caso sin consentimiento (403 `CONSENT_REQUIRED`).
