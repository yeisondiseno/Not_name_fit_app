# Slice 7 exit status — Hardening and contract

**Date:** 2026-11-16  
**Branch:** `feat/re-desing`

## Steps

| Step | Status | Evidence |
| ---- | ------ | -------- |
| 153 Retire legacy flags | Done | v3 defaults; onboarding 0–1; removed `TodayScreenV1` / `NutritionScreenV1` |
| 154 Migration `0013` | In progress | `profile/quantities.py`; stop equipment mirror writes; body_weight dual v3; **ORM column drop pending** |
| 155 Retention / export v2 | Mostly done | `format_version` 2, 30d screenings, export strips `birth_date` |
| 156 Offline soak / k6 | Partial | Manual checklist in `slice-7-offline-soak.md`; k6 pending |
| 157 Security / a11y pass | Not started | — |
| 158 QA release gate | Not started | — |
| 159 Learning loop | Not started | Agent 26 `pivot-decision.md` |

## Exit gate checklist

- [ ] Legacy flags removed from defaults and code paths
- [ ] `0013` applied with mirror guard green
- [ ] Export `format_version` 2 (birth year only)
- [ ] Agents 15/16/17 clean
- [ ] QA checklist on device

## Depends on

Slice 6 committed and stable in staging (Slice 6 local changes may still be uncommitted on branch).