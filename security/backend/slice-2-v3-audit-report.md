# Backend Security Audit — Slice 2 v3 (Setup & inventory)

**Date:** 2026-11-16  
**Auditor:** Agent 17 (Backend Security)  
**Scope:** `back/app/modules/setup/*`, `inventory/*`, screening `answered_in`, `plan_writes_allowed`, sync guards, tests `back/tests/setup`, `inventory`, `screening`  
**Gate:** **CONDITIONAL PASS** — no Critical/High; M1 remediated in review pass  

---

## Remediated

### SEC-BE-S2-001 (Medium) — Pull leaked `plan_sessions` for active plans when `plan_writes_allowed` is false

**Location:** `back/app/modules/logs/sync_service.py` (pull bundle)  
**Fix:** Drop sessions whose `plan_id` belongs to an `active` plan when writes are not allowed (symmetry with filtered `training_plans` rows).

---

## Open Medium

| ID | Summary |
| --- | ------- |
| SEC-BE-S2-002 | Nested inventory JSON — extra keys not stripped at nested levels (`inventory/domain/documents.py`) |
| SEC-BE-S2-003 | Strength/setup gates noop when `v3_training_setup` flag false (rollout dependency) |
| SEC-BE-S2-004 | No RLS on `equipment_inventories` / extended screening columns (app-layer auth only) |

---

## Open Low

- L1: NaN weights not rejected in inventory validator  
- L2: Unbounded `pain_areas` list on setup PATCH  
- L3: Inventory PUT without full onboarding gate (accepted: equipment-only data)  

---

## Positive controls

- JWT `active_context` on all new endpoints; no cross-user IDs in paths.  
- Screening answers encrypted; `answered_in` enum enforced.  
- Push path: `assert_strength_writes_allowed` + plan upsert skip when gated.  

---

## Verdict

**Ship to staging** with flags; address SEC-BE-S2-002 and RLS (G2) per `implementation-plan.md` exit gate.