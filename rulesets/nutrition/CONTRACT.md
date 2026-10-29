# Food anchors algorithm (`anchors.v1`)

Pure function contract (TRD §13.3, PRD FR-D02–D04, app-flow §7.2):

```
computeAnchors(profile, effectiveScreeningStatus, obstetricFlag, ruleset?) → AnchorResult
```

Thin twins: `front/src/nutrition/computeAnchors.ts` and `back/app/modules/nutrition/domain/anchors.py` (coach grounding). Default `ruleset` is `anchors.v1.json`.

## Inputs

| Field | Type | Notes |
| ----- | ---- | ----- |
| `profile.goal` | `build_muscle \| recomposition \| fat_loss \| health \| performance` | User-selected goal |
| `profile.weight_kg` | number | Current body weight; used for weight-rate **percentages** and BMI |
| `profile.height_cm` | number | Used for BMI and obesity reference-weight rule |
| `effectiveScreeningStatus` | `cleared \| limited` | Offline-safe gating status (not raw PAR-Q answers) |
| `obstetricFlag` | boolean | True when pregnancy/postpartum clearance is required (Q6) |

## Forbidden data

The ruleset, fixtures, and `AnchorResult` must **never** contain calorie, kcal, macro, or daily protein-total fields. Per-meal **gram ranges** derived from g/kg are allowed for display context only (FR-D03).

## Effective goal

1. If `effectiveScreeningStatus === "limited"` → effective goal is `ruleset.safety.limited_screening_effective_goal` (`health`). Original profile goal is ignored for anchor selection (FR-D04, FR-A07).
2. Else → effective goal is `profile.goal`.

## Reference weight (internal only)

Used **only** to compute per-meal protein grams. **Never** returned in `AnchorResult` or rendered in the UI (FR-D03, app-flow §12.3).

1. `height_m = profile.height_cm / 100`
2. `bmi = profile.weight_kg / (height_m ** 2)`
3. If `bmi >= ruleset.reference_weight.obesity_bmi_min` (30):  
   `reference_kg = ruleset.reference_weight.obesity_reference_bmi × height_m ** 2` (weight at BMI 25)
4. Else: `reference_kg = profile.weight_kg`

## Protein per meal (output)

Let `g_min = ruleset.reference_weight.protein_g_per_kg_min × reference_kg`  
Let `g_max = ruleset.reference_weight.protein_g_per_kg_max × reference_kg`

- `grams_per_meal_min = roundHalfUp(g_min)`
- `grams_per_meal_max = roundHalfUp(g_max)`
- `display_grams_per_meal = roundHalfUp((grams_per_meal_min + grams_per_meal_max) / 2)`

Copy keys come from the effective goal block plus `protein_context_key` and `protein_examples_key`.

## Weight-rate target (output)

Bands come from `ruleset.goals[effective_goal].weight_rate`. Percentages always refer to **current** `profile.weight_kg` per week (app-flow §7.2), not reference weight.

| `kind` | Meaning | `pct_min` / `pct_max` in output |
| ------ | ------- | --------------------------------- |
| `gain` | Lean gain | From goal table (+0.25 … +0.5 for `build_muscle`) |
| `loss` | Fat loss | Standard band; if `bmi <= lean_fat_loss.bmi_max_inclusive` (22), use `lean_pct_min` … `lean_pct_max` (−0.7 … −0.5) instead of −1.0 … −0.5 |
| `stable_band` | Recomposition | `pct_min = −band_pct`, `pct_max = +band_pct` (±0.25) |
| `stable` | Maintenance / performance / limited override | `pct_min = 0`, `pct_max = 0` |

### Safety overrides (FR-D04)

When any override applies, **no negative** weight-rate target is emitted.

| Condition | Effect |
| --------- | ------ |
| `effectiveScreeningStatus === "limited"` | Force `stable` weight rate (0 … 0); maintenance anchors |
| `obstetricFlag === true` | `weight_rate.enabled = false`; hide target band in UI |
| Either of the above on a `fat_loss` profile goal | Same: no deficit-oriented rate |

`weight_tracking_allowed` is `false` when `obstetricFlag` is true (FR-D07 partial; full ED detection is profile state outside this function).

## Anchor list (output)

Ordered display anchors for the Food tab:

1. Protein meals (`protein_meals_key`, with `every_meal` flag from goal)
2. Weight-rate target (`nutrition.anchor.weeklyWeightRate`) when `weight_rate.enabled`
3. Goal-specific `extra_anchor_key`

Each item is `{ id, copy_key }` only — no numeric calorie data.

## Guardrails block (output)

```typescript
guardrails: {
  screening_limited: boolean;
  obstetric: boolean;
  weight_rate_hidden: boolean;
  weight_tracking_allowed: boolean;
  referral_copy_key: string | null;
}
```

Set `referral_copy_key` to `limited_referral_key` or `obstetric_referral_key` when the corresponding flag is active; otherwise `null`.

## Rounding

**Half-up** at every integer boundary (same rule as `rulesets/ALGORITHM.md`) for TS↔Python parity.

## Output shape

```typescript
type AnchorResult = {
  ruleset_version: string;
  effective_goal: UserGoal;
  phase_key: string;
  protein: {
    grams_per_meal_min: number;
    grams_per_meal_max: number;
    display_grams_per_meal: number;
    meals_per_day_min: number;
    meals_per_day_max: number;
    every_meal: boolean;
    context_key: string;
    examples_key: string;
  };
  weight_rate: {
    enabled: boolean;
    kind: "gain" | "loss" | "stable_band" | "stable";
    pct_min: number;
    pct_max: number;
    copy_key: string;
  };
  anchors: Array<{ id: string; copy_key: string }>;
  guardrails: { ... };
};
```

## Fixtures

`rulesets/nutrition/fixtures/*.json` pin inputs and expected `AnchorResult` (minus optional fields tests may strip). CI runs the same fixtures in TS and Python.

## Changelog

- **1.0.0** — Initial anchors ruleset aligned with app-flow §7.2 and PRD FR-D02–D04.
