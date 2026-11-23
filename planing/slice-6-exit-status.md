# Slice 6 exit status — `v3_food_setup` / `v3_sleep_setup`

**Date:** 2026-11-16  
**Branch:** `feat/re-desing`

## Steps delivered

| Step | Status | Evidence |
| ---- | ------ | -------- |
| 146 Rulesets | Done | `food_branches.v1.json`, `anchors.v2.json` |
| 147 Migration 0012 | Done | `food_setups` table + model |
| 148 Backend | Mostly | `/food-setup/status`, `PATCH /setup/food` F1–F6, `PATCH /setup/sleep` baseline, export `food_setup`, walk + anchors gate |
| 149 Client | Mostly | `FoodSetupStack` F1–F6, `SleepSetupBaselineScreen`, SecureStore flags, outbox `setup_step_*`, SQLite 12 meta, block gates |
| 150 Analytics | Done | `setup_*` food/sleep coarse stages, `setup_exited` on Food stack |
| 151 Tests | Partial | `test_food_setup.py`, Jest parity v1; Maestro `16-food-setup-f4` script |
| 152 Reviews | Partial | `security/slice-6-v3-*-audit-report.md` (conditional) |

## Exit gate checklist

- [x] F4 trigger codes in encrypted envelope; device `food.flags`
- [x] Anchors hidden until `food_setup_completed_at` (T17)
- [x] ED/low-EA → walk level evaluators (server + client flags)
- [x] Coach: Food status only
- [ ] Agents 15/16/17 sign-off; Maestro 16 full F1–F3 path (optional)
- [x] Analytics coarse events, F3 multi-select, P1 row, `computeAnchors` v2 twin

## Known gaps (Slice 7)

- `food.pending.*` SecureStore for in-progress F3/F4 before sync
- `computeAnchors` TS twin for `anchors.v2` branch modes
- Sleep redo / profile edit of usual times

## Flags

`v3_food_setup`, `v3_sleep_setup` — dev overrides on front and back `get_flags()`.