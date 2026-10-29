# Backend Security Audit Report — Slice D + E (latest delta)

**Canonical write-up:** [`planing/security-review-backend-slice-d-e.md`](../../planing/security-review-backend-slice-d-e.md)

**Date:** 2026-10-29  
**Scope:** Agent 13 migrations `0005_slice_d_food`, `0006_slice_e_proposals` + Agent 14 body-weight sync, guardrail encrypt, anchors, proposals API, export  
**Method:** Static review (no staging DAST)  
**Gate:** **SHIP-WITH-MEDIUM** — 0 Critical, **0 High** open

Prior slices: [`planing/security-review-backend-slice-c.md`](../../planing/security-review-backend-slice-c.md), [`planing/security-review-backend-slice-b.md`](../../planing/security-review-backend-slice-b.md), [`planing/security-review-backend-slice-a.md`](../../planing/security-review-backend-slice-a.md).

---

# Backend Security Audit Report — Slice B (archive)

**Canonical write-up:** [`planing/security-review-backend-slice-b.md`](../../planing/security-review-backend-slice-b.md)

**Date:** 2026-10-29 (retest of B-001 / B-002 / B-003)
**Scope:** Agent 13 migration `0003_slice_b_plan` + Agent 14 Slice B plan API
**Method:** Static review + retest of High patches (allowlist unit test passed; DB-backed gate tests blocked here by local Alembic stamp `0002_sleep_module`)
**Gate:** **SHIP-WITH-MEDIUM** — 0 Critical, **0 High** open, Mediums remain

Slice A canonical: [`planing/security-review-backend-slice-a.md`](../../planing/security-review-backend-slice-a.md) (SHIP-WITH-MEDIUM; A-001/A-002 remain closed).

## Counts (Slice B delta)

| Critical | High | Medium | Low | Info |
| -------- | ---- | ------ | --- | ---- |
| 0 | 0 | 3 new (+ 8 residual A-003…A-010) | 4 | 3 |

## High retest (closed)

### BSEC-B-001 — ActiveLimited sync plan write — **Closed**

`plan_writes_allowed` requires onboarding complete + server `effective_screening_status == cleared`. `upsert_plan` / `upsert_plan_session` silent-skip otherwise. Pull hides `status=active` when the gate is closed.

### BSEC-B-002 — Limited/blocked does not revoke plan — **Closed**

`supersede_active_plans` on post-complete limited `submit_screening` and on `block_account`. Rows kept as superseded for export.

### BSEC-B-003 — Unallowlisted `inputs_snapshot` — **Closed**

Allowlist in `back/app/modules/plan/snapshot.py`. Sync rebuilds from profile + activities and overwrites screening from DB. `test_allowlist_drops_parq_and_anthropometrics` passed.

## Residual Slice A / Slice B Medium

A-001 (Sentry) and A-002 (OTP HMAC) **closed** — not re-opened. Medium A-003…A-010 and B-004…B-006 still open, non-blocking.
