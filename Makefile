.PHONY: help dev up down dev-back dev-front test test-parity lint install migrate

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
	@echo "Esperando Postgres..."
	@for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do \
		if command -v pg_isready >/dev/null 2>&1 && pg_isready -h localhost -p 5432 -U fit -d fit >/dev/null 2>&1; then \
			echo "Postgres listo."; \
			exit 0; \
		fi; \
		if $(COMPOSE) ps db 2>/dev/null | grep -qi healthy; then \
			echo "Postgres listo."; \
			exit 0; \
		fi; \
		sleep 1; \
	done; \
	echo "Postgres aún no responde; revisa: $(COMPOSE) logs db"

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

lint:
	cd back && uv run ruff check app tests && uv run mypy app
	cd front && pnpm lint && pnpm typecheck

migrate:
	cd back && uv run alembic upgrade head
