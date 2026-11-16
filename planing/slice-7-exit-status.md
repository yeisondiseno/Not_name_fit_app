# Slice 7 exit status — Hardening and contract

**Date:** 2026-11-16  
**Branch:** `feat/re-desing`

## Steps

| Step | Status | Evidence |
| ---- | ------ | -------- |
| 153 Retire legacy flags | Mostly done | v3-only defaults `2026-11-16.1`; Onboarding stack 0–1; Today/Food without v1; Maestro legacy onboarding scripts removed |
| 154 Migration `0013` | Drafted | `0013_v3_contract.py` (guard); **do not `upgrade head`** until ORM drops mirrors |
| 155 Retention / export v2 | In progress | `EXPORT_FORMAT_VERSION = 2`, screening retention 30d |
| 156 Offline soak / k6 | Not started | — |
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