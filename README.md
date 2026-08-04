# Not_name_fit_app

Recovery and accumulated-fatigue coach for LatAm (Android closed beta).

Spanish-first product: daily recovery index (0–100) from sleep, training load, check-in, and lightweight nutrition adherence — offline-first, with an optional AI coach.

> Placeholder name until brand is finalized.

## Monorepo layout

```
front/      Expo (React Native) — TypeScript client
back/       FastAPI — hexagonal Python backend
rulesets/   Shared recovery-index JSON + parity fixtures
planing/    Product / architecture docs
```

## Prerequisites

- Node.js 22+ and [pnpm](https://pnpm.io/) 9+
- Python 3.12+ and [uv](https://github.com/astral-sh/uv)
- Docker o Podman (opcional, para Postgres local)
  - Fedora: `sudo dnf install podman-compose` y luego `make up`
  - Docker: `docker compose` o plugin `docker-compose`

## Quick start

```bash
# Backend
make dev-back

# Frontend (separate terminal)
make dev-front

# Or with Docker Postgres for later sync work
make up
```

### Backend only

```bash
cd back
uv sync
uv run uvicorn app.main:app --reload --port 8000
```

### Frontend only

```bash
cd front
pnpm install
pnpm start
```

## Tests

```bash
make test          # backend + frontend unit/parity
make test-parity   # ruleset parity (Python + TS)
make e2e           # Maestro E2E (Android emulator + Expo running)
```

### E2E (Maestro)

1. Install [Maestro CLI](https://maestro.mobile.dev/getting-started/installing-maestro)
2. Start Android emulator and run `cd front && pnpm start` (open app in Expo Go)
3. From repo root: `make e2e` or `bash scripts/run-e2e.sh`

For a dev build use `MAESTRO_APP_ID=com.notnamefit.app make e2e`.

## Documentation

| Doc | Role |
| --- | ---- |
| [`planing/PRD.md`](planing/PRD.md) | Product requirements |
| [`planing/TRD.md`](planing/TRD.md) | Technical decisions |
| [`planing/implementation-plan.md`](planing/implementation-plan.md) | Build sequence |
| [`planing/back-schema.md`](planing/back-schema.md) | Backend schema & modules |
| [`planing/app-flow.md`](planing/app-flow.md) | Navigation & flows |
| [`planing/ui-ux-brief.md`](planing/ui-ux-brief.md) | UI/UX constraints |

## License

Private — all rights reserved.
