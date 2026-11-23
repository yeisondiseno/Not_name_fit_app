# Backend — Not_name_fit_app

FastAPI modular monolith. Slice A API lives under `/api/v1`.

Use **Python 3.12** (`back/.python-version`). Fedora’s default 3.15 has no `librt` wheel for mypy; without `python3.15-devel`, `uv sync` fails building native extensions.

```bash
cd back
uv python install 3.12   # once per machine
uv sync --group dev
uv run uvicorn app.main:app --reload --port 8000
uv run ruff check app tests
uv run mypy --strict app
uv run pytest
```

API tests need Postgres. Set `TEST_DATABASE_URL` (falls back to `postgresql+asyncpg://fit:fit@localhost:5432/fit`). Alembic upgrades to head once per pytest session.

Health-data encryption keys (`HEALTH_DATA_KEYS`, `HEALTH_DATA_ACTIVE_KEY_ID`) are required outside `development`. See `.env.example`.
