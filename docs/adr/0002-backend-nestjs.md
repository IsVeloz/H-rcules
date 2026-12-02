# ADR 0002: Backend en NestJS (TypeScript) en lugar de Kotlin

- Estado: aceptada (reemplaza la elección de Kotlin + Spring Modulith del documento inicial)
- Fecha: 2026-12-02

## Contexto
El documento inicial proponía Kotlin + Spring Modulith y aceptaba NestJS como alternativa. El proyecto es individual; el entorno de desarrollo asistido usado para construir el código base solo alcanza el registro npm, por lo que el código Kotlin no podía compilarse ni probarse allí.

## Decisión
NestJS 11 con TypeScript estricto, Kysely sobre PostgreSQL, migraciones SQL versionadas, autenticación OIDC con Keycloak validada con `jose`, y módulos con límites explícitos (cada módulo expone solo su servicio público).

## Consecuencias
Un solo lenguaje para backend y portal (TypeScript), contratos OpenAPI compartidos y pruebas que corren sin Docker gracias a `pg-mem`. Las pruebas contra PostgreSQL real corren en CI con Docker Compose.
