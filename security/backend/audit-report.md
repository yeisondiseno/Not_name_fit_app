# Backend Security Audit Report — Slice A

**Canonical write-up:** [`planing/security-review-backend-slice-a.md`](../../planing/security-review-backend-slice-a.md)

**Date:** 2026-10-29 (retest of A-001 / A-002)
**Scope:** Uncommitted Slice A backend (Agent 14)
**Method:** Static review + unit retest of High patches
**Gate:** **SHIP-WITH-MEDIUM** — 0 Critical, **0 High** open, 8 Medium remain

## Counts

| Critical | High | Medium | Low | Info |
| -------- | ---- | ------ | --- | ---- |
| 0 | 0 | 8 | 5 | 5 |

## High retest (closed)

### BSEC-A-001 — Sentry locals — **Closed**

`back/app/shared/sentry.py` + `main.py`: `send_default_pii=False`, `include_local_variables=False`, `max_request_body_size="never"`, `before_send` / `before_send_transaction`. `pytest tests/shared/test_sentry_scrubber.py` — 3 passed.

### BSEC-A-002 — Unsalted SHA-256 OTPs — **Closed**

HMAC-SHA256 with `OTP_PEPPER` or `JWT_SECRET`; `hmac.compare_digest`. Refresh tokens remain SHA-256 of high-entropy secrets. `pytest tests/auth/test_otp_hash.py` — 4 passed; raw SHA-256 of the 6-digit space does not match stored hashes. **A-014** closed with this patch.

## Accepted residuals

- **T6** plaintext `status` / clearance kind — accept (gating column).
- **T7** flagged question ids on `GET /health-screenings/current` — accept (owner-only, no answers, no-store).
