.PHONY: help up down dev-back dev-front test test-parity lint install

help:
	@echo "Targets:"
	@echo "  make install      - install back + front deps"
	@echo "  make up           - start Postgres (Docker)"
	@echo "  make down         - stop Docker services"
	@echo "  make dev-back     - run FastAPI with reload"
	@echo "  make dev-front    - start Expo"
	@echo "  make test         - run backend + frontend tests"
	@echo "  make test-parity  - run ruleset parity on both sides"
	@echo "  make lint         - ruff + eslint + typechecks"

install:
	cd back && uv sync --group dev
	cd front && pnpm install

up:
	docker compose up -d db

down:
	docker compose down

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

lint:
	cd back && uv run ruff check app tests && uv run mypy app
	cd front && pnpm lint && pnpm typecheck
