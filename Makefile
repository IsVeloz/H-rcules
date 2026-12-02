.PHONY: up down logs api-dev test test-pg lint build openapi

# Variables locales (usuario y clave de PostgreSQL) para test-pg; el archivo no se versiona.
-include infra/docker/.env

COMPOSE = docker compose -f infra/docker/docker-compose.yml --env-file infra/docker/.env

up:
	$(COMPOSE) up -d --build

down:
	$(COMPOSE) down

logs:
	$(COMPOSE) logs -f api

api-dev:
	cd services/api && npm run start:dev

test:
	cd services/api && npm test

# Pruebas contra el PostgreSQL de Docker Compose (requiere `make up`).
test-pg:
	cd services/api && TEST_DATABASE_URL=postgres://$(POSTGRES_USER):$(POSTGRES_PASSWORD)@localhost:5432/postgres npm test -- --runInBand

lint:
	cd services/api && npm run lint

build:
	cd services/api && npm run build

openapi:
	cd services/api && npm run openapi
