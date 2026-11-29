COMPOSE = docker compose

.PHONY: up down logs seed reset dev-db sqlc

up:
	$(COMPOSE) up -d --build

down:
	$(COMPOSE) down

logs:
	$(COMPOSE) logs -f app

seed:
	go run ./cmd/seed

reset:
	$(COMPOSE) down -v
	$(COMPOSE) up -d --build

dev-db:
	$(COMPOSE) -f compose.dev.yaml up -d

sqlc:
	sqlc generate
