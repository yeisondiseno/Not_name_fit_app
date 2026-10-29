# Backend Security Review — Slice D + E (delta)

**Agent:** 17 (Backend Security)  
**Date:** 2026-10-29  
**Spec:** `planing/TRD.md` §13.3, §13.4, §14.2; `.claude/references/owasp-backend-security.md`  
**Method:** Static review of Slice D (`0005_slice_d_food`, guardrails, anchors, body-weight sync) and Slice E (`0006_slice_e_proposals`, proposal API, export extensions) — no staging DAST  
**Conformance:** OWASP ASVS 4.0 Level 2 · API Security Top 10 (2023) · Top 10 2021

---

## Gate

| | |
| --- | --- |
| **Decision** | **SHIP-WITH-MEDIUM** |
| **Retest** | 2026-10-29 — static pass only (no High retest scope in this delta) |
| **Critical open** | 0 |
| **High open** | **0** |
| **Medium (Slice D)** | 3 (D-001…D-003) |
| **Medium (Slice E)** | 4 (E-001…E-004) |
| **Medium (residual Slice A/B/C)** | A-003…A-010, B-004…B-006, C-001…C-003 — do not block |
| **Low (Slice D+E)** | 2 (D-004, E-005) |
| **Info** | 3 (D-005…D-007) |

No Critical or High findings in the Slice D+E delta. Closed Highs **BSEC-A-001**, **BSEC-A-002**, **BSEC-B-001**, **BSEC-B-002**, **BSEC-B-003** are **not** re-opened (no new evidence).

---

## Engagement

| Field | Value |
| ----- | ----- |
| Target | `back/alembic/versions/0005_slice_d_food.py`, `0006_slice_e_proposals.py`; `app/modules/nutrition/` (guardrails, `compute_anchors`); `app/modules/logs/sync_service.py` (`body_weight_logs`); `app/modules/proposals/`; `app/modules/account/service.py` (`build_export` extensions) |
| Stack | Python 3.12, FastAPI, SQLAlchemy 2 async, PostgreSQL, Alembic, `cryptography` AES-256-GCM |
| Data classes | **Special-category:** `user_profiles.guardrail_reason_ciphertext` (AES-256-GCM, AAD `user_profiles:{user_id}:guardrail`); **personal health:** `body_weight_logs.weight_kg` (plaintext at rest, sync + export); **plan metadata:** `plan_proposals.diff` / `reason_params` (JSONB, owner-scoped) |
| Auth | Unchanged: JWT access (`sub`) via `active_user_id` / `active_context`; proposals gated by `slice_e_coach_proposals` flag |
| Assumptions | Evidence from `back/tests/slice_d/*`, `back/tests/slice_e/test_proposals_api.py`, `back/tests/migrations/test_0005.py`, `test_0006.py`, `back/tests/nutrition/test_parity.py`, `back/tests/proposals/test_validate_parity.py`. No dynamic IDOR fuzz on staging. |

```
[Mobile] --TLS--> [FastAPI] --TLS--> [PostgreSQL]
                      |
                      +--> [HEALTH_DATA_KEYS]  guardrail + screenings (unchanged A-005 residual)
                      +--> [Export] owner-only decrypt for guardrail_reason
```

---

## Attack surface (Slice D + E delta)

| Method | Path | Auth | State guard | Change | Sensitive? |
| ------ | ---- | ---- | ----------- | ------ | ---------- |
| POST | `/sync/push` | JWT | `active_user_id` | Key `body_weight_logs` | Weight (plaintext) |
| GET | `/sync/pull` | JWT | same | Returns `body_weight_logs` | Weight |
| POST | `/health-screenings` | JWT | not blocked | Obstetric path → `apply_obstetric_weight_lock` | Guardrail blob |
| PATCH | `/profile` (v2) | JWT | not blocked | Rejects `weight_tracking_enabled: true` when locked | Guardrail state |
| POST | `/proposals/requests` | JWT | not blocked + feature flag | Server-built diff only | Plan diff |
| GET | `/proposals` | JWT | same | Lists owner proposals (excludes `rejected_invalid`) | Plan diff |
| POST | `/proposals/{id}/decision` | JWT | same | Accept → new plan version | Plan mutation |
| GET | `/account/export` | JWT | blocked allowed | `body_weight_logs`, `plan_proposals`, decrypted `guardrail_reason` | Owner archive |
| DELETE | `/account` | JWT | blocked allowed | CASCADE via `users.id` on new FKs | Hard delete |

`GET /config/flags`: `slice_d_food_anchors` and `slice_e_coach_proposals` default **True** in `back/app/modules/config/flags.py` (`FLAGS_VERSION` `2026-10-29.4`).

No endpoint accepts a client-supplied `user_id`. Proposal REST id is `proposal_id`; service enforces `row.user_id == user_id` → **404** on cross-tenant access.

---

## Hunt results (requested scope)

| # | Hunt | Result |
| - | ---- | ------ |
| 1 | **`body_weight_logs` IDOR / tenant isolation** | **Pass.** `upsert_body_weight` binds `user_id` from JWT; conflict on `(user_id, client_id)`; pull filters `BodyWeightLog.user_id == user_id`. |
| 2 | **Guardrail encrypt (obstetric lock)** | **Pass** for crypto and API minimization. `encrypt_json` + `user_profile_guardrail_aad`; DB `guardrail_envelope` pair constraint; profile GET omits ciphertext; only `build_export` decrypts for owner. PUT blocks re-enabling tracking when locked. **Gap:** sync still accepts weight rows when locked (D-001). |
| 3 | **`compute_anchors` (pure rules)** | **Pass.** No I/O, no auth surface; parity tests in `test_parity.py`. Guardrail outputs (`weight_tracking_allowed`, `weight_rate_hidden`) are derived flags only — not persisted by this function. |
| 4 | **Proposals API — validate / accept** | **Pass** for IDOR and diff injection on current API: diffs are built server-side in `build_diff_for_reason`; structural `validate_diff_document` + `apply_diff` before pending. Accept checks `plan.user_id`, `base_plan_version`, re-applies diff. **Gaps:** no explicit `plan_writes_allowed` on accept (E-001); TRD §13.4 safety rules (volume, equipment, pain) not implemented (E-002). |
| 5 | **Export (D+E tables + guardrail)** | **Pass** for owner-only JWT, `Cache-Control: no-store`, audit log without payload (`account_export` user id only). Export decrypts guardrail envelope for portability (TRD §8). **Gap:** export integration test key list omits new sections (D-004). |
| 6 | **AuthZ JWT `sub`** | **Pass** on all new paths. Blocked users cannot sync or call proposals (`active_context`); may still export/delete (by design). |
| 7 | **Logging / special-category guardrail** | **Pass.** No code path logs decrypted guardrail or ciphertext. Guardrail plaintext is `{"v":"1","reason":"obstetric"}` — low sensitivity but still encrypted at rest. |
| 8 | **TRD §14.2** | See checklist below. |

---

## TRD §14.2 control checklist (delta-relevant)

| # | Control | Result |
| - | ------- | ------ |
| 1 | AuthZ by JWT `sub`; foreign ids → 404 | **Pass** — proposals; sync uses client_id under tenant. |
| 2 | Server-enforced onboarding order | **Pass** (unchanged). |
| 5 | Logging hygiene | **Pass** for guardrail (no decrypt in logs). Residual: `/sync` 422 may echo raw records (A-016); Sentry `/sync` (B-008 / C-004). |
| 6 | `HEALTH_DATA_KEYS` startup check | **Pass** (unchanged). Residual A-005. |
| 8 | Rate limits | **Pass** with Medium at scale (A-003). Unbounded sync lists (D-003 / B-005). Export rate limit unchanged. |
| 9 | Export owner-only, `no-store`, audit without content | **Pass** for guardrail decrypt and weight/proposal payloads. `/sync` still missing `no-store` (B-007 / C-005). |
| — | Disordered-eating / obstetric guardrails (§13.3) | **Partial** — lock + encrypt on screening; profile PUT enforced; **server does not reject `body_weight_logs` push when locked** (D-001). |

---

## Findings

Ordered by severity. Slice D IDs: **BSEC-D-***, Slice E: **BSEC-E-***.

---

### BSEC-D-001 — `body_weight_logs` sync not gated by weight-tracking lock (Medium)

**OWASP Top 10:** A04:2021 Insecure Design  
**OWASP API:** API6:2023 Unrestricted Access to Sensitive Business Flows  
**ASVS:** V11.1.1, V8.2.1  
**TRD:** §13.3 obstetric / FR-D07 guardrails (never behind feature flags)  
**Location:** `back/app/modules/logs/sync_service.py` `apply_push` → `upsert_body_weight` (lines 531–532, 225–248); contrast `back/app/modules/profile/service.py` `apply_profile_values` (lines 114–120)

**Evidence:**
- Obstetric screening sets `weight_tracking_locked_at`, disables tracking, writes encrypted guardrail (`apply_obstetric_weight_lock`; `test_obstetric_screening_locks_weight_tracking`).
- Profile API rejects `weight_tracking_enabled: true` when locked.
- `/sync/push` accepts `body_weight_logs` with no read of `weight_tracking_locked_at` or `weight_tracking_enabled`.

**Impact:** Client UI may hide weight entry, but a modified client or stale offline queue can still persist weight history on the server after obstetric lock — undermines the guardrail intent and retention story for weight data (not cross-tenant IDOR).

**Fix (Agent 14):** In `upsert_body_weight` or `apply_push`, skip or reject pushes when `profile.weight_tracking_locked_at IS NOT NULL` (and optionally when tracking disabled). Return structured error or silent skip consistent with plan LWW patterns.

**Retest:** After obstetric lock, POST body weight → 422 or no row; cleared user unchanged.

---

### BSEC-D-002 — `body_weight_logs` has no Postgres RLS (Medium; extends B-006 / C-002)

**OWASP Top 10:** A01:2021 Broken Access Control  
**ASVS:** V1.4.2, V4.1.1  
**Location:** `back/alembic/versions/0005_slice_d_food.py`; `back/app/db/models.py` `BodyWeightLog`

**Evidence:** Table has FK `ON DELETE CASCADE`, uniqueness indexes, CHECK on `weight_kg`. No `ENABLE ROW LEVEL SECURITY`. App queries filter `user_id` on sync and export.

**Impact:** One missed `WHERE` in future code exposes all tenants’ weight logs.

**Fix (Agent 13):** RLS with session GUC (same program as A-006), include `body_weight_logs`.

**Retest:** SQL as app role without GUC → 0 rows.

---

### BSEC-D-003 — Unbounded untyped `body_weight_logs` sync records (Medium; extends B-005 / C-003)

**OWASP API:** API4:2023 Unrestricted Resource Consumption  
**ASVS:** V5.1.1, V13.1.3  
**Location:** `SyncPushRequest.body_weight_logs: list[dict[str, Any]]`; `upsert_body_weight`

**Evidence:** No max list length; no Pydantic DTO with bounds before INSERT. DB rejects out-of-range `weight_kg` (30–250) at commit time; invalid types may 500. Stolen token can bulk-insert rows.

**Impact:** Storage / backup / export / pull bloat; not IDOR.

**Fix (Agent 14):** Typed model (`weight_kg`, dates, UUIDs), cap batch size, validate before execute.

**Retest:** Push >N rows or invalid type → 422 with stable code.

---

### BSEC-E-001 — Proposal accept/create omit explicit `plan_writes_allowed` (Medium)

**Status:** **closed** (2026-10-29) — `create_proposal_request` and accept path in `decide_proposal` call `plan_writes_allowed`; test `test_proposal_request_forbidden_when_plan_writes_blocked`.

**OWASP Top 10:** A01:2021 Broken Access Control  
**ASVS:** V4.1.5  
**Location:** `back/app/modules/proposals/service.py` `create_proposal_request`, `decide_proposal` → `_apply_accepted_plan`

**Evidence:**
- Plan sync uses `plan_writes_allowed` (cleared + onboarding complete + not blocked) — **BSEC-B-001 closed**.
- Proposal accept calls `supersede_active_plans` + `insert_plan_rows` without calling `plan_writes_allowed`.
- Today, `active_limited` users have plans superseded on limited screening (B-002), so exploit path is narrow; race or future state machine changes could allow plan mutation without the same gate as sync.

**Impact:** Defense-in-depth gap; potential inconsistent plan mutation policy vs `/sync/push`.

**Fix (Agent 14):** Guard `create_proposal_request` and accept branch with `plan_writes_allowed`; return 403/`account_state_not_allowed` when false.

**Retest:** ActiveLimited (or non-cleared) with edge-case active plan cannot accept.

---

### BSEC-E-002 — TRD §13.4 safety validator not implemented (Medium)

**Status:** **closed** (2026-10-29) — `validate_applied_plan` in `back/app/modules/proposals/domain/safety.py` (TS twin `front/src/plan/validateProposalSafety.ts`); wired on proposal create/accept; fixtures in `rulesets/proposals/safety_fixtures/`.

**OWASP Top 10:** A04:2021 Insecure Design  
**ASVS:** V11.1.1, V13.2.2  
**TRD:** §13.4 — weekly sets per muscle, equipment, pain areas, session minutes, version match  
**Location:** `back/app/modules/proposals/domain/validate.py`; `apply_diff.py`

**Evidence:** Validator allows ops and numeric bounds only (`ALLOWED_OPS`, sets 1–3, deload factor). No template/equipment/pain/muscle-volume checks documented in TRD. **Mitigating:** `POST /proposals/requests` does not accept client-supplied diffs — only `reason_key` in `SUPPORTED_REASONS` with server-built diffs.

**Impact:** Not exploitable for arbitrary diff injection on current endpoints; blocks safe introduction of LLM/client-supplied diffs and weakens parity with TRD acceptance criteria.

**Fix (Agent 14):** Implement TRD checks in validator (or post-`apply_diff` plan audit) before `pending`; share fixtures with TS.

**Retest:** Fixture diffs that violate volume/pain rules → `rejected_invalid`.

---

### BSEC-E-003 — `plan_proposals` has no Postgres RLS (Medium; extends B-006)

**OWASP Top 10:** A01:2021 Broken Access Control  
**ASVS:** V1.4.2, V4.1.1  
**Location:** `back/alembic/versions/0006_slice_e_proposals.py`; `PlanProposal` model

**Evidence:** FK to `users` / `training_plans`, partial unique pending per user. App filters `PlanProposal.user_id == user_id`. No RLS.

**Impact:** Missed filter leaks proposal diffs across tenants.

**Fix (Agent 13):** RLS policy with session GUC.

**Retest:** App role without GUC → 0 rows.

---

### BSEC-E-004 — Unbounded `reason_params` on proposal request (Medium)

**OWASP API:** API4:2023 Unrestricted Resource Consumption  
**ASVS:** V5.1.1  
**Location:** `ProposalRequestBody.reason_params`; `PlanProposal.reason_params` JSONB

**Evidence:** `dict[str, Any]` with no max keys/size; stored on create (currently ignored by `build_diff_for_reason` except `_ = reason_params`).

**Impact:** JSONB bloat via authenticated user; not IDOR.

**Fix (Agent 14):** Strict schema per `reason_key`, size limits, `extra=forbid`.

**Retest:** Oversized `reason_params` → 422.

---

### BSEC-D-004 — Export test does not assert `body_weight_logs` / `plan_proposals` / guardrail fields (Low; extends B-010 / C-006)

**Location:** `back/tests/account/test_export_delete.py` `test_export_contains_decrypted_answers_and_no_store` key tuple

**Evidence:** `build_export` emits `body_weight_logs`, `plan_proposals`, `weight_tracking_locked_at`, `guardrail_reason`; test `for key in (...)` omits them.

**Fix (Agent 14):** Extend export test after D/E fixtures pushed or screening obstetric path.

---

### BSEC-E-005 — No automated IDOR test for proposal decision (Low)

**Location:** `back/tests/slice_e/test_proposals_api.py`

**Evidence:** Happy path only; no second-user swap on `POST /proposals/{id}/decision`.

**Fix (Agent 14):** Two-user test expecting 404.

---

### BSEC-D-005 — `UserProfile` guardrail columns lack model docstring (Info)

**Location:** `back/app/db/models.py` `UserProfile` vs `PainArea` docstring pattern

**Impact:** Developer hygiene only; encryption behavior matches screenings pattern.

---

### BSEC-D-006 — `compute_anchors` / ruleset loading (Info — Pass)

**Location:** `back/app/modules/nutrition/domain/anchors.py`; `rulesets/nutrition/anchors`

**Evidence:** Ruleset loaded from packaged JSON, not user input; parity tests gate regressions.

---

### BSEC-D-007 — Feature flag default `slice_e_coach_proposals: True` vs TRD §11 `false` (Info)

**Location:** `back/app/modules/config/flags.py`; mirror in `front/src/flags/defaults.ts`

**Evidence:** Proposals enabled by default in repo; production should override via env if TRD default is required pre-launch.

---

## Residual (prior slices — do not block)

| ID | Sev | Status |
| -- | --- | ------ |
| BSEC-A-001, A-002 | High | **Closed** |
| BSEC-B-001, B-002, B-003 | High | **Closed** |
| BSEC-A-003…A-010 | Medium | Open |
| BSEC-B-004…B-006 | Medium | Open |
| BSEC-C-001…C-003 | Medium | Open |

---

## OWASP matrices (Slice D+E delta)

### Top 10 2021 (delta touchpoints)

| Risk | Result |
| ---- | ------ |
| A01 Broken access control | **Partial** — app-layer pass; RLS missing D-002, E-003; E-001 defense gap |
| A02 Cryptographic failures | **Pass** — guardrail AES-GCM + AAD |
| A03 Injection | **Pass** — parameterized ORM; no raw SQL in delta |
| A04 Insecure design | **Partial** — D-001, E-002 |
| A05 Misconfiguration | **Pass** with Info D-007 |
| A09 Logging | **Pass** for guardrail; sync residuals unchanged |

### API Security Top 10 (2023)

| Risk | Result |
| ---- | ------ |
| API1 BOLA | **Pass** — proposals + sync tenant-bound |
| API4 Resource consumption | **Partial** — D-003, E-004 |
| API5 BFLA | **Pass** — no admin routes |
| API6 Sensitive business flows | **Partial** — D-001 weight after lock |
| API8 Misconfiguration | **Partial** — flag default Info |

---

## Remediation backlog (Slice D+E)

| ID | Sev | Owner | Task | Effort |
| -- | --- | ----- | ---- | ------ |
| BSEC-D-001 | Medium | 14 | Gate or reject `body_weight_logs` when tracking locked | S |
| BSEC-D-002 | Medium | 13 | RLS on `body_weight_logs` | L |
| BSEC-D-003 | Medium | 14 | Typed sync DTO + limits | M |
| BSEC-E-001 | Medium | 14 | `plan_writes_allowed` on proposal create/accept | S |
| BSEC-E-002 | Medium | 14 | TRD safety validator | L |
| BSEC-E-003 | Medium | 13 | RLS on `plan_proposals` | L |
| BSEC-E-004 | Medium | 14 | Bound `reason_params` | S |
| BSEC-D-004 | Low | 14 | Export test keys for D/E | S |
| BSEC-E-005 | Low | 14 | Proposal IDOR regression test | S |

**Must fix before merge (Agent 17 gate):** none — **0 Critical, 0 High open.**

Priority Mediums for product alignment: **D-001** (guardrail), **E-001** (plan gate parity), **E-002** (before LLM diffs).

---

## Sign-off

**SHIP-WITH-MEDIUM.** Open Critical: **0**. Open High: **0**. Canonical path: `planing/security-review-backend-slice-d-e.md`.

Re-invoke Agent 17 if obstetric guardrail enforcement, body-weight sync shape, proposal validator/safety rules, accept authorization, or export/delete behavior for D/E tables changes again.
