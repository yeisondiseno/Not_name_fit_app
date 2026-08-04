# Backend Security Audit Report

**Date:** 2026-08-04  
**Scope:** Uncommitted / Slice 2 backend delivery (Alembic, notifications scheduler, router wiring, logging, config)  
**Method:** Static code review + attack-surface mapping  
**Gate:** **BLOCK RELEASE** — 2 Critical, 2 High findings open

---

## Executive summary

The notification scheduler and Alembic migration are structurally sound (parameterized SQL, user-scoped authenticated routes). **Release is blocked** due to authentication failures on the OTP flow and an unprotected internal endpoint that exfiltrates push tokens for all users.

---

## Findings

### BSEC-001 — Unauthenticated internal cron endpoint (High)

**OWASP API:** API5:2023 Broken Function Level Authorization  
**ASVS:** V4.1.3, V13.1.1  
**Location:** `back/app/api/router.py:347-350`

**Evidence:** `POST /api/v1/internal/run-reminders` has no `Depends(current_user_id)`, no `cron_secret` header check, and no IP allowlist. `cron_secret` exists in `config.py` but is never referenced.

**Impact:** Any anonymous caller can:
1. Process all due notifications and mark them sent (notification DoS / missed reminders for users)
2. Receive `{ "deliveries": [{ "to": "<expo_push_token>", "data": { "user_id": "..." } }] }` — **mass harvest of push tokens and user UUIDs**

**PoC:**
```bash
curl -s -X POST http://localhost:8000/api/v1/internal/run-reminders \
  -H "Content-Type: application/json"
# 200 + deliveries array with expo tokens for all users with due jobs
```

**Fix (Agent 14):** Require `X-Cron-Secret: <CRON_SECRET>` (constant-time compare); return 404 when secret unset in production; do not return raw push tokens to HTTP caller — send to Expo server-side.  
**Retest:** Unauthenticated request → 401/403; wrong secret → 403.

---

### BSEC-002 — OTP codes returned in register/login API response (Critical)

**OWASP API:** API2:2023 Broken Authentication  
**ASVS:** V2.8.1, V2.2.1  
**Location:** `back/app/api/router.py:120,163`

**Evidence:** Both endpoints always return `"dev_code": code` regardless of `settings.environment`. In production, `AuthService` generates a random 6-digit code but the handler exposes it in the JSON body.

**Impact:** Complete bypass of the intended out-of-band OTP channel (email/SMS). Any network observer or MITM on the registration/login request obtains a valid one-time code without accessing the user's inbox.

**PoC:**
```bash
curl -s -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"identifier":"victim@example.com"}'
# Response includes "dev_code":"482917" (example)
```

**Fix (Agent 14):** Return `dev_code` only when `environment == "development"`. Production responses: `{ "user_id": "...", "status": "code_sent" }`.  
**Retest:** Production mode → no code in body.

---

### BSEC-003 — Static backdoor OTP accepted in all environments (Critical)

**OWASP Top 10:** A07:2021 Identification and Authentication Failures  
**OWASP API:** API2:2023 Broken Authentication  
**ASVS:** V2.2.1, V2.7.1  
**Location:** `back/app/modules/auth/service.py:126`

**Evidence:**
```python
valid_code = code == self.settings.dev_verification_code or hash_value(code) == record.code_hash
```
The `dev_verification_code` default (`123456`) is honored in **production** verify flow.

**Impact:** Account takeover for any user who has triggered register/login (active verification record exists). Attacker needs only the victim identifier + default or configured dev code.

**PoC:**
1. POST `/auth/login` with victim email (creates verification record)
2. POST `/auth/verify` with `"code": "123456"` → valid JWT tokens

**Fix (Agent 14):** Gate dev code: `if settings.environment == "development" and code == settings.dev_verification_code`. Fail closed in production.  
**Retest:** Production + code `123456` → 400 invalid code.

---

### BSEC-004 — No rate limit on OTP verify endpoint (High)

**OWASP API:** API4:2023 Unrestricted Resource Consumption / API6:2023 Unrestricted Access to Sensitive Business Flows  
**ASVS:** V2.2.1  
**Location:** `back/app/api/router.py:122-148`, `back/app/modules/auth/service.py:126-130`

**Evidence:** `/auth/verify` has no `check_auth_rate`. `VerificationCode.attempts` increments on failure but there is no max-attempt lockout or exponential backoff.

**Impact:** Online brute force of 6-digit codes (~10⁶ space). Combined with BSEC-003, trivial; even after BSEC-003 fix, 10⁶ attempts at ~100 rps is feasible without per-code lockout.

**Fix (Agent 14):** Rate limit by identifier + IP; lock record after 5 failed attempts; invalidate code.  
**Retest:** 6th failed verify → 429 or locked code.

---

### BSEC-005 — CORS wildcard with credentials enabled (Medium)

**OWASP Top 10:** A05:2021 Security Misconfiguration  
**ASVS:** V14.4.1  
**Location:** `back/app/config.py:16`, `back/app/main.py:56-62`

**Evidence:** Default `cors_origins: ["*"]` with `allow_credentials=True`.

**Impact:** Misconfiguration risk in production; browsers may reject or behave inconsistently; if origins later set loosely, credentialed cross-origin abuse possible.

**Fix:** Production config: explicit origin list; never `*` with credentials.  
**Retest:** Preflight from untrusted origin → blocked.

---

### BSEC-006 — Default JWT secret and DB credentials in code defaults (Medium)

**OWASP Top 10:** A02:2021 Cryptographic Failures / A05 Misconfiguration  
**ASVS:** V6.2.1, V14.3.1  
**Location:** `back/app/config.py:9-10`

**Evidence:** `jwt_secret: str = "change-me-in-dev"`, default database URL with `fit:fit`.

**Impact:** If deployed without env override, token forgery and DB compromise.

**Fix:** Require non-default secrets when `environment != "development"` (fail startup). Document in `.env.example`.  
**Retest:** Prod boot without `JWT_SECRET` → startup error.

---

### BSEC-007 — In-memory rate limiters not multi-instance safe (Medium)

**OWASP API:** API4:2023 Unrestricted Resource Consumption  
**Location:** `back/app/modules/coach/rate_limit.py`

**Evidence:** `RateLimiter` uses process-local `defaultdict(deque)`. Resets on restart; ineffective with multiple Uvicorn workers.

**Impact:** Auth/coach rate limits bypassed under horizontal scaling or worker pool.

**Fix:** Redis or Postgres-backed sliding window for production.  
**Retest:** Two workers → shared limit enforced.

---

### BSEC-008 — No Postgres row-level security (Medium)

**OWASP Top 10:** A01:2021 Broken Access Control  
**ASVS:** V4.1.1  
**Location:** `back/alembic/versions/0001_initial.py`

**Evidence:** Migration creates tables with FK cascades but no RLS policies. Authorization relies entirely on application `user_id` filters.

**Impact:** Single ORM query bug or SQL injection (future) could expose all tenant data. Defense in depth missing.

**Fix (Agent 13):** Enable RLS on user-scoped tables; app role limited to `current_setting('app.user_id')`.  
**Retest:** Direct DB query as app role without session var → 0 rows.

---

### BSEC-009 — Swagger UI publicly exposed (Low)

**OWASP API:** API9:2023 Improper Inventory Management  
**Location:** `back/app/main.py:52-53`

**Evidence:** `/docs` and `/redoc` enabled unconditionally.

**Impact:** Full API surface documented for attackers; aids reconnaissance.

**Fix:** Disable or protect with auth in production (`docs_url=None` or env gate).  
**Retest:** Production `/docs` → 404.

---

### BSEC-010 — Missing unique constraint on `users.identifier` (Low)

**Location:** `back/alembic/versions/0001_initial.py:63-72`

**Evidence:** No unique index on `(identifier)` where `deleted_at IS NULL`.

**Impact:** Duplicate pending accounts, auth confusion, enumeration noise.

**Fix (Agent 13):** Partial unique index on active identifiers.  
**Retest:** Second register with same email → conflict.

---

### BSEC-011 — Security smoke script omits internal endpoint check (Low)

**Location:** `scripts/security-smoke.sh`

**Evidence:** Tests health, public ruleset, auth rate limit only. Does not assert `/internal/run-reminders` requires auth.

**Fix:** Add test expecting 401/403 without cron secret.  
**Retest:** CI fails if internal route opens.

---

### BSEC-012 — Sentry tracing may capture health PII (Low)

**Location:** `back/app/main.py:27-31`

**Evidence:** `traces_sample_rate=0.2` with no `before_send` PII scrubbing configured.

**Impact:** Request paths/headers may reach third party.

**Fix:** Configure Sentry scrubbing; lower sample rate in prod.  
**Retest:** Verify no Authorization header in Sentry events.

---

## SQL injection assessment

**Pass (static).** All reviewed queries use SQLAlchemy Core/ORM with bound parameters. Alembic migration uses static DDL. No f-string SQL or user input concatenation found.

## IDOR assessment (authenticated routes)

**Pass (static).** Profile, sync, recovery, notifications, coach, and account delete all derive `user_id` from JWT via `current_user_id`. No object ID in URL for cross-user access in reviewed routes.

## Secrets in repository

**Pass.** `.env` is gitignored. `.env.example` contains placeholders only. No live secrets found in committed backend code.
