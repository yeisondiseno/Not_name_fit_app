# Attack Surface Map

## Public routes (no JWT)

| Method | Path | Notes |
| ------ | ---- | ----- |
| GET | `/health` | Liveness probe |
| GET | `/docs`, `/redoc`, `/openapi.json` | Swagger UI always enabled |
| POST | `/api/v1/auth/register` | Rate limited (10/min per identifier) |
| POST | `/api/v1/auth/login` | Rate limited |
| POST | `/api/v1/auth/verify` | Rate limited (10/5min per identifier) + 5-attempt lockout |
| POST | `/api/v1/auth/refresh` | **No rate limit** |
| GET | `/api/v1/config/ruleset` | Public; side-effect: may insert active ruleset |
| POST | `/api/v1/internal/run-reminders` | Cron secret required outside `development`; **still returns push tokens** |

## Authenticated routes (JWT Bearer)

| Method | Path | AuthZ model |
| ------ | ---- | ----------- |
| GET/PUT | `/api/v1/profile` | `user_id` from token; **`desired_wake_time` (HH:MM string, weak validation — BSEC-013)** |
| POST | `/api/v1/sync/push` | Scoped to token user; **`saw_sunlight` untyped in dict payload — BSEC-015** |
| GET | `/api/v1/sync/pull` | Scoped to token user |
| GET | `/api/v1/recovery/scores` | Scoped to token user |
| DELETE | `/api/v1/account` | Self-delete only |
| GET/PUT | `/api/v1/notifications/preferences` | Self only; **bedtime/wake prefs + timezone (BSEC-013/014/016)** |
| GET/POST | `/api/v1/coach/messages` | Self + coach rate limit |

## Background / jobs

| Component | Privilege | Trigger |
| --------- | --------- | ------- |
| `process_due_notifications` | Reads all due `scheduled_notifications`, all push tokens | HTTP POST `/internal/run-reminders` |
| `schedule_checkin_reminder` | Inserts per-user rows | User updates notification prefs |
| `schedule_bedtime_reminder` | Inserts per-user rows (sleep module) | User enables bedtime reminder |
| `schedule_wake_reminder` | Inserts per-user rows (sleep module) | User enables wake reminder |
| `maybe_schedule_band_alert_after_score` | Inserts band alert jobs (deduped) | Recovery recompute after sync |
| `ensure_active_ruleset` | Inserts ruleset row | App startup + public GET ruleset |
| `publish_ruleset.py` | CLI, full DB write access | Operator shell |

## Database touchpoints

- Alembic migrations `0001_initial`, **`0002_sleep_module`** — additive sleep columns; no RLS policies
- All queries reviewed: SQLAlchemy ORM/insert with bound parameters (no string-concat SQL found)
- App DB user assumed same as migration user (no least-privilege split documented)

## Webhooks / third-party

- None inbound in this diff
- Expo push: delivery payloads built server-side but **not sent** by API; returned to HTTP caller

## Secrets & config

| Secret | Location | Default |
| ------ | -------- | ------- |
| `JWT_SECRET` | `.env` / `config.py` | `change-me-in-dev` |
| `DATABASE_URL` | `.env` / `config.py` | `fit:fit@localhost` |
| `CRON_SECRET` | `config.py` | Enforced outside `development`; response still leaks tokens (BSEC-001) |
| `DEV_VERIFICATION_CODE` | `config.py` | `123456` — **development only** (remediated) |
| `SENTRY_DSN` | optional env | — |
