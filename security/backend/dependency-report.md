# Dependency Report

## Scope

Backend manifest: `back/pyproject.toml` + `back/uv.lock`

## Scan status

| Tool | Result |
| ---- | ------ |
| `uv pip audit` | Not available in environment |
| `pip audit` | Not available |
| Manual review | Key deps at recent versions |

## Direct dependencies

| Package | Declared | Notes |
| ------- | -------- | ----- |
| fastapi | >=0.115.0 | Resolved 0.140.x in venv |
| sqlalchemy | >=2.0.36 | 2.0.x — good async support |
| pyjwt | >=2.10.0 | Algorithm whitelist used in decode |
| asyncpg | >=0.30.0 | Binary protocol driver |
| alembic | >=1.14.0 | Migration tooling |
| structlog | >=24.4.0 | Logging |
| pydantic-settings | >=2.6.0 | Config |
| uvicorn | >=0.32.0 | ASGI server |

## Findings

| ID | Severity | Finding |
| --- | --- | --- |
| BSEC-DEP-001 | **Medium** | No automated CVE gate in CI for Python lockfile |
| BSEC-DEP-002 | **Low** | `sentry_sdk` optional import — not pinned in pyproject (only if DSN set) |

## Recommendations

1. Add CI step: `pip-audit -r requirements.txt` or `uv pip audit` when supported
2. Pin optional runtime deps (`sentry-sdk`) if used in production
3. Enable Dependabot/Renovate for `back/pyproject.toml`

**Gate:** No unmitigated Critical/High CVE identified in manual review; **automated scan BLOCKED** (tooling missing).
