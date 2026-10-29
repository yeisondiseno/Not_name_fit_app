# Remediation Backlog — Slice A (Agent 17)

Canonical detail: [`planing/security-review-backend-slice-a.md`](../../planing/security-review-backend-slice-a.md)

| ID | Severity | Owner | Task | Effort |
| --- | --- | --- | --- | --- |
| BSEC-A-001 | High | Agent 14 | **Closed 2026-10-29** — Sentry scrubber + no locals | — |
| BSEC-A-002 | High | Agent 14 | **Closed 2026-10-29** — HMAC-pepper OTPs | — |
| BSEC-A-003 | Medium | Agent 14 | Shared (Redis/Postgres) rate limiter before multi-instance | M |
| BSEC-A-004 | Medium | Agent 13 | Partial unique index `users.identifier WHERE deleted_at IS NULL` | S |
| BSEC-A-005 | Medium | Agent 14 | Fail closed if `ENVIRONMENT` unset (do not default to development) | S |
| BSEC-A-006 | Medium | Agent 13 | RLS on user-scoped tables | L |
| BSEC-A-007 | Medium | Agent 14 | `docs_url=None` outside development | S |
| BSEC-A-008 | Medium | Agent 14 | Step-up auth before `GET /account/export` | M |
| BSEC-A-009 | Medium | Agent 14 | Rate-limit normalized identifier + IP | S |
| BSEC-A-010 | Medium | Ops | `pip-audit` / OSV in `.github/workflows/backend.yml` | S |
| BSEC-A-011 | Low | Agent 14 | Constant-time cron secret compare | S |
| BSEC-A-012 | Low | Agent 14 | `Cache-Control: no-store` on `/recurring-activities` | S |
| BSEC-A-013 | Low | Agent 14 | Pin JWT algorithm to HS256 | S |
| BSEC-A-014 | Low | Agent 14 | **Closed** with A-002 (`compare_digest`) | — |
| BSEC-A-015 | Low | Agent 14 | `onboarding_incomplete` on `PUT /profile` | S |
| BSEC-A-016 | Low | Agent 14 | Field-names-only 422 on all `/api/v1/*` | S |
| BSEC-A-017 | Info | Agent 14 | Coach query must not load `answers_ciphertext` | S |

## Closed (prior audit + this retest)

| ID | Notes |
| --- | --- |
| BSEC-001 | Cron requires secret outside development; HTTP body is counts only |
| BSEC-002 | `dev_code` only when `environment == development` |
| BSEC-003 | Static `123456` only in development |
| BSEC-004 | Verify limiter + 5-attempt lockout |
| BSEC-005 | CORS default `[]`; `*` rejected outside development |
| BSEC-006 | JWT default and health-dev-key rejected outside development |
| BSEC-A-001 | Sentry scrubber (retest 2026-10-29) |
| BSEC-A-002 | HMAC OTP (retest 2026-10-29) |
| BSEC-A-014 | `compare_digest` with A-002 |

## Priority (non-blocking)

1. A-005, A-007 — misconfiguration
2. A-004, A-003, A-009, A-008 — identity and export
3. A-006, A-010 — depth and supply chain

## Release gate

| Condition | Status |
| --------- | ------ |
| Critical findings = 0 | **Met** |
| High findings = 0 | **Met** (A-001, A-002 closed 2026-10-29) |
| Security smoke in CI | Partial (pytest coverage; no DAST) |
| Frontend security (Agent 16) | Not in this engagement |

**Decision: SHIP-WITH-MEDIUM.** Eight Medium items remain and do not block per policy.
