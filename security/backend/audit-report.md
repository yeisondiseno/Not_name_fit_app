# Backend Security Audit Report — Slice B

**Canonical write-up:** [`planing/security-review-backend-slice-b.md`](../../planing/security-review-backend-slice-b.md)

**Date:** 2026-10-29
**Scope:** Agent 13 migration `0003_slice_b_plan` + Agent 14 Slice B plan API
**Method:** Static review (existing unit tests read as evidence; no DAST)
**Gate:** **BLOCK** — 0 Critical, **3 High** open

Slice A canonical: [`planing/security-review-backend-slice-a.md`](../../planing/security-review-backend-slice-a.md) (SHIP-WITH-MEDIUM; A-001/A-002 remain closed).

## Counts (Slice B delta)

| Critical | High | Medium | Low | Info |
| -------- | ---- | ------ | --- | ---- |
| 0 | 3 | 3 new (+ 8 residual A-003…A-010) | 4 | 3 |

## Open High (block merge)

### BSEC-B-001 — ActiveLimited can persist a strength plan via `/sync/push`

`upsert_plan` never reads server screening status. Complete path correctly inserts 0 rows for limited users. Sync `active_user_id` allows `onboarding` and `active_limited`.

### BSEC-B-002 — Limited/blocked transition does not revoke an active plan

`submit_screening` after complete and `block_account` leave `training_plans.status=active`. Pull keeps serving strength sessions.

### BSEC-B-003 — Unallowlisted `inputs_snapshot` JSONB

Sync copies the client object verbatim. PAR-Q answers can land in plaintext JSONB, pull, export, and backups, bypassing AES-GCM.

## Residual Slice A

A-001 (Sentry) and A-002 (OTP HMAC) **closed** — not re-opened. Medium A-003…A-010 still open, non-blocking.
