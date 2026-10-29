# Attack surface — Slice A backend

Canonical: [`planing/security-review-backend-slice-a.md`](../../planing/security-review-backend-slice-a.md)

## New / changed routes

| Method | Path | Auth | Notes |
| ------ | ---- | ---- | ----- |
| POST | `/api/v1/auth/start` | public | Uniform `code_sent`; `dev_code` in development only |
| POST | `/api/v1/auth/verify` | public | Tokens + `account_state`; no consent write |
| POST | `/api/v1/auth/register`, `/login` | public | Deprecated aliases of start |
| GET | `/api/v1/onboarding` | JWT | Blocked allowed; screening **status** only |
| POST | `/api/v1/onboarding/consent` | JWT | Age gate; not blocked |
| PATCH | `/api/v1/onboarding` | JWT | Per-screen values; age gate |
| POST | `/api/v1/onboarding/complete` | JWT | |
| POST | `/api/v1/health-screenings` | JWT | Answers in; `{status}` out |
| GET | `/api/v1/health-screenings/current` | JWT | Flagged ids, not answers |
| POST | `/api/v1/health-screenings/current/clearance` | JWT | |
| GET/PUT | `/api/v1/recurring-activities` | JWT | |
| PATCH/DELETE | `/api/v1/recurring-activities/{id}` | JWT | Foreign id → 404 |
| GET/PATCH | `/api/v1/profile` | JWT | PUT v1 alias |
| GET | `/api/v1/account/export` | JWT | Blocked allowed; decrypted answers |
| DELETE | `/api/v1/account` | JWT | Blocked allowed; hard delete |
| GET | `/api/v1/config/flags` | public | |

## Pre-existing (still live)

`/auth/refresh`, `/config/ruleset` (public + DB write), `/sync/*`, `/recovery/scores`, `/notifications/*`, `/coach/*`, `/internal/run-reminders`, `/health`, `/docs`, `/redoc`.

## Jobs / crypto

- Cron: `POST /internal/run-reminders` also runs `purge_expired` (superseded screenings 365 d, blocked accounts 30 d).
- Health encryption: `back/app/shared/crypto.py` AES-256-GCM envelope, AAD bound to user+row+version.
