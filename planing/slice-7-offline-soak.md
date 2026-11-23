# Slice 7 — offline soak checklist (step 156)

Manual pass on a mid-range Android dev build with `feat/re-desing` flags (v3 defaults on).

## How to run (manual; not automatable in CI)

1. **Build:** `make install && make up && make migrate` (head **`0013_v3_contract`**). Start stack: `make dev` or EAS internal APK from `eas.json` profile `preview`.
2. **Flags:** Confirm `FLAGS_VERSION` in server + client (`front/src/flags/defaults.ts`, `back` feature flags). Record the value in the Pass column notes.
3. **Airplane baseline:** Enable airplane mode **before** each flow row; complete the listed steps offline; disable airplane and wait for sync (watch API logs / client outbox flush).
4. **Evidence:** For each row, note device model, OS, build id, sync latency, and any TRD §7.14 push rejection.
5. **Helper:** `bash scripts/qa-print-personas.sh` lists personas for cross-check with Food/Training flows.

| # | Flow | Pass |
| - | ---- | ---- |
| 1 | Airplane on → v3 consent + About you → sync when online | |
| 2 | Training setup F0–reveal offline steps, then flush outbox | |
| 3 | Food F1–F6 (or F4 lock skip) + Sleep baseline offline | |
| 4 | Guided session: log sets, partial outcome, sync push | |
| 5 | Walk / complementary / rest routine items + logs | |
| 6 | Mesocycle closing card → system proposal accept/dismiss | |
| 7 | Export JSON: `format_version` 2, no `birth_date` in profile | |

**Sync caps:** confirm push rejects oversize payload per TRD §7.14 (document observed limit).