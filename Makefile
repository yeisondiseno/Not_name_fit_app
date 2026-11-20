.PHONY: help dev up down db-wait db-reset dev-back dev-front test test-parity lint install migrate e2e-local e2e-onboarding-v3 \
	e2e-flow-01 e2e-flow-02 e2e-flow-03 e2e-flow-04 e2e-flow-05 e2e-flow-06 e2e-flow-07 e2e-flow-08 e2e-flow-12

# Postgres container name (docker-compose.yml)
DB_CONTAINER := not_name_fit_db
PGWAIT_ATTEMPTS := 45

# docker compose (Docker Desktop / docker-ce) or podman-compose (Fedora)
COMPOSE := $(shell \
	if command -v docker >/dev/null 2>&1; then echo "docker compose"; \
	elif command -v podman-compose >/dev/null 2>&1; then echo "podman-compose"; \
	elif command -v podman >/dev/null 2>&1 && podman compose version >/dev/null 2>&1; then echo "podman compose"; \
	fi)

help:
	@echo "Targets:"
	@echo "  make dev          - full local stack (db, api, emulator, app)"
	@echo "  make install      - install back + front deps"
	@echo "  make up           - start Postgres (Docker/Podman)"
	@echo "  make db-wait      - block until Postgres accepts connections"
	@echo "  make db-reset     - destroy pg volume and run migrations (local dev only)"
	@echo "  make down         - stop container services"
	@echo "  make dev-back     - run FastAPI with reload"
	@echo "  make dev-front    - start Expo"
	@echo "  make test         - run backend + frontend tests"
	@echo "  make test-parity  - run ruleset parity on both sides"
	@echo "  make lint         - ruff + eslint + typechecks"
	@echo "  make migrate      - alembic upgrade head (Postgres required)"
	@echo "  QA checklist      - planing/qa-mvp-checklist.md (MVP slices A–E)"
	@if [ -z "$(COMPOSE)" ]; then \
		echo ""; \
		echo "Postgres: instala un runtime de contenedores, p. ej.:"; \
		echo "  sudo dnf install podman-compose   # Fedora (recomendado)"; \
		echo "  sudo dnf install docker-ce docker-compose-plugin"; \
	fi

install:
	cd back && uv sync --group dev
	cd front && pnpm install

up:
	@if [ -z "$(COMPOSE)" ]; then \
		echo "Error: no hay docker/podman compose. Instala podman-compose:"; \
		echo "  sudo dnf install podman-compose"; \
		exit 1; \
	fi
	$(COMPOSE) up -d db
	@$(MAKE) db-wait

db-wait:
	@echo "Esperando Postgres ($(PGWAIT_ATTEMPTS)s máx)..."
	@ok=0; \
	for i in $$(seq 1 $(PGWAIT_ATTEMPTS)); do \
		if command -v pg_isready >/dev/null 2>&1 && pg_isready -h localhost -p 5432 -U fit -d fit >/dev/null 2>&1; then \
			ok=1; echo "Postgres listo (pg_isready en el host)."; break; \
		fi; \
		if podman inspect $(DB_CONTAINER) --format '{{.State.Health.Status}}' 2>/dev/null | grep -qx healthy; then \
			ok=1; echo "Postgres listo (healthcheck Podman)."; break; \
		fi; \
		if docker inspect $(DB_CONTAINER) --format '{{.State.Health.Status}}' 2>/dev/null | grep -qx healthy; then \
			ok=1; echo "Postgres listo (healthcheck Docker)."; break; \
		fi; \
		if podman exec $(DB_CONTAINER) pg_isready -U fit -d fit >/dev/null 2>&1; then \
			ok=1; echo "Postgres listo (pg_isready en el contenedor)."; break; \
		fi; \
		sleep 1; \
	done; \
	if [ "$$ok" != 1 ]; then \
		echo "Error: Postgres no respondió a tiempo."; \
		echo "Revisa: $(COMPOSE) logs db"; \
		exit 1; \
	fi

db-reset:
	@if [ -z "$(COMPOSE)" ]; then \
		echo "Error: no hay docker/podman compose."; \
		exit 1; \
	fi
	@echo "ADVERTENCIA: borra el volumen pgdata y todos los datos locales."
	$(COMPOSE) down -v
	@$(MAKE) up
	@$(MAKE) migrate

down:
	@if [ -z "$(COMPOSE)" ]; then \
		echo "Error: no hay docker/podman compose."; \
		exit 1; \
	fi
	$(COMPOSE) down

dev:
	bash scripts/dev-local.sh $(ARGS)

dev-back:
	cd back && uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

dev-front:
	cd front && pnpm start

test:
	cd back && uv run pytest
	cd front && pnpm test

test-parity:
	cd back && uv run pytest tests/recovery/test_parity.py -q
	cd front && pnpm test:parity

e2e:
	bash scripts/run-e2e.sh 02-log-index-happy-path.yaml

e2e-onboarding:
	bash scripts/run-e2e.sh 01-onboarding-to-today.yaml

e2e-local:
	bash scripts/e2e-local.sh $(ARGS)

e2e-onboarding-v3:
	bash scripts/e2e-local.sh .maestro/flows/05-onboarding-v3-minimal.yaml

# One-shot Maestro (emulator + dev client; same as e2e-local):
e2e-flow-01: ; bash scripts/e2e-local.sh 01-onboarding-to-today.yaml
e2e-flow-02: ; bash scripts/e2e-local.sh 02-log-index-happy-path.yaml
e2e-flow-03: ; bash scripts/e2e-local.sh 03-onboarding-resume.yaml
e2e-flow-04: ; bash scripts/e2e-local.sh 04-under-18-blocked.yaml
e2e-flow-05: ; bash scripts/e2e-local.sh 05-onboarding-v3-minimal.yaml
e2e-flow-06: ; bash scripts/e2e-local.sh 06-training-setup-to-reveal.yaml
e2e-flow-07: ; bash scripts/e2e-local.sh 07-strength-locked-until-setup.yaml
e2e-flow-08: ; bash scripts/e2e-local.sh 08-health-check-once.yaml
e2e-flow-12: ; bash scripts/e2e-local.sh 12-emergency-copy-by-region.yaml

lint:
	cd back && uv run ruff check app tests && uv run mypy app
	cd front && pnpm lint && pnpm typecheck

migrate: db-wait
	cd back && uv run alembic upgrade head
