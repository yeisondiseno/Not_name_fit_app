# Dependency report — Slice A backend

Canonical: [`planing/security-review-backend-slice-a.md`](../../planing/security-review-backend-slice-a.md)

## Manifest

- `back/pyproject.toml` lower bounds: FastAPI ≥0.115, cryptography ≥50.0.2, PyJWT ≥2.10, SQLAlchemy ≥2.0.36, pydantic-settings ≥2.6, structlog, Alembic, asyncpg, uvicorn.
- Lockfile: `back/uv.lock`.
- `sentry_sdk` is optional (imported if `SENTRY_DSN` is set); not a declared dependency.

## Scan

**Not run.** `.github/workflows/backend.yml` has ruff, mypy, pytest only. No `pip-audit` / OSV / `uv pip audit`.

Finding **BSEC-A-010 (Medium):** add an audit step that fails on High/Critical advisories.

## Notes

- `cryptography` AESGCM is the correct primitive for TRD §8.
- Pin algorithms in PyJWT usage (related Low: BSEC-A-013).
