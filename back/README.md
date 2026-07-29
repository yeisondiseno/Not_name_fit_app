# Backend — Not_name_fit_app

FastAPI hexagonal modular monolith (`infrastructure → application → domain`).

```bash
uv sync
uv run uvicorn app.main:app --reload --port 8000
uv run pytest
uv run ruff check .
uv run mypy app
```
