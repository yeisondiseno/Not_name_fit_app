# Threat Model — Backend (Slice 2 delivery)

## Engagement

| Field | Value |
| ----- | ----- |
| **Target** | `back/` FastAPI API (`/api/v1/*`, `/health`, `/docs`) |
| **Stack** | Python 3.12, FastAPI, SQLAlchemy 2 async, PostgreSQL, Alembic |
| **Data classes** | PII (email/phone identifiers), health/fitness logs, push tokens, JWT refresh tokens |
| **Auth** | Passwordless OTP (6-digit code) → JWT access + refresh (HS256) |
| **Conformance** | OWASP ASVS L2 + API Top 10 (2023) + Top 10 2021 |
| **Assumptions** | Static review only; no staging DAST executed in this audit |

## Trust boundaries

```
[Mobile client] --HTTPS--> [FastAPI API] --TLS--> [PostgreSQL]
                              |
                              +--> [Expo Push] (payloads returned to caller of internal job)
                              +--> [Sentry] (optional, traces_sample_rate=0.2)
                              +--> [Cron caller] (intended: /internal/run-reminders)
```

## Threat actors

| Actor | Goal |
| ----- | ---- |
| Anonymous internet user | Auth bypass, enumerate users, harvest push tokens |
| Authenticated user | Horizontal IDOR on another user's data |
| Insider / misconfigured cron | Trigger mass notification processing |
| Dependency attacker | Exploit known CVE in server packages |

## Assets at risk

- User identifiers (email/phone)
- Health logs (sleep, workouts, check-ins, nutrition)
- Recovery scores and coach messages
- Expo push tokens (device targeting)
- JWT secrets and refresh token hashes
- Ruleset configuration (business logic)

## Key design decisions reviewed

- App-layer authorization via `current_user_id` JWT dependency (no Postgres RLS)
- In-process memory rate limiters (not shared across workers)
- Internal cron endpoint exposed on same router as public API
- OTP codes hashed at rest; delivery channel not implemented (dev_code returned in API)
