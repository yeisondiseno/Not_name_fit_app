# Slice 6 exit status — `v3_food_setup` / `v3_sleep_setup`

**Date:** 2026-11-16  
**Branch:** `feat/re-desing`

## Steps delivered

| Step | Status | Evidence |
| ---- | ------ | -------- |
| 146 Rulesets | Done | `food_branches.v1.json`, `anchors.v2.json`, assets copy |
| 147 Migration 0012 | Done | `0012_v3_food_setup.py`, `FoodSetup` model |
| 148 Backend | Partial | `/food-setup/status`, `PATCH /setup/food`, F4 envelope + locks, anchors v2 gate (T17), walk levels wired |
| 149 Client | Partial | `FoodSetupSafetyScreen`, SecureStore `food.flags`, dev flags, Nutrition gate, `readFoodFlags` |
| 150 Analytics | Not started | — |
| 151 Tests | Partial | `test_food_branches.py`, Jest `foodBranches.test.ts` |
| 152 Reviews | Not started | — |

## Exit gate checklist

- [x] F4 trigger codes only in server envelope; device SecureStore for derived flags
- [x] No anchors in UI without `food_setup_completed_at` (FoodScreen gate; server `compute_anchors` incomplete mode)
- [x] ED / low-EA branches affect walk level inputs (client + server parity on flags)
- [x] Coach grounding: Food status only (`ok` / `restricted` / `pending`), no F3/F4 content
- [ ] Full F1–F6 stack, Sleep baseline, SQLite v12, Maestro flow, Agents 15/16/17

## Known gaps (Slice 7)

- Sleep `PATCH /setup/sleep` and baseline screen
- Outbox ops for food setup steps; full offline derive
- Account export `food_setups` decrypt block
- `anchor_modes` parity fixtures for `anchors.v2`
- Retire `slice_d_food_anchors` path after flag-on soak

## Flags

`v3_food_setup`, `v3_sleep_setup` — dev overrides in `front/src/flags/flags.ts` and backend `get_flags()` development defaults.