# ADR 0001: Monorepo

- Estado: aceptada
- Fecha: 2026-12-02

## Contexto
Una sola persona desarrolla app, portal, backend e infraestructura. Los contratos entre ellos (API, componentes) cambian seguido en el MVP.

## Decisión
Un monorepo con `apps/`, `services/`, `packages/`, `infra/`, `ml/` y `docs/`. Un pipeline de CI por componente, activado por las rutas que cambian.

## Consecuencias
Cambios atómicos entre API y clientes; un solo lugar para ADR y convenciones. El repositorio crecerá; si un componente necesita ciclo propio, se separa.
