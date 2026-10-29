# Backend Security Review — Slice C

**Agent:** 17 (Backend Security)
**Date:** 2026-10-29
**Spec:** `planing/TRD.md` §13.2, §14.2; `.claude/references/owasp-backend-security.md`
**Method:** Static review of Slice C delta (`0004_slice_c_today`, pain sync, notification prefs) — no staging DAST
**Conformance:** OWASP ASVS 4.0 Level 2 · API Security Top 10 (2023) · Top 10 2021

---

## Gate

| | |
| --- | --- |
| **Decision** | **SHIP-WITH-MEDIUM** |
| **Retest** | 2026-10-29 — static pass only (no High retest scope) |
| **Critical open** | 0 |
| **High open** | **0** |
| **Medium (Slice C)** | 3 (C-001…C-003) |
| **Medium (residual Slice A/B)** | 8 (A-003…A-010) + 3 (B-004…B-006) — do not block |
| **Low** | 3 Slice C (C-004…C-006) + Slice A/B lows unchanged |
| **Info / accepted residual** | 2 Slice C + T6/T7 from Slice A |

No Critical or High findings in the Slice C delta. Residual Slice A/B Mediums are **mentioned only**; closed Highs **BSEC-A-001**, **BSEC-A-002**, **BSEC-B-001**, **BSEC-B-002**, **BSEC-B-003** are **not** re-opened (no new evidence).

---

## Engagement

| Field | Value |
| ----- | ----- |
| Target | Slice C delta under `back/` (`0004_slice_c_today`, `app/modules/pain/`, sync keys, notification prefs, export/delete) |
| Stack | Python 3.12, FastAPI, SQLAlchemy 2 async, PostgreSQL, Alembic, `cryptography` AESGCM |
| Data classes | **Special-category:** `pain_areas.area_ciphertext` (AES-256-GCM, AAD `pain_areas:{user_id}:{row_id}`); **health-derived plaintext:** `daily_checkins.pain_reported` (boolean only); notification toggles (non–special-category) |
| Auth | Unchanged: JWT access (`sub`) via `active_user_id` / `active_context` |
| Assumptions | Static review; evidence from `back/tests/slice_c/test_pain_sync.py` (logging test, round-trip, export, limited sync). No staging DAST. |

```
[Mobile] --TLS--> [FastAPI] --TLS--> [PostgreSQL]
                      |
                      +--> [Sentry]        (A-001 scrubber; /sync not in drop prefixes — C-004)
                      +--> [Secret manager] (HEALTH_DATA_KEYS — shared with screenings)
```

---

## Attack surface (Slice C delta)

No new public routes. Changed write/read paths:

| Method | Path | Auth | State guard | Slice C change | Sensitive? |
| ------ | ---- | ---- | ----------- | -------------- | ---------- |
| POST | `/sync/push` | JWT | `active_user_id` (onboarding / active / active_limited) | Keys `pain_areas`, `daily_checkins.pain_reported` | **Plaintext `area` on wire** → encrypted at rest |
| GET | `/sync/pull` | JWT | same | Returns `pain_areas` as **ciphertext + metadata** only | Ciphertext |
| GET | `/account/export` | JWT | blocked allowed | `pain_areas[]` with **decrypted `area`** (owner) | Special-category |
| DELETE | `/account` | JWT | blocked allowed | CASCADE includes `pain_areas` | Hard delete |
| GET/PUT | `/notifications/preferences` | JWT | not blocked | New toggles: session / food / proposal / red / green band | Prefs only |

`GET /config/flags`: `slice_c_today_v2` default **True** (`back/app/modules/config/flags.py`).

No endpoint accepts a client-supplied `user_id`. Pain objects are keyed by `client_id` inside the sync batch (same pattern as Slice B).

---

## Hunt results (requested)

| # | Hunt | Result |
| - | ---- | ------ |
| 1 | **IDOR** — JWT `sub`; `(user_id, client_id)` isolation; cross-tenant swap | **Pass.** `upsert_pain_area` always binds `user_id` from JWT; conflict target is `(user_id, client_id)`. No REST path id. Foreign `client_id` on another tenant creates a **new** row under the caller, not a read of victim data. |
| 2 | **Plaintext area in logs** | **Pass.** `test_pain_push_does_not_log_plaintext_area` asserts structlog capture never contains the pushed `area` string. Export audit line unchanged (user id only). |
| 3 | **PAR-Q in wrong table** (plaintext JSONB sink) | **Pass.** Pain anatomy ids are stored only in `area_ciphertext` via `encrypt_json({"area": ...})`. Sync **does not** persist client `area_ciphertext` or arbitrary JSONB. Contrast with closed **BSEC-B-003** (`inputs_snapshot`). |
| 4 | **Limited user pushing strength via pain** | **N/A / Pass.** `plan_writes_allowed` is unchanged; pain sync does not gate plan writes. Limited users **may** sync pain (by design — `test_active_limited_user_can_sync_pain`); they still cannot persist active strength plans (B-001 closed). |
| 5 | **AuthZ JWT `sub`** | **Pass.** Sync and notification prefs use `Depends(active_user_id)` → `decode_access` + live user row. Blocked users cannot sync pain (same 403 as Slice B). |
| 6 | **Special-category handling vs `health_screenings`** | **Pass** with same residuals as screenings: shared `encrypt_json` / `decrypt_json`, table-specific AAD, pull/export split (ciphertext on pull, decrypt on export only), model docstring forbids logging decrypted ids. `pain_reported` is intentional plaintext yes/no (TRD §13.2). |
| 7 | **Client ciphertext bypass on push** | **Pass.** Push path encrypts only from plaintext `area` on insert/update; client-supplied `area_ciphertext` field is ignored. Updates without `area` leave blob unchanged (LWW metadata). |
| 8 | **TRD §14.2** | See checklist below. |

---

## TRD §14.2 control checklist

| # | Control | Result |
| - | ------- | ------ |
| 1 | AuthZ by JWT `sub`; foreign ids → 404; deleted → 401; blocked allow-list | **Pass** — pain sync uses JWT `sub`; blocked → 403 on sync. |
| 2 | Server-enforced onboarding order | **Pass** (unchanged). |
| 3 | `/auth/start` uniform | **Pass** (Slice A residual Info A-018). |
| 4 | Consent only via `/onboarding/consent` | **Pass** (unchanged). |
| 5 | Logging hygiene | **Pass** for pain push (test). **Partial:** `/sync` 422 may echo `input` including `area` (A-016); Sentry `/sync` traces (C-004 / B-008). |
| 6 | `HEALTH_DATA_KEYS` startup check | **Pass** (unchanged). Residual A-005. |
| 7 | CORS | **Pass** (unchanged). |
| 8 | Rate limits | **Pass** with Medium at scale (A-003). Sync batch unbounded (C-003 / B-005). |
| 9 | Export owner-only, `no-store`, audit without content | **Pass** for pain decrypt on export. `/sync` still missing `no-store` (C-005 / B-007). |
| 10 | PostHog / Ley 1581 | **Info** — legal copy. |
| 11 | Cron secret | **Pass** (unchanged). |

---

## Findings

Findings ordered by severity. Slice C IDs use prefix **BSEC-C-**.

---

### BSEC-C-001 — Granular band-alert toggles stored but not enforced by scheduler (Medium)

**OWASP Top 10:** A04:2021 Insecure Design
**OWASP API:** API3:2023 Broken Object Property Level Authorization
**ASVS:** V11.1.1, V13.2.2
**TRD:** §13.2 — `red_band_alert_enabled`, `green_band_alert_enabled` on `notification_preferences`
**Location:** `back/app/modules/notifications/scheduler.py` `schedule_band_alert_if_needed` (lines 66–68); `back/app/api/router.py` PUT prefs (persists new fields)

**Evidence:**
- Migration `0004_slice_c_today` and GET/PUT `/notifications/preferences` expose and persist `red_band_alert_enabled` and `green_band_alert_enabled` (`test_notification_preferences_slice_c_fields`).
- `schedule_band_alert_if_needed` gates **only** on legacy `prefs.band_alerts_enabled`. It never reads `red_band_alert_enabled` or `green_band_alert_enabled`.
- User sets `red_band_alert_enabled: false` via PUT while legacy `band_alerts_enabled` remains true (default) → red band jobs still schedule after recovery recompute.

**Impact:** User-facing consent for notification granularity is bypassed for band alerts. Not cross-tenant IDOR; preference integrity / Ley 1581 proportionality for push content.

**Fix (Agent 14):** In `schedule_band_alert_if_needed`, require `(band == red and prefs.red_band_alert_enabled)` or `(band == green and prefs.green_band_alert_enabled)`; optionally treat legacy `band_alerts_enabled` as master OR migrate to AND with granular flags. Wire `session_reminder_enabled` / `food_reminder_enabled` / `proposal_ready_enabled` when those job kinds land (see C-008 Info).

**Retest:** PUT `red_band_alert_enabled=false` → recovery red band does not enqueue `band_red_rest`; green unchanged when its toggle true.

---

### BSEC-C-002 — `pain_areas` has no Postgres RLS (Medium; extends A-006 / B-006)

**OWASP Top 10:** A01:2021 Broken Access Control
**ASVS:** V1.4.2, V4.1.1
**Location:** `back/alembic/versions/0004_slice_c_today.py`; `back/app/db/models.py` `PainArea`

**Evidence:** New table has FK `ON DELETE CASCADE`, unique `(user_id, client_id)`, pull index. No `ENABLE ROW LEVEL SECURITY`. App queries reviewed on this delta filter `PainArea.user_id == user_id` (sync push/pull, export).

**Impact:** One missed `WHERE` or future raw SQL exposes all tenants’ pain ciphertext (and metadata dates). Ciphertext needs keys to read, but special-category metadata still matters.

**Fix (Agent 13):** RLS policy with session GUC as under A-006, including `pain_areas`.

**Retest:** SQL as app role without GUC → 0 rows on `pain_areas`.

---

### BSEC-C-003 — Unbounded untyped `pain_areas` sync records (Medium; extends B-005)

**OWASP API:** API4:2023 Unrestricted Resource Consumption / API3:2023
**ASVS:** V5.1.1, V13.1.3
**Location:** `SyncPushRequest.pain_areas: list[dict[str, Any]]`; `upsert_pain_area`

**Evidence:** Inner records are untyped dicts. No max list length, no max length on `area` string before encryption, no Pydantic `extra=forbid` on pain DTO. A stolen access token can push many rows or megabyte `area` strings (encrypted, but stored in BYTEA and included in export/pull).

**Impact:** DB / backup / export / pull bloat; not tenant IDOR.

**Fix (Agent 14):** Typed pain push model (allowlisted area id enum per product), max items per push, max plaintext length, 422 before encrypt.

**Retest:** 10k pain rows or 1MB `area` → 422.

---

### BSEC-C-004 — Sentry: no `area` strip key; `/sync` traces still sampled (Low; extends B-008)

**OWASP Top 10:** A09:2021
**ASVS:** V7.4.1, V8.3.4
**Location:** `back/app/shared/sentry.py` `STRIP_KEYS`, `SENSITIVE_PREFIXES`

**Evidence:** A-001 remains closed (no bodies, no locals). `STRIP_KEYS` has no `area`. `/api/v1/sync` is not in `SENSITIVE_PREFIXES`. Pain push sends plaintext `area` in the HTTP body (necessary for server encrypt); if a future log or Sentry regression captures request data on sync, pain ids could ship.

**Impact:** Low while `max_request_body_size="never"` and scrubber hold. Becomes High if request bodies or locals return on `/sync/push`.

**Fix (Agent 14):** Add `area` to `STRIP_KEYS`; add `/api/v1/sync` to drop-transaction prefixes (same as B-008).

**Retest:** Forced error on pain push → scrubbed event has no `area` value; sync transaction dropped.

---

### BSEC-C-005 — `Cache-Control: no-store` still misses `/sync` (Low; extends B-007)

**OWASP Top 10:** A04:2021
**ASVS:** V8.2.1
**Location:** `back/app/api/handlers.py` `_NO_STORE_PREFIXES`

**Evidence:** Pull now includes base64 `area_ciphertext` and `pain_reported` on check-ins. Mobile clients usually skip shared HTTP caches.

**Fix (Agent 14):** Add `/api/v1/sync` to `_NO_STORE_PREFIXES`.

**Retest:** `GET /sync/pull` → `Cache-Control: no-store`.

---

### BSEC-C-006 — Account-delete test does not assert `pain_areas` CASCADE (Low; extends B-010)

**ASVS:** V8.3.2
**Location:** `back/tests/account/test_export_delete.py`; migration FK `pain_areas.user_id → users.id ON DELETE CASCADE`

**Evidence:** Export test asserts `"pain_areas"` key present. Delete test counts screenings and activities only. Schema CASCADE is correct statically.

**Fix (Agent 14):** After delete, assert 0 `pain_areas` for user id.

**Retest:** User with pain row → delete → 0 pain rows.

---

### BSEC-C-007 — `daily_checkins.pain_reported` plaintext boolean (Info — Accept)

**TRD:** §13.2 — plaintext yes/no only
**Why acceptable:** Same class as T6 status fields — routing and recovery inputs need a cheap flag without decrypting `pain_areas`. Not an anatomy id; owner-only via sync/export; no analytics path in this delta.

**Conditions:** Do not log with identifiers; do not send to LLM as a location id; keep separate from encrypted `area`.

---

### BSEC-C-008 — Session / food / proposal toggles persisted but no scheduler wiring yet (Info)

**TRD:** §13.2 — session reminders on `plan_sessions.scheduled_on`; food / proposal in later steps
**Evidence:** Columns exist with defaults; GET/PUT and export include them. No Slice C backend job reads them (band path is the exception — see C-001).

**Impact:** None until reminder kinds ship; track so prefs are enforced when jobs are added.

---

## Slice A / B residuals (do not re-open closed Highs)

From `planing/security-review-backend-slice-a.md` and `planing/security-review-backend-slice-b.md`.

| ID | Sev | Status |
| -- | --- | --- |
| BSEC-A-001, A-002 | High | **Closed** — not re-opened |
| BSEC-B-001, B-002, B-003 | High | **Closed** — not re-opened |
| BSEC-A-003…A-010 | Medium | Open |
| BSEC-B-004…B-006 | Medium | Open |
| T6 / T7 | Accept | Plaintext screening status; flagged ids on GET current |

---

## What passed (Slice C, evidence)

| Area | Evidence |
| ---- | -------- |
| Encrypt on push | `encrypt_area` → `encrypt_json` with AAD `pain_areas:{user_id}:{row_id}`; `test_encrypt_area_uses_test_provider`, `test_pain_areas_aad_format` |
| Pull never returns plaintext `area` | `pain_row_to_pull`; `test_push_pull_pain_areas_round_trip` asserts no `area` key |
| Export decrypt owner-only | JWT on `GET /account/export`; `_pain_export` → `decrypt_area`; `test_export_includes_decrypted_pain_areas` |
| Wrong AAD / row binding | Row `id` fixed before first encrypt; decrypt uses `row.user_id` + `row.id` |
| No client `area_ciphertext` persist | `upsert_pain_area` only reads `area` string |
| Tenant isolation | Unique `(user_id, client_id)`; upsert WHERE `user_id` from JWT |
| LWW | Skip when `existing.updated_at > incoming_updated` |
| Check-in `pain_reported` sync | `upsert_checkin`; `test_checkin_sync_includes_pain_reported` |
| Limited user pain sync | Allowed; does not bypass plan gate — `test_active_limited_user_can_sync_pain` |
| Export/delete completeness | `build_export` includes `pain_areas`; export test key list; CASCADE on `users` |
| Notification prefs authZ | GET/PUT by `user_id` PK from JWT |
| Logging | `test_pain_push_does_not_log_plaintext_area` |
| SQL injection | ORM / bound parameters on migration DDL static |
| PAR-Q not in pain table plaintext | Only AES-GCM BYTEA; answers remain in `health_screenings.answers_ciphertext` |
| Coach / LLM | Unchanged — status-only grounding; no pain area ids in prompts |

---

## OWASP Top 10 (2021) — Slice C delta

| ID | Result | Notes |
| -- | ------ | ----- |
| A01 Broken Access Control | **Pass** with Medium residual | IDOR Pass; RLS C-002 |
| A02 Cryptographic Failures | **Pass** | Pain uses same envelope as screenings; export decrypt owner-only |
| A03 Injection | **Pass** | Parameterized SQL |
| A04 Insecure Design | **Partial (Medium)** | Band pref bypass C-001 |
| A05 Misconfiguration | **Fail (Medium)** | Residual A-005, A-007 |
| A06 Vulnerable Components | **Fail (process)** | A-010 |
| A07 Auth Failures | **Pass** | Unchanged |
| A08 Integrity Failures | **Partial** | Untyped sync C-003 |
| A09 Logging & Monitoring | **Pass** with Low | Pain log test Pass; Sentry C-004 |
| A10 SSRF | **Pass** | |

## OWASP API Top 10 (2023)

| ID | Result | Notes |
| -- | ------ | ----- |
| API1 BOLA | **Pass** | JWT-scoped pain rows |
| API2 Broken Auth | **Pass** | Unchanged |
| API3 Property-level | **Partial** | Band toggles C-001; untyped pain push C-003 |
| API4 Resource consumption | **Partial** | C-003; A-003 |
| API5 Function-level | **Pass** | Plan gate unchanged (B-001 closed) |
| API6 Sensitive business flows | **Partial** | Export step-up A-008 |
| API7 SSRF | **Pass** | |
| API8 Misconfig | **Partial** | A-007; C-005 |
| API9 Inventory | **Partial** | `/docs` A-007 |
| API10 Unsafe consumption | **Pass** | |

## ASVS L2 sample

| Chapter | Result |
| ------- | ------ |
| V4 Access | Pass at app layer for pain; RLS missing C-002 |
| V5 Validation | **Partial** — pain sync untyped C-003 |
| V6 Crypto | **Pass** for pain at rest |
| V8 Data protection | **Pass** pull minimization; export step-up A-008 |
| V11 Business logic | **Partial** — band prefs C-001 |
| V13 API | Pass authZ on prefs and sync |

---

## Remediation backlog (Slice C)

| ID | Sev | Owner | Task | Effort |
| -- | --- | ----- | ---- | ------ |
| BSEC-C-001 | Medium | 14 | Wire `red_` / `green_band_alert_enabled` in `schedule_band_alert_if_needed` | S |
| BSEC-C-002 | Medium | 13 | RLS on `pain_areas` (with A-006) | L |
| BSEC-C-003 | Medium | 14 | Typed pain DTOs, size limits | M |
| BSEC-C-004 | Low | 14 | Sentry `area` + drop `/sync` traces | S |
| BSEC-C-005 | Low | 14 | `no-store` on `/sync` | S |
| BSEC-C-006 | Low | 14 | Delete test asserts pain CASCADE | S |

**Must fix before merge:** none (no open High/Critical). Next non-blocking: C-001, C-003, C-002 (and Slice A/B Mediums).

---

## Sign-off

**SHIP-WITH-MEDIUM.** Open Critical: **0**. Open High: **0**. Path: `planing/security-review-backend-slice-c.md`.

Re-invoke Agent 17 if pain encryption, sync shape, band-alert scheduling, or export/delete behavior changes again.
