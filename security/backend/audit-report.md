# Backend Security Audit Report

**Date:** 2026-08-11 (sleep module extension addendum)  
**Scope:** Sleep module backend delta — `0002_sleep_module` migration, profile wake time, `saw_sunlight` sync, notification prefs API, bedtime/wake scheduler  
**Method:** Static code review (OWASP API Top 10 focus: input validation, sync payload, notification abuse)  
**Gate:** **BLOCK RELEASE** — 0 Critical, 1 High open (BSEC-001 residual); sleep delta adds 4 Medium findings

---

## Executive summary

Sleep module schema and sync changes are **structurally sound** (parameterized SQL, JWT-scoped routes, no new IDOR surfaces). Prior Critical auth findings (BSEC-002, BSEC-003) are **remediated** in current code. **Release remains blocked** on BSEC-001 (High): internal cron still returns raw Expo push tokens in the HTTP response body.

Sleep module adds **four Medium** findings: weak time/timezone validation (500 on bad input), untyped `saw_sunlight` in sync, and notification queue flooding via repeated pref updates without deduplication.

## Regression status (prior findings)

| ID | Prior severity | Status | Notes |
| --- | --- | --- | --- |
| BSEC-001 | High | **Open (partial fix)** | `X-Cron-Secret` enforced outside `development`; response still includes `deliveries[].to` expo tokens |
| BSEC-002 | Critical | **Remediated** | `dev_code` gated to `environment == "development"` |
| BSEC-003 | Critical | **Remediated** | `dev_verification_code` accepted only in `development` |
| BSEC-004 | High | **Remediated** | `check_verify_rate` + max 5 attempts per code record |

---

## Findings

### BSEC-001 — Internal cron returns push tokens in HTTP body (High)

**OWASP API:** API5:2023 Broken Function Level Authorization  
**ASVS:** V4.1.3, V13.1.1  
**Location:** `back/app/api/router.py:402-413`, `back/app/modules/notifications/scheduler.py:156-212`

**Evidence:** `POST /api/v1/internal/run-reminders` now requires `X-Cron-Secret` outside `development` (partial fix). Response still returns `{ "deliveries": [{ "to": "<expo_push_token>", ... }] }` built in `process_due_notifications`.

**Impact:** Any holder of `CRON_SECRET` (or any caller in `development`) receives **all due users' Expo push tokens and UUIDs** in one response. Secret leak, log capture, or SSRF on cron caller → mass device targeting.

**PoC:**
```bash
curl -s -X POST http://localhost:8000/api/v1/internal/run-reminders \
  -H "X-Cron-Secret: $CRON_SECRET"
# 200 + deliveries[] with expo tokens for every due job
```

**Fix (Agent 14):** POST push to Expo server-side inside `process_due_notifications`; HTTP response returns counts only (`processed`, `delivery_count`). Use `hmac.compare_digest` for secret.  
**Retest:** Response body contains no `to` token fields; wrong/missing secret → 401.

---

### BSEC-002 — OTP codes returned in register/login API response (Critical) — REMEDIATED

**Status:** Fixed in current `router.py` — `dev_code` only when `environment == "development"`.

### BSEC-002 (original) — OTP codes returned in register/login API response (Critical)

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

### BSEC-003 — Static backdoor OTP accepted in all environments (Critical) — REMEDIATED

**Status:** Fixed in `auth/service.py` — dev code branch gated to `environment == "development"`.

### BSEC-003 (original) — Static backdoor OTP accepted in all environments (Critical)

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

### BSEC-004 — No rate limit on OTP verify endpoint (High) — REMEDIATED

**Status:** Fixed — `check_verify_rate` on `/auth/verify` plus `record.attempts >= 5` lockout in `auth/service.py`.

### BSEC-004 (original) — No rate limit on OTP verify endpoint (High)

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

---

## Sleep module findings (2026-08-11)

### BSEC-013 — Unvalidated time strings on profile and notification prefs (Medium)

**OWASP API:** API8:2023 Security Misconfiguration  
**ASVS:** V5.1.1  
**Location:** `back/app/api/router.py:131-133`, `248-272`, `359-399`

**Evidence:** `_parse_time` uses naive `value.split(":")` + `strptime` with no try/except or Pydantic constraint. Invalid values (`"25:00"`, `"abc"`, `""`, `"12:30:45"`) raise `ValueError` → unhandled 500.

**Impact:** Input fuzzing yields 500 errors; in `development` FastAPI may expose stack traces. Affects `desired_wake_time`, `checkin_reminder_time`, `bedtime_reminder_time`, `wake_reminder_time`.

**PoC:**
```bash
curl -s -X PUT http://localhost:8000/api/v1/profile \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"desired_wake_time":"99:99"}'
# 500 Internal Server Error (expected: 422)
```

**Fix (Agent 14):** Pydantic `field_validator` with regex `^([01]\d|2[0-3]):[0-5]\d$`; centralize parsing; map parse errors to 422.  
**Retest:** Malformed time → 422 with structured error; valid `"07:30"` → 200.

---

### BSEC-014 — Unvalidated IANA timezone in notification preferences (Medium)

**OWASP API:** API8:2023 Security Misconfiguration  
**ASVS:** V5.1.1  
**Location:** `back/app/api/router.py:384-385`, `back/app/modules/notifications/scheduler.py:22-33`

**Evidence:** `timezone` accepted as arbitrary string and passed to `ZoneInfo(timezone)` when scheduling. Invalid values (`"Not/A_Timezone"`, `"../../etc"`) raise `ZoneInfoNotFoundError` during pref update scheduling path.

**Impact:** 500 on pref update when reminders enabled; invalid timezone persisted if scheduling skipped; reminder logic fails for affected user.

**PoC:**
```bash
curl -s -X PUT http://localhost:8000/api/v1/notifications/preferences \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"timezone":"Invalid/Zone","bedtime_reminder_enabled":true,"bedtime_reminder_time":"22:00"}'
# 500 when schedule_bedtime_reminder calls ZoneInfo
```

**Fix (Agent 14):** Validate against `zoneinfo.available_timezones()` (or allowlist); reject unknown zones with 422 before DB write.  
**Retest:** Invalid timezone → 422; `"America/Bogota"` → 200.

---

### BSEC-015 — Untyped `saw_sunlight` in sync push payload (Medium)

**OWASP API:** API8:2023 Security Misconfiguration  
**ASVS:** V5.1.2, V13.2.1  
**Location:** `back/app/api/router.py:76-80`, `back/app/modules/logs/sync_service.py:27-54`

**Evidence:** `SyncPushRequest.sleep_logs` is `list[dict[str, Any]]`. `upsert_sleep` passes `record.get("saw_sunlight")` directly to SQLAlchemy Boolean column with no `bool | None` coercion or rejection.

**Impact:** Non-boolean values (`"yes"`, `1`, `{}`, large strings) cause DB/driver errors → 500 on sync; potential inconsistent storage if driver coerces unexpectedly. No SQLi (parameterized insert).

**PoC:**
```bash
curl -s -X POST http://localhost:8000/api/v1/sync/push \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"sleep_logs":[{"client_id":"550e8400-e29b-41d4-a716-446655440000","date":"2026-08-10","hours":7.5,"quality":4,"saw_sunlight":"not-a-bool","updated_at":"2026-08-10T08:00:00Z"}]}'
# 500 (expected: 422)
```

**Fix (Agent 14):** Replace loose dict with typed `SleepLogPushItem` Pydantic model: `saw_sunlight: bool | None = None`; validate before upsert.  
**Retest:** Invalid type → 422; `true`/`false`/`null` → 200.

---

### BSEC-016 — Notification queue flooding on repeated pref updates (Medium)

**OWASP API:** API4:2023 Unrestricted Resource Consumption  
**ASVS:** V11.1.4  
**Location:** `back/app/api/router.py:391-396`, `back/app/modules/notifications/scheduler.py:36-103`

**Evidence:** Each `PUT /notifications/preferences` inserts new `ScheduledNotification` rows for enabled reminder kinds **without** canceling or deduplicating existing pending rows of the same `kind`. Contrast: `schedule_band_alert_if_needed` checks for existing unsent jobs (lines 135-144).

**Impact:** Authenticated user can rapidly PUT prefs to accumulate thousands of pending jobs. When cron runs (`process_due_notifications`), all due rows are processed globally — duplicate pushes to the attacker, inflated DB/cron work, delayed processing for other users.

**PoC:**
```bash
for i in $(seq 1 500); do
  curl -s -X PUT http://localhost:8000/api/v1/notifications/preferences \
    -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
    -d '{"bedtime_reminder_enabled":true,"bedtime_reminder_time":"22:00"}' >/dev/null
done
# 500+ pending bedtime_reminder rows for one user
```

**Fix (Agent 14):** Before `schedule_*`, delete or upsert pending rows per `(user_id, kind)` where `sent_at IS NULL`; add rate limit on pref updates (e.g. 10/min per user).  
**Retest:** Repeated PUTs maintain ≤1 pending row per kind; cron `processed` count stable.

---

### BSEC-017 — Migration `0002_sleep_module` (Informational — Pass)

**Location:** `back/alembic/versions/0002_sleep_module.py`

**Evidence:** Additive nullable/boolean columns with safe server defaults; reversible downgrade. No secrets, no dynamic SQL.

**Impact:** None identified.

---

## SQL injection assessment

**Pass (static).** All reviewed queries use SQLAlchemy Core/ORM with bound parameters. Alembic migrations use static DDL. No f-string SQL or user input concatenation found.

## IDOR assessment (authenticated routes)

**Pass (static).** Profile, sync, recovery, notifications, coach, and account delete all derive `user_id` from JWT via `current_user_id`. No object ID in URL for cross-user access in reviewed routes.

## Secrets in repository

**Pass.** `.env` is gitignored. `.env.example` contains placeholders only. No live secrets found in committed backend code.
