# Backend Security Review — Slice B

**Agent:** 17 (Backend Security)
**Date:** 2026-10-29
**Spec:** `planing/TRD.md` §13.1, §14.2; `.claude/references/owasp-backend-security.md`
**Method:** Static review of Slice B schema `0003` + plan API (no staging DAST). Existing unit tests read as evidence; no new tests run.
**Conformance:** OWASP ASVS 4.0 Level 2 · API Security Top 10 (2023) · Top 10 2021

---

## Gate

| | |
| --- | --- |
| **Decision** | **BLOCK** |
| **Retest** | After Agent 14 closes **BSEC-B-001**, **BSEC-B-002**, **BSEC-B-003** |
| **Critical open** | 0 |
| **High open** | **3** (B-001, B-002, B-003) |
| **Medium** | 3 new (B-004…B-006) + 8 residual Slice A (A-003…A-010) |
| **Low** | 4 |
| **Info / accepted residual** | 3 Slice B + T6/T7 from Slice A |

Open High findings block merge/release per Agent 17 policy. No formal risk acceptance is on file for B-001…B-003.

Slice A residual: **SHIP-WITH-MEDIUM** still holds for auth/OTP/consent. Eight Medium items (A-003…A-010) remain open; closed Highs **BSEC-A-001** and **BSEC-A-002** are **not** re-opened (no new evidence). See `planing/security-review-backend-slice-a.md`.

---

## Engagement

| Field | Value |
| ----- | ----- |
| Target | Slice B delta under `back/` (`0003_slice_b_plan`, `app/modules/plan/`, sync keys, onboarding complete, account export/delete, recovery interpreter) |
| Stack | Python 3.12, FastAPI, SQLAlchemy 2 async, PostgreSQL, Alembic |
| Data classes | Training plans / sessions / exercise logs (personal + health-**derived** screening status in `inputs_snapshot`); workout outcome/source; special-category health remains in `health_screenings` (out of scope except regression) |
| Auth | Unchanged: JWT access (`sub`) via `active_user_id` / `active_context` |
| Assumptions | Static review. Existing tests in `back/tests/plan/` and `back/tests/account/test_export_delete.py` used as evidence. No staging DAST. |

```
[Mobile] --TLS--> [FastAPI] --TLS--> [PostgreSQL]
                      |
                      +--> [Sentry]        (scrubber from A-001; /sync traces still sampled)
                      +--> [LLM provider]  (coach; status only; plan not grounded yet)
                      +--> [Cron]          (unchanged)
                      +--> [Secret manager] (unchanged; no new Slice B secrets)
```

---

## Attack surface (Slice B delta)

No new public routes. Changed write/read paths:

| Method | Path | Auth | State guard | Slice B change | Sensitive? |
| ------ | ---- | ---- | ----------- | -------------- | ---------- |
| POST | `/onboarding/complete` | JWT | not blocked | Creates plan v1 when `slice_b_guided_plan` **and** `effective_status == cleared` | Plan row |
| POST | `/sync/push` | JWT | `active_user_id` (onboarding / active / active_limited) | Keys `training_plans`, `plan_sessions`, `exercise_logs`; workout extras | Plan + snapshot JSONB |
| GET | `/sync/pull` | JWT | same | Returns those keys + workout extras | Plan + snapshot JSONB |
| GET | `/account/export` | JWT | blocked allowed | Includes new tables + workout extras | Owner archive |
| DELETE | `/account` | JWT | blocked allowed | CASCADE includes new tables | Hard delete |
| POST | `/health-screenings` | JWT | not blocked | **No** plan revoke on limited outcome | Safety gate |

`GET /config/flags`: `slice_b_guided_plan` default **True**, `FLAGS_VERSION` `2026-10-29.2` (matches `front/src/flags/defaults.ts`).

No endpoint accepts a client-supplied `user_id`. Object ids in this slice are `client_id` / `plan_client_id` / `recurring_activity_id` inside the sync batch (not REST path ids).

---

## Hunt results (requested)

| # | Hunt | Result |
| - | ---- | ------ |
| 1 | AuthZ: JWT `sub`; no `user_id` from body; foreign ids → 404 not 403 | **Pass** for tenant isolation. Sync binds `user_id` from JWT on every INSERT. Foreign plan id → **silent skip** (200, not 403). Foreign recurring id → **nulled** (`test_foreign_recurring_activity_id_is_nulled`). **Fail** for the ActiveLimited **safety** gate (B-001). |
| 2 | `inputs_snapshot` = profile + recurring + screening **status** only; no PAR-Q; `plan_parity_mismatch` has no payload | Server `POST /onboarding/complete` path **Pass**. Sync upsert **Fail** (B-003). Parity log **Pass** (`test_parity_mismatch_server_wins_log_has_no_snapshot`). |
| 3 | LWW IDOR / `client_id` uniqueness | **Pass.** Unique is `(user_id, client_id)` on plans, sessions, exercise logs. Conflict target is that pair. Same `client_id` on two users is two rows. |
| 4 | Export/delete completeness | **Pass** for export keys and CASCADE. Soft-delete via `deleted_at` on sync; account delete is hard `DELETE FROM users` with `ON DELETE CASCADE`. Test gap: delete test does not assert plan tables (schema does). |
| 5 | ActiveLimited: no `training_plans` row; can they push a strength plan? | **Fail (High B-001).** Complete path correctly inserts 0 rows (`test_complete_limited_does_not_insert_plan`). Sync push has **no** screening check. |
| 6 | Injection / mass assignment on JSONB | SQLi **Pass** (ORM). JSONB `inputs_snapshot` / `exercises` are untyped dict/list dumps (B-003 High, B-005 Medium). |
| 7 | Secrets, Sentry locals, structlog bodies | No new secrets. Parity log has no payload. Sentry A-001 controls still present; `/sync` is **not** in sensitive prefixes (B-008 Low). |
| 8 | TRD §14.2 | See checklist below. Item 1 **Fail** on the plan safety gate. |

---

## TRD §14.2 control checklist

| # | Control | Result |
| - | ------- | ------ |
| 1 | AuthZ by JWT `sub`; foreign ids → 404; deleted users → 401; `require_state` allow-list for blocked | **Fail (High)** — JWT `sub` filter **Pass**; blocked cannot sync **Pass**; ActiveLimited **can** persist a strength plan via sync (B-001). Foreign plan in batch → skip, not 403. |
| 2 | Server-enforced order: consent → age → screening → other answers | **Pass** (unchanged). Plan create on complete still requires finished onboarding. |
| 3 | `/auth/start` uniform; no “account exists” path | **Pass** (Slice A residual: verify 404, Info A-018) |
| 4 | Consent only via `/onboarding/consent`; none in `verify_code` | **Pass** (unchanged) |
| 5 | Logging hygiene: no bodies; 422 strips `input` on sensitive paths; `repr=False`; Sentry scrubber | **Pass** for `plan_parity_mismatch`. **Partial:** `/sync` 422 still echoes `input` (A-016); Sentry traces `/sync` (B-008). |
| 6 | `HEALTH_DATA_KEYS` startup check; JWT default rejected outside development | **Pass** (unchanged). Residual A-005. |
| 7 | CORS empty default; `*` rejected outside development | **Pass** (unchanged) |
| 8 | Auth + export rate limits; in-process noted | **Pass** with Medium at scale (A-003). Sync itself is unlimited (B-005). |
| 9 | Export owner-only, `no-store`, audit line without content | **Pass.** Export now includes plan tables + workout extras. `/sync` still missing `no-store` (B-007). |
| 10 | PostHog named in privacy policy (Ley 1581 Art. 26) | **Info** — legal copy, not this delta |
| 11 | Retention jobs behind `X-Cron-Secret` outside development | **Pass.** Blocked-account purge CASCADE now also drops plan tables. |

---

## Findings

Findings are ordered by severity. Each High cites OWASP Top 10, API Top 10, and ASVS.

---

### BSEC-B-001 — ActiveLimited (and onboarding) can persist a strength plan via `/sync/push` (High)

**OWASP Top 10:** A01:2021 Broken Access Control / A04:2021 Insecure Design
**OWASP API:** API5:2023 Broken Function Level Authorization / API6:2023 Unrestricted Access to Sensitive Business Flows
**ASVS:** V4.1.1, V4.1.3, V11.1.1
**TRD:** §13.1 gating — generation requires `effective_screening_status = cleared`; ActiveLimited gets the light-activity card (**no plan row**)
**Location:** `back/app/modules/logs/sync_service.py` `upsert_plan` / `apply_push`; `back/app/api/router.py` `sync_push` (`Depends(active_user_id)`); `back/app/api/deps.py` `NOT_BLOCKED`

**Evidence:**
- `POST /onboarding/complete` correctly skips insert when not cleared (`back/app/modules/onboarding/service.py` `if get_flags()["slice_b_guided_plan"] and cleared`). Test: `test_complete_limited_does_not_insert_plan`.
- Domain engine `generate_plan` returns `_light_activity_plan` when status ≠ `cleared` — **never called on sync**. Sync stores the client document as-is.
- `upsert_plan` never loads `HealthScreening` / `effective_screening_status`. `user_id` comes from the JWT; `status: "active"` from the body is accepted.
- `active_user_id` allows `onboarding`, `active`, and `active_limited`. A user who has not screened yet, or who finished as limited, can push `kind: "strength"` sessions.
- No test asserts that a limited token is rejected on `training_plans`.

**Impact:** A health-flagged account (PAR-Q Yes → ActiveLimited, light activity only) can obtain a durable active strength plan that `/sync/pull` will serve back to every device. That is the safety control the screening exists to enforce. Not cross-tenant IDOR; it is a **server-side safety-gate bypass**.

**PoC (static):**
1. Complete onboarding with a Q5 Yes (`PARQ_LIMITED_Q5`, no weekdays). Confirm `account_state=active_limited` and 0 `training_plans` rows.
2. `POST /api/v1/sync/push` with that access token and a `training_plans` item (`status=active`, `kind` strength sessions, `effective_screening_status: "cleared"` in the snapshot).
3. Expect **200** and a new `training_plans` row for that `user_id`.
4. `GET /api/v1/sync/pull` returns the strength plan.

**Fix (Agent 14):** In `upsert_plan` / `upsert_plan_session`, load server `effective_screening_status` (and require onboarding complete). If not `cleared`, skip/reject `training_plans` and `plan_sessions` (do not 403 on foreign ids — return 422 `plan_not_allowed` or silent skip **without** insert). Do not trust `inputs_snapshot.effective_screening_status`. Optionally filter `/sync/pull` so limited users never receive `status=active` strength plans. Agent 13: none.

**Retest:** Limited token push of a strength plan → no `training_plans` row. Cleared token still upserts. Onboarding (pre-complete) token cannot insert a plan.

---

### BSEC-B-002 — Transition to limited/blocked does not revoke an active plan (High)

**OWASP Top 10:** A01:2021 Broken Access Control / A04:2021 Insecure Design
**OWASP API:** API6:2023 Unrestricted Access to Sensitive Business Flows
**ASVS:** V4.1.3, V11.1.2
**TRD:** §13.1 “no plan row” for ActiveLimited; PRD Q6 — a new screening Yes moves Active → ActiveLimited
**Location:** `back/app/modules/screening/service.py` `submit_screening` (post-complete path); `back/app/modules/account/service.py` `block_account`

**Evidence:**
- After onboarding is complete, `submit_screening` supersedes the previous screening and inserts a new row. It does **not** touch `training_plans` / `plan_sessions`.
- A cleared user who already has plan v1 (created at complete) can POST a Yes answer. `derive_account_state` becomes `active_limited`. The unique active plan (`uq_training_plans_active`) remains `status=active`.
- `block_account` (age gate on `PATCH /profile` birth year, or onboarding under-18) deletes consents, screenings, and recurring activities — **not** plans. `PATCH /profile` can fire this after a plan exists.
- `/sync/pull` has no status filter; the strength plan keeps shipping.

**Impact:** The moment the product learns the user is no longer cleared, it continues to store and sync a strength mesocycle. Same duty-of-care failure as B-001, on the **revoke** path rather than the **create** path.

**PoC (static):**
1. Walk onboarding cleared (`PARQ_CLEARED`) — one active plan (existing test).
2. `POST /api/v1/health-screenings` with a new `client_id` and a Yes answer.
3. `GET /api/v1/onboarding` → `account_state=active_limited`.
4. `GET /api/v1/sync/pull` still includes `training_plans[0].status == "active"` with strength sessions.

**Fix (Agent 14):** On screening outcome `limited` (and on `block_account`): set all of the user's `training_plans` with `status=active` to `superseded` (or `deleted_at=now()`), bump `server_updated_at` so pull tombstones them. Keep historical rows for export. Do not wait for the client to “regenerate”.

**Retest:** After a post-complete limited screening, pull has no active plan. After age-block, pull 403 and DB has no active plan.

---

### BSEC-B-003 — Unallowlisted `inputs_snapshot` JSONB is a plaintext PAR-Q sink (High)

**OWASP Top 10:** A03:2021 Injection (NoSQL/JSONB mass assignment) / A02:2021 Cryptographic Failures
**OWASP API:** API3:2023 Broken Object Property Level Authorization
**ASVS:** V5.1.1, V8.2.2, V8.3.4, V13.2.2
**TRD:** §13.1 snapshot = profile fields + recurring activities + **effective screening status**; §14.1 PAR-Q answers are AES-256-GCM only
**Location:** `back/app/modules/logs/sync_service.py` `upsert_plan` (`inputs_snapshot=record.get("inputs_snapshot") or {}`); `back/app/api/router.py` `SyncPushRequest.training_plans: list[dict[str, Any]]`

**Evidence:**
- Server persist path (`_create_first_plan` + `snapshot_for_store`) stores goal, training status, days/week, minutes, equipment, weekdays, recurring `{kind, weekdays, minutes, effort, id}`, `effective_screening_status: "cleared"`, plus `starts_on`. **No** `answers` / `q1`–`q7`.
- Sync path copies the client object **verbatim**. `SyncPushRequest` does not validate inner keys (`extra=forbid` is not applied to the dicts).
- Stored JSONB is **not** encrypted. `/sync/pull` and `/account/export` echo it. Backups contain it. `health_screenings.answers_ciphertext` is bypassed.
- `plan_parity_mismatch` logging is clean (`logger.error("plan_parity_mismatch")` only; test asserts snapshot/hashes absent). That control does **not** stop persistence.
- Sentry `STRIP_KEYS` covers `answers` and `q1`–`q7` but **not** `inputs_snapshot`. Locals are off (A-001); a later log of the record would still dump the blob.

**Impact:** Any client (bug, modified APK, stolen token used with a crafted body) can persist special-category health answers in plaintext JSONB, then retrieve them via pull/export. This is mass assignment into a document that TRD classified as status-only.

**PoC (static):**
1. As a cleared (or limited — B-001) user, `POST /sync/push` with `inputs_snapshot: { "effective_screening_status": "cleared", "answers": { "q1": true, "q5": true }, "q2": false, ... }`.
2. Row lands. `GET /sync/pull` and `GET /account/export` return those keys under `training_plans[].inputs_snapshot`.
3. Postgres: `SELECT inputs_snapshot FROM training_plans` shows plaintext answers (no envelope).

**Fix (Agent 14):** Allowlist snapshot keys to the hash/store contract (`days_per_week`, `effective_screening_status`, `equipment`, `goal`, `recurring_activities` without extra keys, `session_minutes`, `training_status`, `training_weekdays`, `starts_on`). Drop or 422 on `answers`, `q1`–`q7`, `flagged`, `identifier`, anthropometrics. Prefer rebuilding the snapshot on the server from profile + activities + **DB** screening status rather than trusting the client. Agent 13: none required if the app never writes extra keys; optional CHECK is not practical on JSONB.

**Retest:** Push with `answers`/`q1` → 422 or stripped object with only allowlisted keys; export/pull have no PAR-Q keys under `inputs_snapshot`. Complete-path snapshot unchanged.

---

### BSEC-B-004 — Sync trusts client hashes and session JSON; server never regenerates (Medium)

**OWASP Top 10:** A08:2021 Software and Data Integrity Failures
**OWASP API:** API3:2023
**ASVS:** V11.1.1, V13.2.2
**TRD:** §13.1 “The server regenerates with the Python twin and compares `inputs_hash` + output hash; on mismatch the server plan wins”

**Location:** `back/app/modules/logs/sync_service.py` `upsert_plan`, `upsert_plan_session`

**Evidence:** Parity handling only compares **client-supplied** `inputs_hash` / `output_hash` to the stored active row. `generate_plan` is not invoked on push. A client that sends a **new** `inputs_hash` (or a first plan when none exists) upserts arbitrary `exercises`, `mesocycle_weeks`, and hashes. Last-write-wins on `updated_at` (also client-controlled).

**Impact:** Integrity of the “server wins” contract is not implemented. A buggy or hostile client can store a non-canonical mesocycle. Combined with B-001 this is how a limited user plants a strength plan. For an already-cleared user this is first-party plan tampering (Medium, not High).

**Fix (Agent 14):** On push of `training_plans`, rebuild inputs from server profile + activities + DB screening status, run `generate_plan`, compare hashes; on mismatch keep the server plan and log `plan_parity_mismatch` (no payload). Persist sessions from the Python twin, not from the client `exercises` blob.

**Retest:** Push with matching inputs_hash but mutated `exercises` / wrong `output_hash` → stored plan/sessions equal the Python twin.

---

### BSEC-B-005 — Unbounded untyped JSONB `exercises` and sync collection size (Medium)

**OWASP API:** API4:2023 Unrestricted Resource Consumption / API3:2023
**ASVS:** V5.1.1, V13.1.3
**Location:** `SyncPushRequest`; `upsert_plan_session` `exercises=list(record.get("exercises") or [])`; `upsert_plan` snapshot (see B-003)

**Evidence:** Inner records are `dict[str, Any]`. No max list length, no exercise schema, no cap on JSONB bytes. `weekday` is `int(...)` then relies on the DB CHECK (IntegrityError → unhandled 500). `load_kg` is `Decimal(str(load))` into `NUMERIC(5,1)`.

**Impact:** A stolen access token can push multi-megabyte JSONB arrays, inflating DB/backup/export/pull. Not a tenant IDOR.

**Fix (Agent 14):** Pydantic models with `extra=forbid`, max items per collection, typed `Exercise` schema, 422 on weekday 1–7 and numeric overflow **before** flush.

**Retest:** 10k-item `exercises` → 422. `weekday=0` → 422 not 500.

---

### BSEC-B-006 — New user-scoped tables have no RLS (Medium; extends A-006)

**OWASP Top 10:** A01:2021
**ASVS:** V1.4.2, V4.1.1
**Location:** `back/alembic/versions/0003_slice_b_plan.py`

**Evidence:** `training_plans`, `plan_sessions`, `exercise_logs` have FK + unique `(user_id, client_id)` and a partial unique active plan. No `ENABLE ROW LEVEL SECURITY`. Same app-role residual as A-006, now covering plan JSONB (including a polluted snapshot if B-003 is unfixed).

**Impact:** One missed `WHERE user_id =` (or future raw SQL) dumps every tenant’s plans. App-layer filters reviewed on this delta **do** include `user_id`.

**Fix (Agent 13):** RLS as specified under A-006, including the three new tables and `workout_logs`.

**Retest:** SQL as app role with no GUC → 0 rows on `training_plans`.

---

### BSEC-B-007 — `Cache-Control: no-store` misses `/sync` (Low)

**OWASP Top 10:** A04:2021
**ASVS:** V8.2.1
**Location:** `back/app/api/handlers.py` `_NO_STORE_PREFIXES`

**Evidence:** Prefixes are still profile, screening, export, onboarding (A-012 leftover). `/sync/pull` returns `inputs_snapshot` and session `exercises`. Mobile usually skips shared HTTP caches; a future web origin would not.

**Fix (Agent 14):** Add `/api/v1/sync` (and `/api/v1/recovery` as previously noted).

**Retest:** `GET /api/v1/sync/pull` → `Cache-Control: no-store`.

---

### BSEC-B-008 — Sentry still samples `/sync`; `inputs_snapshot` is not a strip key (Low)

**OWASP Top 10:** A09:2021
**ASVS:** V7.4.1, V8.3.4
**Location:** `back/app/shared/sentry.py` `SENSITIVE_PREFIXES`, `STRIP_KEYS`

**Evidence:** A-001 remains closed: `include_local_variables=False`, bodies popped, `answers`/`q1`–`q7` stripped. `/sync` is not in `SENSITIVE_PREFIXES`, so performance traces of plan pull/push still ship. `STRIP_KEYS` has no `inputs_snapshot`.

**Impact:** Low while locals/bodies stay off. Becomes High if B-003 lands answers in snapshot **and** a later change logs the record or re-enables locals.

**Fix (Agent 14):** Add `/api/v1/sync` to drop-transaction prefixes; add `inputs_snapshot` to `STRIP_KEYS`.

**Retest:** Forced error on `/sync/push` → no snapshot/answers in the scrubbed event; transaction dropped.

---

### BSEC-B-009 — Unhandled DB CHECK / enum errors on plan upsert (Low)

**OWASP API:** API8:2023
**ASVS:** V7.1.1
**Location:** `upsert_plan_session` `weekday=int(record["weekday"])`; enum columns

**Evidence:** Kind is validated against `_SESSION_KINDS` (422). Weekday is not; `ck_plan_sessions_weekday` will raise `IntegrityError`. No handler → FastAPI 500, possibly with a driver message.

**Fix (Agent 14):** Validate weekday 1–7 and catch `IntegrityError` → 422 without the SQL text.

**Retest:** `weekday=9` → 422, no stack/SQL in body.

---

### BSEC-B-010 — Account-delete tests do not assert plan CASCADE (Low)

**ASVS:** V8.3.2
**Location:** `back/tests/account/test_export_delete.py` `test_delete_cascades_screenings_and_activities`

**Evidence:** Migration FKs are `ON DELETE CASCADE` on `training_plans.user_id`, `plan_sessions.user_id` / `plan_id`, `exercise_logs.user_id`. Static completeness **Pass**. The test only counts screenings and activities.

**Fix (Agent 14):** After delete, assert 0 rows on the three new tables for that `user_id`.

**Retest:** Delete a cleared user with a plan → 0 plan/session/exercise rows.

---

### BSEC-B-011 — Batch sync maps foreign plan ids to skip, not HTTP 404 (Info)

**TRD:** §14.2.1 foreign ids → 404 (never 403)
**Location:** `upsert_plan_session` when `_plan_by_client` and id lookup both miss

**Evidence:** Recurring foreign ids are nulled (tested). Unknown `plan_client_id` returns without insert — **200**, not 404. This is the existing batch-sync pattern and is **not** a 403 oracle. Acceptable; do not “fix” by returning 403.

---

### BSEC-B-012 — `exercise_logs.workout_log_client_id` has no FK / ownership check (Info)

**Location:** `0003_slice_b_plan.py`; `upsert_exercise_log`

**Evidence:** Column is a UUID, not `REFERENCES workout_logs`. Upsert does not verify the workout `client_id` exists for this user. Cross-tenant IDOR is still blocked by `(user_id, client_id)` on the exercise row itself. Orphans only.

**Fix (optional, Agent 13/14):** FK is awkward because the parent key is `(user_id, client_id)` not `id`. App-layer: skip unless a `WorkoutLog` exists for `(user_id, workout_log_client_id)`.

---

## Slice A residuals (do not re-open closed Highs)

From `planing/security-review-backend-slice-a.md`. **No new evidence** against A-001 (Sentry) or A-002 (OTP HMAC).

| ID | Sev | Status |
| -- | --- | ------ |
| BSEC-A-001 | High | **Closed** — Sentry scrubber |
| BSEC-A-002 | High | **Closed** — HMAC OTP |
| BSEC-A-003 | Medium | Open — in-process rate limiters |
| BSEC-A-004 | Medium | Open — `users.identifier` unique |
| BSEC-A-005 | Medium | Open — default `ENVIRONMENT=development` |
| BSEC-A-006 | Medium | Open — no RLS (extended by B-006) |
| BSEC-A-007 | Medium | Open — `/docs` public |
| BSEC-A-008 | Medium | Open — export step-up |
| BSEC-A-009 | Medium | Open — auth limiter key |
| BSEC-A-010 | Medium | Open — no pip-audit in CI |
| BSEC-A-011…A-016 | Low | Open except A-014 closed |
| T6 / T7 | Accept | Plaintext status; flagged ids on GET current |

---

## What passed (Slice B, evidence)

| Area | Evidence |
| ---- | -------- |
| Complete → plan only if cleared | `test_complete_cleared_creates_active_plan` / `test_complete_limited_does_not_insert_plan` |
| Complete idempotent | `test_complete_is_idempotent_does_not_duplicate_plan` |
| Server snapshot contents (complete path) | `_create_first_plan` keys: profile + recurring + `effective_screening_status="cleared"`; no answers |
| `plan_parity_mismatch` log has no payload | `logger.error("plan_parity_mismatch")`; `test_parity_mismatch_server_wins_log_has_no_snapshot` |
| Tenant isolation of `client_id` | Unique `(user_id, client_id)` on three tables; upsert `index_elements=["user_id", "client_id"]`; `user_id` from JWT |
| Foreign recurring id | Nulled, not 403 (`test_foreign_recurring_activity_id_is_nulled`) |
| Foreign plan id | Lookup always `TrainingPlan.user_id == user_id`; miss → skip |
| No `user_id` in sync body | `SyncPushRequest` has no such field; inner `user_id` ignored |
| LWW cannot overwrite another tenant | Conflict is per `(user_id, client_id)` |
| Skipped/replaced excluded from load | `_LOAD_EXCLUDED_OUTCOMES`; `test_skipped_and_replaced_match_empty_load`; recompute passes `outcome` |
| Export keys | `training_plans`, `plan_sessions`, `exercise_logs`; workout `plan_session_client_id`, `outcome`, `band_applied`, `source` |
| Hard delete | `ON DELETE CASCADE` from `users`; `delete_account` deletes the user row |
| Soft delete | `deleted_at` on new tables; pull returns tombstones; unique active excludes `deleted_at IS NOT NULL` |
| Blocked cannot sync | `test_blocked_user_may_export_and_delete_but_not_sync_or_coach` |
| Flag / version | `slice_b_guided_plan: True`, `FLAGS_VERSION = "2026-10-29.2"` front and back |
| SQL injection | ORM / bound parameters; migration is static DDL |
| New secrets | None. `.env` still gitignored |
| Coach | Still status-only; does not read `inputs_snapshot` |
| Engine limited path | `generate_plan` returns light-activity plan when status ≠ cleared (unused on sync — B-001) |

---

## OWASP Top 10 (2021) — Slice B

| ID | Result | Notes |
| -- | ------ | ----- |
| A01 Broken Access Control | **Fail (High)** | Tenant IDOR Pass; ActiveLimited plan write Fail (B-001, B-002); RLS still Medium (B-006 / A-006) |
| A02 Cryptographic Failures | **Fail (High)** | Snapshot JSONB can hold plaintext PAR-Q (B-003). AES-GCM envelope unchanged for screenings |
| A03 Injection | **Pass** + High mass-assignment on JSONB (filed under B-003) | Parameterized SQL |
| A04 Insecure Design | **Fail (High)** | Safety gate only on complete, not sync/re-screen |
| A05 Misconfiguration | **Fail (Medium)** | Residual A-005, A-007 |
| A06 Vulnerable Components | **Fail (process)** | A-010 |
| A07 Auth Failures | **Pass** | Unchanged Slice A |
| A08 Integrity Failures | **Partial** | Server does not regenerate (B-004) |
| A09 Logging & Monitoring | **Pass** | Parity log clean; Sentry `/sync` Low (B-008) |
| A10 SSRF | **Pass** | No user-controlled fetch |

## OWASP API Top 10 (2023)

| ID | Result | Notes |
| -- | ------ | ----- |
| API1 BOLA | **Pass** | `(user_id, client_id)` isolation; foreign plan skip / recurring null |
| API2 Broken Auth | **Pass** | Unchanged |
| API3 Property-level | **Fail (High)** | Unallowlisted snapshot + untyped `exercises` (B-003, B-005) |
| API4 Resource consumption | **Partial** | Unbounded sync JSONB (B-005); A-003 |
| API5 Function-level | **Fail (High)** | Limited users may write plans (B-001) |
| API6 Sensitive business flows | **Fail (High)** | Screening gate bypass (B-001, B-002); export step-up still A-008 |
| API7 SSRF | **Pass** | |
| API8 Misconfig | **Partial** | `/docs` A-007; 500 on CHECK B-009 |
| API9 Inventory | **Partial** | `/docs`; no new shadow routes |
| API10 Unsafe consumption | **Pass** | LLM still status only |

## ASVS L2 sample

| Chapter | Result |
| ------- | ------ |
| V2 Authentication | Pass (unchanged) |
| V3 Session | Pass (unchanged) |
| V4 Access | **Fail** — plan safety gate (B-001, B-002); RLS missing |
| V5 Validation | **Fail** — untyped sync JSON (B-003, B-005) |
| V6 Crypto | Pass for screenings; snapshot plaintext Fail if polluted |
| V7 Errors | Partial — CHECK 500 (B-009) |
| V8 Data protection | **Fail** — snapshot sink (B-003); `/sync` no-store (B-007) |
| V11 Business logic | **Fail** — gating + revoke (B-001, B-002); regenerate (B-004) |
| V13 API | Fail on property-level / function-level as above |
| V14 Config | Partial (A-005, A-007) |

---

## Remediation backlog (Slice B)

| ID | Sev | Owner | Task | Effort |
| -- | --- | ----- | ---- | ------ |
| BSEC-B-001 | High | **14** | Reject/skip `training_plans` + `plan_sessions` unless server `effective_status=cleared` (and onboarding complete) | S |
| BSEC-B-002 | High | **14** | Supersede/soft-delete active plans on limited screening and on `block_account` | S |
| BSEC-B-003 | High | **14** | Allowlist `inputs_snapshot` (or rebuild on server); never persist `answers`/`q*` | S |
| BSEC-B-004 | Medium | 14 | Regenerate with Python twin on push; server wins | M |
| BSEC-B-005 | Medium | 14 | Typed sync DTOs, size limits, 422 on weekday | M |
| BSEC-B-006 | Medium | 13 | RLS on new tables (with A-006) | L |
| BSEC-B-007 | Low | 14 | `no-store` on `/sync` | S |
| BSEC-B-008 | Low | 14 | Drop Sentry traces on `/sync`; strip `inputs_snapshot` | S |
| BSEC-B-009 | Low | 14 | Validate weekday; map IntegrityError → 422 | S |
| BSEC-B-010 | Low | 14 | Delete test asserts plan CASCADE | S |

**Must fix before merge:** B-001, B-002, B-003.

Suggested order for Agent 14: B-001 (gate writes) → B-002 (revoke on limited/block) → B-003 (allowlist snapshot). B-004 can share the regenerate helper used to ignore client `exercises`.

---

## Sign-off

**BLOCK.** Open Critical: **0**. Open High: **3** (BSEC-B-001, BSEC-B-002, BSEC-B-003). Re-invoke Agent 17 after those three are patched; retest the PoCs above. Slice A Mediums remain non-blocking.
