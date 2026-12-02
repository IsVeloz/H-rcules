# ADR 0002: Backend en NestJS (TypeScript) en lugar de Kotlin

- Estado: aceptada (reemplaza la elección de Kotlin + Spring Modulith del documento inicial)
- Fecha: 2026-12-02

## Contexto
El documento inicial proponía Kotlin + Spring Modulith y aceptaba NestJS como alternativa. El proyecto es individual; el entorno de desarrollo asistido usado para construir el código base solo alcanza el registro npm, por lo que el código Kotlin no podía compilarse ni probarse allí.

## Decisión
NestJS 11 con TypeScript estricto, Kysely sobre PostgreSQL, migraciones SQL versionadas, autenticación OIDC con Keycloak validada con `jose`, y módulos con límites explícitos (cada módulo expone solo su servicio público).

## Consecuencias
Un solo lenguaje para backend y portal (TypeScript), contratos OpenAPI compartidos y pruebas que corren sin Docker gracias a `pg-mem`. Las pruebas contra PostgreSQL real corren en CI con Docker Compose.

## Nota (diciembre de 2026): módulos CommonJS

La API compila a CommonJS y las pruebas corren en Jest con ts-jest. Por eso se fija Kysely en `~0.28` y jose en `^5`: Kysely 0.29 y jose 6 se publican solo como ESM y Jest no los carga en modo CommonJS. Dependabot ignora esas versiones. Migrar a ESM (o a otro ejecutor de pruebas) es una decisión aparte, que irá junto con la actualización a NestJS 12.
