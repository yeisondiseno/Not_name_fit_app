# Backend — Not_name_fit_app

FastAPI modular monolith. Slice A API lives under `/api/v1`.

```bash
uv sync --group dev
uv run uvicorn app.main:app --reload --port 8000
uv run ruff check app tests
uv run mypy --strict app
uv run pytest
```

API tests need Postgres. Set `TEST_DATABASE_URL` (falls back to `postgresql+asyncpg://fit:fit@localhost:5432/fit`). Alembic upgrades to head once per pytest session.

Health-data encryption keys (`HEALTH_DATA_KEYS`, `HEALTH_DATA_ACTIVE_KEY_ID`) are required outside `development`. See `.env.example`.
