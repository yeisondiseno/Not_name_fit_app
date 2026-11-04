# Threat Model — Backend (Slice B addendum)

Canonical: [`planing/security-review-backend-slice-b.md`](../../planing/security-review-backend-slice-b.md)

## Engagement

| Field | Value |
| ----- | ----- |
| **Target** | `back/` FastAPI — Slice B delta on plans/sync/export |
| **Stack** | Python 3.12, FastAPI, SQLAlchemy 2 async, PostgreSQL, Alembic |
| **Data classes** | Plans/sessions/exercise logs; `inputs_snapshot` (must be status-only); special-category health still in `health_screenings` |
| **Auth** | JWT `sub` (unchanged) |
| **Conformance** | OWASP ASVS L2 + API Top 10 (2023) + Top 10 2021 |
| **Assumptions** | Static review; no staging DAST |

## Trust boundaries

```
[Mobile client] --TLS--> [FastAPI API] --TLS--> [PostgreSQL]
                              |
                              +--> [Sentry] (A-001 scrubber; /sync traces still sampled)
                              +--> [LLM] (status only; plan not grounded)
                              +--> [Cron]
                              +--> [Secret manager] (no new Slice B secrets)
```

## Slice B threat actors (added)

| Actor | Goal |
| ----- | ---- |
| ActiveLimited user / modified client | Persist a strength plan via `/sync/push` despite no plan row at complete (B-001) |
| Cleared user who re-screens Yes | Keep serving the old active plan (B-002) |
| Stolen bearer | Mass-assign PAR-Q answers into plaintext `inputs_snapshot` (B-003); inflate JSONB (B-005) |
| Peer tenant | Overwrite another user's plan by `client_id` — **mitigated** by unique `(user_id, client_id)` |

## Assets at risk (added)

- Active strength mesocycle for a health-flagged user (safety gate)
- `inputs_snapshot` JSONB (must not contain PAR-Q answers)
- Plan session `exercises` JSONB
- Workout outcome/source used by recovery load
