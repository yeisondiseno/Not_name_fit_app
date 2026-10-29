# Threat Model — Backend (Slice A)

## Engagement

| Field | Value |
| ----- | ----- |
| **Target** | `back/` FastAPI (`/api/v1/*`, `/health`, `/docs`) |
| **Stack** | Python 3.12, FastAPI, SQLAlchemy 2 async, PostgreSQL, Alembic, AES-256-GCM |
| **Data classes** | Special-category health (PAR-Q answers, flagged ids, obstetric flag, clearance wording); health-derived status; PII (identifier, birth year, sex, weight, height, schedule); OTP hashes; JWT/refresh; `analytics_id` |
| **Auth** | 6-digit OTP → JWT access (HS256, 30 min) + opaque refresh (30 d) |
| **Conformance** | OWASP ASVS L2 + API Top 10 (2023) + Top 10 2021 |
| **Assumptions** | Static review only; no staging DAST |

## Trust boundaries

```
[Mobile client] --TLS--> [FastAPI API] --TLS--> [PostgreSQL]
                              |
                              +--> [Sentry] (optional DSN; scrubber + no locals; traces dropped on health paths)
                              +--> [LLM] (coach grounding: screening status only)
                              +--> [Cron] (X-Cron-Secret outside development)
                              +--> [Secret manager] (JWT_SECRET, HEALTH_DATA_KEYS)
```

## Threat actors

| Actor | Goal |
| ----- | ---- |
| Anonymous internet user | OTP brute force, user enumeration, cron abuse |
| Authenticated user | Horizontal IDOR (recurring activities, screening, export) |
| Stolen bearer / device | Full account export of decrypted health data |
| DB-only attacker (backup, replica, SQLi later) | Crack OTP hashes → export oracle; read plaintext status/PII |
| Operator misconfig | Deploy with `ENVIRONMENT` unset → development shortcuts |
| Telemetry processor | Receive PAR-Q answers via exception locals |

## Assets at risk

- PAR-Q answers (ciphertext at rest; plaintext in process, export, and currently Sentry locals)
- Screening status / clearance kind (plaintext by design, T6 accepted)
- Identifiers, birth year, weight, height, schedule
- OTP hashes, refresh token hashes, JWT secret, health-data keys
- Expo push tokens (no longer returned on the cron HTTP body)

Full findings: [`planing/security-review-backend-slice-a.md`](../../planing/security-review-backend-slice-a.md)
