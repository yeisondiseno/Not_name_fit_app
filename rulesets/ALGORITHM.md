# Recovery index algorithm (v1)

Pure function contract (TRD §6):

```
computeScore(inputs, ruleset) → { value, band, confidence, factors, ruleset_version }
```

Both interpreters (`front/src/recovery/computeScore.ts` and `back/.../interpreter.py`) implement this exactly.

## Presence

| Factor | Present when |
| ------ | ------------ |
| `sleep` | `inputs.sleep` is non-null |
| `load` | `inputs.workouts` key is present (array may be empty) |
| `checkin` | `inputs.checkin` is non-null |
| `nutrition` | `inputs.nutrition` is non-null |

If no factors are present → `{ value: 50, band: yellow, confidence: low, factors: {} }`.

## Factor scores (0–100 integers, half-up)

1. **Sleep** — blend of duration vs `baseline.target_sleep_hours` and quality / `quality_max`. Duration gap = `max(0, target − hours)` when `penalize_surplus` is `false` (1.2.0+), else `|hours − target|`. Missing baseline → target **7 h** in both interpreters.
2. **Load** — acute/chronic mean of `rpe × duration_min` over `acute_days` / `chronic_days`; map ACWR-style ratio to score; empty window → `empty_window_score`.
3. **Check-in** — mean of energy, mood, inverted soreness (all normalized to scale).
4. **Nutrition** — adherence 1..max mapped to 0..100; optional hydration bonus.

## Aggregation

1. Renormalize weights over present factors.
2. `contribution = round4(weight × (score − 50) / 100)`.
3. `value = clamp(roundHalfUp(50 + 100 × Σ contributions), 0, 100)`.
4. **Band:** `value ≥ green_min` → green; `≥ yellow_min` → yellow; else red.
5. **Confidence:** high if `present ≥ high_min` and all `required_for_high` present; else medium if `present ≥ medium_min`; else low.

Rounding is **half-up** (not banker's) at every integer / 4-decimal boundary for TS↔Python parity.

## Changelog

- **1.1.0** — `load.empty_window_score` 75 → 50. An empty training window is missing evidence, not a light load: a new user with no logs now reads neutral (50, yellow, low confidence) instead of green. Fixture `empty_week_neutral` pins this; `full_high_recovery` moves 93 → 85.
- **1.2.0** — `sleep.penalize_surplus: false`: sleeping more than the target no longer lowers the sleep factor, so recovery nights and sleep extension are not scored down (investigation/08 §6.4). Fallback target 8 → 7 h (evidence floor, 08 §4). Existing fixtures are unchanged in value; `surplus_sleep_not_penalized` and `missing_baseline_defaults_to_7h` pin the change. The server activates the bundled version at startup and archives the previous one.
