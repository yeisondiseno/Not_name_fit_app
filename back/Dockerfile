# Build from the repo root: the API reads `rulesets/` (shared with the app) via
# paths relative to `back/`, so the image keeps the repo layout under /srv.
#   podman build -f back/Dockerfile .
FROM python:3.12-slim

COPY --from=ghcr.io/astral-sh/uv:0.12.0 /uv /usr/local/bin/uv

ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PYTHON_DOWNLOADS=never \
    PYTHONUNBUFFERED=1 \
    PATH="/srv/back/.venv/bin:$PATH"

WORKDIR /srv/back

# Dependencies first so code changes reuse this layer.
COPY back/pyproject.toml back/uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

COPY rulesets /srv/rulesets
COPY back/ ./
# Installs the project itself so `alembic` (pre-deploy job) can import `app`.
RUN uv sync --frozen --no-dev \
    && useradd --system --no-create-home api

USER api
EXPOSE 8080
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8080"]
