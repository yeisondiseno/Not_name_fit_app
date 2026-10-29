# Backend Security Review — Slice A

**Agent:** 17 (Backend Security)
**Date:** 2026-10-29
**Spec:** `planing/TRD.md` §7, §8, §14; `.claude/references/owasp-backend-security.md`
**Method:** Static review of uncommitted Slice A backend (no staging DAST)
**Conformance:** OWASP ASVS 4.0 Level 2 · API Security Top 10 (2023) · Top 10 2021

---

## Gate

| | |
| --- | --- |
| **Decision** | **SHIP-WITH-MEDIUM** |
| **Retest** | 2026-10-29 — Agent 17 retested **BSEC-A-001** and **BSEC-A-002** only |
| **Critical open** | 0 |
| **High open** | **0** (A-001, A-002 **closed**) |
| **Medium** | 8 (do not block per policy) |
| **Low** | 5 (A-014 closed with A-002) |
| **Info / accepted residual** | 5 |

High findings are closed. Eight Medium items remain (A-003…A-010) and may be scheduled; they are not a release gate. No formal risk acceptance is required for Medium.

Prior Slice 2 Critical/High items that Slice A closed: OTP `dev_code` gated to development, static `123456` gated to development, `/auth/verify` rate limit + 5-attempt lockout, cron secret outside development, CORS default empty / `*` rejected, JWT default rejected outside development, health-data key startup check.

---

## Engagement

| Field | Value |
| ----- | ----- |
| Target | Slice A API under `back/` (`/api/v1/*`) |
| Stack | Python 3.12, FastAPI, SQLAlchemy 2 async, PostgreSQL, Alembic, `cryptography` AESGCM |
| Data classes | Special-category health (PAR-Q answers, flagged ids, obstetric flag, clearance wording); health-derived status; personal (identifier, birth year, sex, weight, height, schedule); credentials (OTP hashes, JWT, refresh hashes); pseudonymous `analytics_id` |
| Auth | Passwordless 6-digit OTP → JWT access (HS256, 30 min) + opaque refresh (30 days) |
| Assumptions | Static review plus retest of A-001 / A-002 unit tests (`7 passed`, 2026-10-29). No staging DAST. |

```
[Mobile] --TLS--> [FastAPI] --TLS--> [PostgreSQL]
                      |
                      +--> [Sentry]        (optional DSN; scrubber + no locals; traces dropped on health paths)
                      +--> [LLM provider]  (coach; status only, by design)
                      +--> [Cron]          (X-Cron-Secret outside development)
                      +--> [Secret manager] (HEALTH_DATA_KEYS, JWT_SECRET)
```

---

## Attack surface (Slice A)

| Method | Path | Auth | State guard | Sensitive? |
| ------ | ---- | ---- | ----------- | ---------- |
| POST | `/auth/start`, `/auth/register`, `/auth/login` | public | — | OTP issue |
| POST | `/auth/verify` | public | — | Tokens |
| POST | `/auth/refresh` | public | — | Tokens |
| GET | `/onboarding` | JWT | blocked allowed | Profile + screening **status** |
| POST | `/onboarding/consent` | JWT | not blocked | Consent / age gate |
| PATCH | `/onboarding` | JWT | not blocked | Personal + age gate |
| POST | `/onboarding/complete` | JWT | not blocked | Completion |
| POST | `/health-screenings` | JWT | not blocked | Answers in; **status only** out |
| GET | `/health-screenings/current` | JWT | not blocked | Flagged **ids**, not answers |
| POST | `/health-screenings/current/clearance` | JWT | not blocked | Clearance |
| GET/PUT | `/recurring-activities` | JWT | not blocked | Schedule |
| PATCH/DELETE | `/recurring-activities/{id}` | JWT | not blocked | Object id |
| GET/PATCH | `/profile` (PUT alias) | JWT | not blocked | Personal |
| GET | `/account/export` | JWT | blocked allowed | **Decrypted answers** |
| DELETE | `/account` | JWT | blocked allowed | Hard delete |
| GET | `/config/flags` | public | — | Flags |
| GET | `/config/ruleset` | public | — | Pre-existing |
| POST | `/internal/run-reminders` | cron secret (non-dev) | — | Pre-existing |
| GET/POST | `/coach/*` | JWT | not blocked | Grounding |
| GET | `/health`, `/docs`, `/redoc` | public | — | Inventory |

No endpoint accepts a client-supplied `user_id`. Object ids appear only on recurring-activities mutate.

---

## TRD §14.2 control checklist

| # | Control | Result |
| - | ------- | ------ |
| 1 | AuthZ by JWT `sub`; foreign ids → 404; deleted users → 401; `require_state` allow-list for blocked | **Pass** |
| 2 | Server-enforced order: consent → age → screening → other answers | **Pass** |
| 3 | `/auth/start` uniform; no “account exists” path | **Pass** (residual: verify 404, Low) |
| 4 | Consent only via `/onboarding/consent`; none in `verify_code` | **Pass** |
| 5 | Logging hygiene: no bodies; 422 strips `input` on sensitive paths; `repr=False`; Sentry scrubber | **Pass** (A-001 closed 2026-10-29) |
| 6 | `HEALTH_DATA_KEYS` startup check; JWT default rejected outside development; dev health key blocked in prod | **Pass** (residual: default `ENVIRONMENT=development`, Medium) |
| 7 | CORS empty default; `*` rejected outside development | **Pass** |
| 8 | Auth + export rate limits; in-process noted | **Pass** with Medium at scale |
| 9 | Export owner-only, `no-store`, audit line without content | **Pass** |
| 10 | PostHog named in privacy policy (Ley 1581 Art. 26) | **Info** — legal copy, not code |
| 11 | Retention jobs behind `X-Cron-Secret` outside development | **Pass** |

---

## Findings

Findings are ordered by severity. Each High cites OWASP Top 10, API Top 10, and ASVS.

---

### BSEC-A-001 — Sentry ships health-answer locals and traces with no scrubber (High) — **Closed**

**Status:** Closed 2026-10-29 (Agent 17 retest)
**OWASP Top 10:** A02:2021 / A09:2021
**OWASP API:** API8:2023
**ASVS:** V7.4.1, V8.3.4, V6.1.1
**Location (patch):** `back/app/shared/sentry.py`, wired in `back/app/main.py`

**Retest evidence:**
- `sentry_sdk.init` sets `send_default_pii=False`, `include_local_variables=False`, `max_request_body_size="never"`, `before_send=scrub_sentry_event`, `before_send_transaction=drop_sensitive_transaction`.
- `scrub_sentry_event` pops `request.data` / `query_string` / `cookies`, redacts `Authorization` / `Cookie` / `X-Cron-Secret`, strips keys `answers`, `q1`–`q7`, `code`, `identifier`, `weight_kg`, `height_cm`, `birth_year` from extra/exception, and clears breadcrumbs on sensitive paths.
- `drop_sensitive_transaction` returns `None` for `/api/v1/onboarding|health-screenings|profile|account`.
- `uv run pytest tests/shared/test_sentry_scrubber.py` — 3 passed: body/query/Authorization gone; `answers`/`q5`/`q2` filtered; no `Bearer secret-token`; health/export transactions dropped; auth start still ships (scrubbed); literal `{'q1': True` does not survive `str(event)`.

**Residual (not High):** `TypeError` fallback omits `include_local_variables` / `max_request_body_size` on old sentry-sdk; `before_send` still scrubs. No live Sentry DSN test in this pass.

---

### BSEC-A-002 — Unsalted SHA-256 of 6-digit OTPs lets a DB reader decrypt health via export (High) — **Closed**

**Status:** Closed 2026-10-29 (Agent 17 retest). **BSEC-A-014** (non-constant-time OTP compare) closed with this patch.
**OWASP Top 10:** A02:2021 / A07:2021
**OWASP API:** API2:2023
**ASVS:** V2.7.1, V2.8.4, V6.2.1
**Location (patch):** `back/app/modules/auth/service.py` (`hash_otp`, `otp_matches`); `back/app/config.py` (`resolved_otp_pepper`)

**Retest evidence:**
- `start` stores `hash_otp(code, settings.resolved_otp_pepper)` (HMAC-SHA256). Pepper is `OTP_PEPPER` or, if empty, `JWT_SECRET` — not a database column.
- `verify_code` uses `otp_matches` → `hmac.compare_digest` on the HMAC hex. Refresh tokens still use unsalted SHA-256 of a 48-byte `token_urlsafe` (acceptable).
- `uv run pytest tests/auth/test_otp_hash.py` — 4 passed: stored digest ≠ SHA-256(`847291`) and ≠ `hash_value`; known-plaintext table over `000000`/`000001`/`123456`/`847291`/`999999` misses; match requires the correct pepper; refresh hash remains SHA-256.

**Residual (not High):** In-flight SHA-256 OTP rows from before the patch will fail verify until the user calls `/auth/start` again (15-minute TTL). Prefer a dedicated `OTP_PEPPER` in the secret manager rather than sharing `JWT_SECRET`.

---

### BSEC-A-003 — In-process rate limiters do not hold across workers (Medium)

**OWASP API:** API4:2023 Unrestricted Resource Consumption
**ASVS:** V4.2.1, V13.1.3
**TRD:** §14.2.8 / T12
**Location:** `back/app/modules/coach/rate_limit.py`

**Evidence:** `RateLimiter` is a process-local `defaultdict(deque)`. Export is 3 / 24 h per user; auth 10 / 60 s; verify 10 / 300 s. Restarts reset counters. Multiple Uvicorn workers or instances multiply the budget. TRD documents this; it is still open for any non-single-instance deploy.

**Impact:** Stolen access token can pull decrypted health exports `3 × N` times per day. Auth/verify limits fail open under horizontal scale.

**Fix (Agent 14):** Shared sliding window (Redis or Postgres) before more than one production instance. Until then, run a single worker and treat multi-instance as out of scope in ops docs.

**Retest:** Two app processes share the export cap of 3 / user / 24 h.

---

### BSEC-A-004 — `users.identifier` has no unique constraint (Medium)

**OWASP Top 10:** A01:2021 Broken Access Control
**ASVS:** V2.1.1, V4.1.1
**Location:** `back/alembic/versions/0001_initial.py` (users table); not added in `0002_slice_a_onboarding.py`
**Schema source of truth:** `planing/back-schema.md` specifies `CREATE UNIQUE INDEX uq_users_identifier ON users (identifier) WHERE deleted_at IS NULL`

**Evidence:** ORM `__table_args__` unique-indexes only `analytics_id`. `AuthService.start` does `select.where(identifier == normalized, deleted_at IS NULL)` then insert. Two concurrent starts for a new email both see no row and insert two users. `session.scalar` then returns an arbitrary row on verify.

**Impact:** Duplicate pending identities, split OTP rows, ambiguous verify, later health rows attached to the “wrong” twin. Not a clean IDOR, but an identity-integrity bug on the auth path Slice A just rewired.

**Fix (Agent 13):** Partial unique index as in the schema. Agent 14: catch unique violation on start and reuse the existing row.

**Retest:** Parallel `POST /auth/start` for one email → one user row.

---

### BSEC-A-005 — Default `ENVIRONMENT=development` fail-open (Medium)

**OWASP Top 10:** A05:2021 Security Misconfiguration / A07 Auth Failures
**ASVS:** V14.2.1, V2.2.1
**Location:** `back/app/config.py` (`environment: str = "development"`), `back/app/api/router.py` (`dev_code`), `back/app/modules/auth/service.py` (static OTP)

**Evidence:** All fail-closed checks (`JWT_SECRET` length, CORS `*`, health keys, cron secret, `dev_code` omitted, `123456` rejected) run only when `environment != "development"`. The Settings default **is** `development`. A deploy that omits `ENVIRONMENT` boots with: forgeable JWT `change-me-in-dev`, OTP in the JSON body, static code `123456`, published dev health key, unauthenticated cron.

**Impact:** Accidental “production with defaults” is a full authentication bypass plus health-key reuse. The startup checks added for TRD §14.2.6 never run.

**Fix (Agent 14):** Do not default `environment`. Require `ENVIRONMENT` to be set, or default to `production` so missing config fails closed. Optionally require `ALLOW_INSECURE_DEV=true` to enable development shortcuts.

**Retest:** Process with no `ENVIRONMENT` → SettingsError. Process with `ENVIRONMENT=production` and default JWT → SettingsError.

---

### BSEC-A-006 — No Postgres RLS; app role can read all `health_screenings` (Medium)

**OWASP Top 10:** A01:2021 Broken Access Control
**ASVS:** V1.4.2, V4.1.1
**Location:** `back/alembic/versions/0001_initial.py`, `0002_slice_a_onboarding.py`

**Evidence:** New `health_screenings` and `recurring_activities` tables have FK + unique indexes, no RLS, no column grants. Authorization is only `WHERE user_id = jwt.sub` in Python. Slice A queries reviewed do filter correctly; defense in depth is still absent. Ciphertext without keys is not readable, but plaintext `status`, `clearance_kind`, profile PII, and OTP hashes are.

**Impact:** One missed `WHERE` (or future raw SQL) dumps every tenant’s health status and PII. Complements BSEC-A-002.

**Fix (Agent 13):** `ENABLE ROW LEVEL SECURITY` on user-scoped tables; policy `user_id = current_setting('app.user_id')::uuid`; session GUC set from the JWT in the connection middleware. App DB role must not be table owner / `BYPASSRLS`.

**Retest:** SQL as app role with no GUC → 0 rows on `health_screenings`.

---

### BSEC-A-007 — OpenAPI `/docs` and `/redoc` always public (Medium)

**OWASP API:** API9:2023 Improper Inventory Management / API8 Security Misconfiguration
**ASVS:** V14.1.1, V13.1.1
**Location:** `back/app/main.py` `create_app()` (`docs_url="/docs"`, `redoc_url="/redoc"`)

**Evidence:** Docs are registered in every environment, including the new health, export, and internal cron operations and the screening request schema (`answers`).

**Impact:** Reconnaissance of special-category endpoints and the cron surface. Not a direct data leak.

**Fix (Agent 14):** `docs_url=None` and `redoc_url=None` when `not settings.is_development`.

**Retest:** Production `/docs` → 404.

---

### BSEC-A-008 — Export of decrypted health has no step-up authentication (Medium)

**OWASP API:** API6:2023 Unrestricted Access to Sensitive Business Flows
**ASVS:** V2.9.1, V4.1.3, V8.2.2
**Location:** `back/app/modules/account/router.py` `GET /account/export`

**Evidence:** A 30-minute access token is enough to download the full archive, including decrypted answers. Rate limit is 3 / 24 h in-process (BSEC-A-003). TRD requires owner-only + `no-store` + audit line (those are present) but not re-verification.

**Impact:** Stolen bearer token (log, backup, XSS on a future web client, device compromise) yields the complete health dossier for up to 30 minutes, 3 times (or 3 × workers).

**Fix (Agent 14):** Require a fresh OTP (or the refresh token + OTP) before export; or bind export to a one-time action token with TTL ≤ 2 minutes issued after re-verify. Keep the audit line.

**Retest:** Access token alone → 401/403 `reauth_required`. After a new verify, export 200.

---

### BSEC-A-009 — Auth rate-limit key is not the normalized identifier (Medium)

**OWASP API:** API4:2023 Unrestricted Resource Consumption
**ASVS:** V2.2.1
**Location:** `back/app/api/router.py` `_start_auth` / `verify`; `back/app/modules/coach/rate_limit.py` `check_auth_rate` / `check_verify_rate`

**Evidence:** Limiters key on `identifier.lower()`. `normalize_identifier` maps phones to `+{digits}`. `+57 300`, `57300`, and `57-300` are the same account and three limiter buckets. Emails are mostly covered by `.lower()`.

**Impact:** OTP start/verify limits bypassed for phone identifiers by punctuation/prefix variation; eases online guessing and account spam.

**Fix (Agent 14):** Rate-limit on the normalized identifier (and add a coarse per-IP cap).

**Retest:** Variant phone spellings share one bucket.

---

### BSEC-A-010 — No dependency vulnerability scan in backend CI (Medium)

**OWASP Top 10:** A06:2021 Vulnerable and Outdated Components
**ASVS:** V14.2.1
**Location:** `.github/workflows/backend.yml`; `back/pyproject.toml`

**Evidence:** CI runs ruff, mypy, pytest. No `pip-audit`, OSV, or `uv pip audit`. Pins are lower bounds (`cryptography>=50.0.2`, `pyjwt>=2.10.0`, `fastapi>=0.115.0`). Lockfile exists (`back/uv.lock`) but is not audited.

**Impact:** A High/Critical CVE in FastAPI/Starlette/cryptography/PyJWT can ship unnoticed. Dynamic CVE check was not run in this audit (static only).

**Fix (Ops / Agent 14):** Add `uv pip audit` (or pip-audit) to `backend.yml`; fail the job on High/Critical. Review `uv.lock` on each PR.

**Retest:** CI fails if a High advisory is present.

---

### BSEC-A-011 — Cron secret compared with `!=`; development cron is unauthenticated (Low)

**OWASP API:** API5:2023 Broken Function Level Authorization
**ASVS:** V2.1.1, V4.1.3
**Location:** `back/app/api/router.py` `run_reminders`

**Evidence:** Outside development, missing/wrong `X-Cron-Secret` → 401. Comparison is not constant-time. In development, no secret is required. Handler no longer returns Expo tokens (count only) — prior BSEC-001 data-exfil is closed. `process_due_notifications` still builds a `deliveries` list with raw tokens and `user_id` in memory.

**Impact:** Timing leak on the secret is low value (high-entropy). A development instance on a public URL can fire retention deletes, including superseded `health_screenings`.

**Fix:** `hmac.compare_digest` (or `secrets.compare_digest`) on UTF-8 bytes; require a secret even in development if the process binds a non-loopback interface; never put `deliveries` on the HTTP response.

**Retest:** Wrong secret → 401 in production; compare is constant-time.

---

### BSEC-A-012 — `Cache-Control: no-store` misses `/recurring-activities` (Low)

**OWASP Top 10:** A04:2021 Insecure Design
**ASVS:** V8.2.1
**TRD:** §7.1 lists profile, screening, export
**Location:** `back/app/api/handlers.py` `_NO_STORE_PREFIXES`

**Evidence:** Prefixes are `/profile`, `/health-screenings`, `/account/export`, `/onboarding`. Recurring-activity JSON is personal schedule and is not covered. Mobile clients usually skip shared HTTP caches; a future web origin would not.

**Fix:** Add `/api/v1/recurring-activities` (and consider `/api/v1/sync`, `/api/v1/recovery`, `/api/v1/coach`).

**Retest:** `GET /api/v1/recurring-activities` → `Cache-Control: no-store`.

---

### BSEC-A-013 — JWT algorithm is env-configurable (Low)

**OWASP API:** API2:2023 Broken Authentication
**ASVS:** V3.5.3
**Location:** `back/app/config.py` `jwt_algorithm: str = "HS256"`; `AuthService.decode_access`

**Evidence:** `jwt.decode(..., algorithms=[self.settings.jwt_algorithm])`. An operator setting `JWT_ALGORITHM=none` (or an unexpected alg) is an algorithm-confusion footgun. PyJWT 2 rejects `none` unless listed; listing it would accept unsigned tokens.

**Fix:** Hard-code `HS256`. Do not read the algorithm from the environment.

**Retest:** `JWT_ALGORITHM=none` is ignored; unsigned tokens 401.

---

### BSEC-A-014 — OTP equality is not constant-time (Low) — **Closed**

**Status:** Closed 2026-10-29 with A-002. `otp_matches` uses `hmac.compare_digest` on HMAC hex of equal length.

---

### BSEC-A-015 — Deprecated `PUT /profile` skips the onboarding-complete gate (Low)

**OWASP API:** API3:2023 Broken Object Property Level Authorization
**ASVS:** V11.1.1
**Location:** `back/app/modules/profile/editing.py` `put_profile_v1`

**Evidence:** `PATCH /profile` requires `onboarding_completed_at`. `PUT /profile` (v1 alias) writes goal / days / sleep / locale / country with no that check and with a looser days range (`ge=0, le=7` vs 2–6). Blocked users are still rejected (`active_context`).

**Impact:** Onboarding order bypass for v1 fields only; not health answers.

**Fix:** Apply the same `onboarding_incomplete` guard, or remove the alias when the front migrates.

**Retest:** `PUT /profile` before complete → 409.

---

### BSEC-A-016 — 422 handler still echoes `input` outside onboarding/screening/profile (Low)

**OWASP Top 10:** A04:2021 Insecure Design
**ASVS:** V7.1.1
**TRD:** §7.1 names `/onboarding*`, `/health-screenings*`, `/profile`
**Location:** `back/app/api/handlers.py` `request_validation_handler`

**Evidence:** Sensitive prefixes return field names only. Other routes return FastAPI’s error list with `input` stripped but `ctx` / `msg` intact. `/auth/verify` and `/recurring-activities` are not in the prefix list. Submitted OTP/PII can appear in 422 `msg`.

**Fix:** Use the field-names-only envelope for all `/api/v1/*` (or at least `/auth*`, `/account*`, `/recurring-activities*`).

**Retest:** Malformed verify body → `fields` only, no submitted code.

---

### BSEC-A-017 — Coach grounding loads the full screening row, including ciphertext (Info)

**TRD:** §7.9 “never reads `answers_ciphertext`”
**Location:** `back/app/modules/coach/grounding.py` via `get_current_screening`

**Evidence:** Grounding uses `status` and `clearance_confirmed_at` only. Tests assert no `q1`–`q7`, obstetric, or clearance kind in the prompt string. SQLAlchemy still hydrates `answers_ciphertext` into the process. Not sent to the LLM.

**Fix:** Query only `status`, `clearance_confirmed_at` (load columns). Keeps ciphertext out of the coach worker’s memory and crash dumps.

**Retest:** Existing grounding tests stay green; SQL trace has no `answers_ciphertext`.

---

### BSEC-A-018 — `GET /auth/verify` 404 vs 400 can enumerate never-started identifiers (Info)

**TRD:** §14.2.3 requires uniform `/auth/start` only (that control passes).
**Location:** `back/app/modules/auth/service.py` `verify_code` → `NotFoundError("User not found")`

**Evidence:** Start creates a pending user for every identifier, so 404 after a start does not occur. 404 without a prior start means “this identifier is unknown”.

**Fix:** Return the same 400 `validation_error` as an invalid code.

**Retest:** Verify on a never-started email matches invalid-code shape/timing.

---

### BSEC-A-019 — Production OTP has no out-of-band delivery channel (Info)

**Location:** `back/app/modules/auth/service.py` `start`; `back/app/api/router.py` `_start_auth`

**Evidence:** The code is persisted hashed and, outside development, is not returned and not emailed/SMS’d anywhere in this repo. Auth is fail-closed for production OTP **delivery** (users cannot log in) rather than fail-open. Do not “fix” this by logging the code.

**Fix (product / Agent 14, later slice):** Wire a mail/SMS provider; never log or return the plaintext.

---

## Accepted residuals (TRD T6 / T7)

These are **not** ship blockers. Recorded so the next cycle does not re-litigate them without new evidence.

### T6 — `health_screenings.status` (and clearance timestamp/kind) plaintext — **Accept**

**Why:** Routing, `account_state`, coach grounding, and later plan gating need a non-decrypt read on every request. Encrypting status would force a decrypt on the hot path or a duplicate gating column (same residual).

**Conditions:** Owner-only endpoints; never logged with identifiers; never in analytics; LLM sees **status only**; covered by consent, export, delete, retention §6.6. Re-open if status is ever joined into logs, flags, or PostHog.

### T7 — `GET /health-screenings/current` returns flagged question ids — **Accept**

**Why:** Profile “limited and why” (FR-A15) needs ids, not answers. Response has no `answers` key (test: `test_get_current_returns_ids_not_answers`). Owner-only; `Cache-Control: no-store`; blocked users 403 (`active_context`).

**Conditions:** Do not add answer values, question text, or obstetric narrative. Flagged ids remain special-category: no logs, no analytics, no LLM.

---

## What passed (Slice A, evidence)

| Area | Evidence |
| ---- | -------- |
| AES-256-GCM envelope | `0x01 \|\| nonce(12) \|\| AESGCM`; AAD `health_screenings:{user}:{row}:{version}`; wrong AAD fails (`test_wrong_aad_fails`); rotation keeps old keys |
| Key management | Startup fails without 32-byte keys outside development; `dev-insecure` rejected in prod; KeyProvider port |
| Screening responses | POST returns `{status}` only; GET current has ids not answers; clearance kind mismatch 422 |
| IDOR recurring-activities | `_owned_activity` filters `user_id` + `deleted_at IS NULL`; foreign id → 404 (`test_recurring_activity_of_another_user_is_404`) |
| Mass assignment | `StrictModel` `extra=forbid`; `hide_input_in_errors`; screen values parsed per model |
| Age gate | Under-18 on screen 1 / profile PATCH → `block_account` (nulls profile, deletes consents/screenings/activities); HTTP 200 + `account_state=blocked` |
| Consent order | Screening without `age_confirmed_at` → 409 `consent_required`; PATCH without consent → 409; no consent insert in verify |
| Deleted users | `current_context` → 401 (`test_deleted_user_access_token_is_401`); CASCADE on `DELETE /account` |
| Blocked allow-list | Export + delete allowed; coach/sync 403 `account_blocked` |
| Coach grounding | Status line only; prompt forbids moderate/vigorous when limited |
| 422 sensitive paths | Field names only; `answers` `repr=False` |
| Cache-Control | `no-store` on onboarding, screening, profile, export (test on export + profile) |
| CORS | Default `[]`; `*` illegal outside development |
| JWT | HS256; `type==access`; default secret illegal outside development |
| Export audit | `logger.info("account_export", user_id=...)` only |
| Logging test | `test_full_onboarding_logs_have_no_health_values` |
| Sentry (A-001) | `send_default_pii=False`, no locals, never request body, `before_send` + drop health traces; `test_sentry_scrubber.py` 3 passed |
| OTP hash (A-002) | HMAC-SHA256 with `OTP_PEPPER`/`JWT_SECRET`; `compare_digest`; `test_otp_hash.py` 4 passed |
| SQL injection | ORM / bound parameters; static `text()` fragments only |
| Secrets in repo | `.env` gitignored; `.env.example` placeholders; no live DSN/key |

---

## OWASP Top 10 (2021) — Slice A

| ID | Result | Notes |
| -- | ------ | ----- |
| A01 Broken Access Control | **Pass** with Medium residual | IDOR tests pass; no RLS (A-006); identifier unique missing (A-004) |
| A02 Cryptographic Failures | **Pass** with Medium residual | AES-GCM Pass; OTP HMAC Pass (A-002 closed); export step-up still Medium (A-008) |
| A03 Injection | **Pass** | Parameterized SQL |
| A04 Insecure Design | **Pass** with notes | Order enforced; export step-up missing (A-008) |
| A05 Misconfiguration | **Fail (Medium)** | Docs public (A-007); default env (A-005). Sentry High closed |
| A06 Vulnerable Components | **Fail (process)** | No CI audit (A-010) |
| A07 Auth Failures | **Pass** with Medium residual | A-002 closed; verify lockout/rate limit Pass; in-process limiter (A-003) |
| A08 Integrity Failures | **Pass** | Lockfile present; no webhook signatures in scope |
| A09 Logging & Monitoring | **Pass** | App logs clean; Sentry scrubber (A-001 closed) |
| A10 SSRF | **Pass** | No user-controlled fetch in Slice A |

## OWASP API Top 10 (2023)

| ID | Result | Notes |
| -- | ------ | ----- |
| API1 BOLA | **Pass** | Recurring-activities 404; no id on screening/export |
| API2 Broken Auth | **Pass** | A-002 closed (HMAC OTP) |
| API3 Property-level | **Pass** | extra=forbid; screening POST does not echo answers |
| API4 Resource consumption | **Partial** | Limiters exist, in-process (A-003, A-009) |
| API5 Function-level | **Pass** | Cron secret outside dev; no admin API |
| API6 Sensitive business flows | **Partial** | Export step-up missing (A-008) |
| API7 SSRF | **Pass** | |
| API8 Misconfig | **Partial** | Sentry High closed; `/docs` still public (A-007) |
| API9 Inventory | **Partial** | /docs; deprecated auth aliases documented |
| API10 Unsafe consumption | **Pass** | LLM sees status only |

## ASVS L2 sample

| Chapter | Result |
| ------- | ------ |
| V2 Authentication | Pass (OTP HMAC + lockout); in-process limiter Medium |
| V3 Session | Pass (refresh rotation, 30 min access); no logout (pre-existing) |
| V4 Access | Pass at app layer; RLS missing |
| V5 Validation | Pass on Slice A models |
| V6 Crypto | Pass (health AES-GCM + OTP HMAC) |
| V7 Errors | Pass (sensitive 422 + Sentry scrubber) |
| V8 Data protection | Pass API minimization; Sentry High closed |
| V13 API | Pass authZ matrix for new routes |
| V14 Config | Partial (startup checks Pass; default env and docs Fail) |

---

## Remediation backlog

| ID | Sev | Owner | Task | Effort |
| -- | --- | ----- | ---- | ------ |
| BSEC-A-001 | High | 14 | **Closed 2026-10-29** — Sentry scrubber + no locals | — |
| BSEC-A-002 | High | 14 | **Closed 2026-10-29** — HMAC-pepper OTPs | — |
| BSEC-A-003 | Medium | 14 | Shared rate limiter before multi-instance | M |
| BSEC-A-004 | Medium | 13 | Partial unique index `users.identifier` | S |
| BSEC-A-005 | Medium | 14 | Fail closed if `ENVIRONMENT` unset | S |
| BSEC-A-006 | Medium | 13 | RLS on user-scoped tables | L |
| BSEC-A-007 | Medium | 14 | Disable `/docs` outside development | S |
| BSEC-A-008 | Medium | 14 | Step-up auth on export | M |
| BSEC-A-009 | Medium | 14 | Rate-limit normalized identifier + IP | S |
| BSEC-A-010 | Medium | Ops | `pip-audit` / OSV in `backend.yml` | S |
| BSEC-A-011 | Low | 14 | Constant-time cron compare | S |
| BSEC-A-012 | Low | 14 | `no-store` on recurring-activities | S |
| BSEC-A-013 | Low | 14 | Pin JWT alg HS256 | S |
| BSEC-A-014 | Low | 14 | **Closed** with A-002 (`compare_digest`) | — |
| BSEC-A-015 | Low | 14 | Guard or remove `PUT /profile` | S |
| BSEC-A-016 | Low | 14 | Field-names-only 422 on all v1 routes | S |
| BSEC-A-017 | Info | 14 | Column-restrict coach screening load | S |

**Next (non-blocking):** A-005, A-007 (misconfig); A-004, A-003, A-009, A-008 (identity/export); A-006, A-010 (depth/supply chain).

Closed this retest: **BSEC-A-001**, **BSEC-A-002**, **BSEC-A-014**. Closed from the previous backend audit by Slice A: BSEC-001 (cron token exfil), BSEC-002 (`dev_code` in prod), BSEC-003 (static OTP in prod), BSEC-004 (verify unlimited), BSEC-005 (CORS `*`), BSEC-006 (default JWT in non-dev).

---

## Retest record (A-001 / A-002, 2026-10-29)

1. **A-001:** Read `back/app/shared/sentry.py` + `main.py` init kwargs. Ran `uv run pytest tests/shared/test_sentry_scrubber.py` — 3 passed. No live Sentry DSN.
2. **A-002:** Read `hash_otp` / `otp_matches` / `resolved_otp_pepper`; confirmed `start` writes HMAC not SHA-256. Ran `uv run pytest tests/auth/test_otp_hash.py` — 4 passed. Raw SHA-256 of the 6-digit space does not match stored hashes.
3. No other findings retested. No DAST. Staging ZAP still recommended before production.

---

## Sign-off

**SHIP-WITH-MEDIUM.** Open High: **none**. Eight Medium findings remain and do not block per Agent 17 policy. Re-invoke Agent 17 if auth, Sentry, encryption, or export change again.
