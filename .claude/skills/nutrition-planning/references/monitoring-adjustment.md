# Monitoring and adjustment

Citations use keys from [library 07 §21–22](../../../../investigation/07_nutrition_adherence_evidence.md#21-measuring-progress).
Decision rules here are `[Heuristic]` syntheses unless tagged otherwise. Report ranges
and trends, never false precision (the product's "honest about uncertainty" principle).

## Contents

1. What to measure
2. When to judge
3. Joint decision matrix
4. Adjustment steps
5. Plateau checklist
6. Monitoring in the app today

---

## 1. What to measure

| Signal | Protocol | Frequency | Owner |
|---|---|---|---|
| **Body weight** | On waking, after the bathroom, before eating or drinking, same scale, minimal clothing. Use a 7-day average or exponential trend. Compare whole weeks (Monday to Monday) | Daily or ≥4 days/week; weekly if daily weighing causes stress | Nutrition |
| **Waist** | One site (navel level *or* narrowest point; never switch), relaxed exhale, 2–3 measurements → median | Weekly or every 2 weeks | Nutrition |
| **Photos** | Same light, time, distance, pose and clothes | Every 4 weeks | Nutrition |
| **Strength** | e1RM, or reps at a fixed load and RIR, on 2–4 key lifts | Weekly, from the training log | Training |
| **Adherence** | Protein-target days, check-in scale, logs, training sessions done | Weekly | Both |
| **Wellbeing** | Hunger, energy, mood, sleep, menstrual cycle, recovery bands | Weekly | Both |
| **DXA (optional)** | Standardized: fasted, no exercise that morning, similar hydration and carbs on prior days, same device and technician | Not more often than every 8–12 weeks | Nutrition |
| **BIA / smart scale** | Same conditions; multi-week trend only; never used for lean-mass decisions | — | Nutrition |

**Why the scale alone fails in recomposition:**

- About 84% of short-term weight change is fat-free mass (water, glycogen), not fat (`Bhutani 2017`).
- Muscle gained with fat lost can leave weight unchanged.
- Weight is highest on Sunday or Monday (`Orsama 2014`).

**Method limits:**

- DXA's least significant change is 2.77 × precision error. It needs strict standardization, and meals and glycogen shift "lean" mass (`Dallman 2024`; `Nana 2015` →05).
- BIA and skinfolds underestimate change and are biased in lean people (`Leão 2017` ◐; `Tinsley 2021` →05).
- Verified precision figures in kg are not available (library 07 §27). Don't quote "±X kg".

**Women:** compare the same cycle phase or 4-week averages. Intake and weight rise in
the luteal phase (~170 kcal/day; `Tucker 2025`). Optionally allow ~+100–200 kcal in
the late luteal phase within the same weekly average `[Heuristic]`.

**Creatine, refeeds, more carbs, more salt or travel:** expect water-weight jumps. Tell
the person in advance.

## 2. When to judge

- **After an energy change:** wait ≥2 weeks before re-adjusting. Trends and adaptive estimates need 14–30 days ([vendor] method; `[Heuristic]`).
- **Recomposition:** judge in 4–6-week blocks (waist, photos, strength); DXA, if used, at ≥8–12 weeks.
- **Phase reassessment:** every 8–12 weeks ([phase-energy.md §7](phase-energy.md#7-switching-phases)).

## 3. Joint decision matrix

Use the matrix in [coach-handoff.md §8](coach-handoff.md#8-reviews-and-the-joint-decision-matrix).
Weight and waist come from nutrition, strength and recovery bands from training.
Decide together; never adjust energy from one signal alone.

Reading shortcuts:

- **Weight stable, waist down, strength up** → recomposition is working; change nothing.
- **Strength holding in a deficit is not proof of muscle gain.** Strength can rise through neural adaptation even when lean mass stalls (`Murphy 2022`). A **sustained strength drop** (2–3 weeks) in a deficit is the more useful warning.

## 4. Adjustment steps

- **Steps of ~100–250 kcal/day** (≈5–10%), mostly through carbohydrate and fat. Protein stays fixed.
- **Only one change at a time**, then wait ≥2 weeks.
- **Sleep gate first.** Before any cut, check the 7-day sleep average. If it is below the gate target, `max(7, sleep_target_h)`, hold energy and use a sleep lever instead ([macros-timing.md §7](macros-timing.md#7-sleep--diet)). Short sleep raises intake by ~385 kcal/day and shifts deficit losses away from fat (`Al Khatib 2017` · `Wang 2018`, library 08).

| Phase | Signal (2–4-week trend, good adherence) | Change |
|---|---|---|
| Recomposition | Trend falling faster than the band (−0.25%/wk; −0.5 for higher-fat novices in Studio) for 3–4 weeks | +100–200 kcal/day |
| Recomposition | Trend rising > 0.25%/wk for 3–4 weeks with waist up | −100–200 kcal/day |
| Fat loss | < 0.25%/wk for 3–4 weeks | −100–200 kcal/day, **or** ask `training-coach` for +2,000 steps/day — one or the other, never both ([coach-handoff.md §4](coach-handoff.md#4-ownership-matrix)) |
| Fat loss | > 1%/wk for ≥2 weeks on a planned deficit | +150–250 kcal/day. Unintended loss, or REDs signs → red flags ([populations-safety.md §1](populations-safety.md#1-red-flags-stop-the-deficit-and-refer)) |
| Lean gain | Above target and waist rising fast | −100–200 kcal/day |
| Lean gain | Below target for 3–4 weeks | +100–150 kcal/day |

Strength falling with weight in band is not an energy signal on its own: use the
joint matrix row (training deloads first; nutrition adds energy only if strength
doesn't rebound).

**Client-mode equivalents (no kcal)** `[Heuristic]`:

- one starch portion less or more per day (≈100–200 kcal): ½ cup of rice, ½ arepa, 1 small potato or plátano;
- swap one sugary drink for water or a zero drink;
- add or remove one fat portion (a spoon of oil, a handful of nuts).

## 5. Plateau checklist

Work through it in order. Don't skip to cutting calories.

1. **Measurement:** same conditions? Trend or single readings? Cycle phase? New creatine, refeed, more carbs or more salt?
2. **Adherence:** logging drift (oils, sauces, drinks), weekends, eating out, liquid calories, alcohol.
3. **Time:** fewer than 3 weeks is not a plateau.
4. **Sleep:** is the 7-day average below `max(7, sleep_target_h)`? Then apply the sleep gate (§4) before touching energy. Weekend catch-up doesn't count as repaid (`Depner 2019`, library 08).
5. **Energy:** make one small change (§4), or request steps from `training-coach` (the steps increase is then that window's one change).
6. **Fatigue:** if hunger, mood or performance are poor, take a diet break or a maintenance phase instead of cutting deeper ([phase-energy.md §6](phase-energy.md#6-diet-breaks-refeeds-and-metabolic-adaptation)).

Adaptive thermogenesis is small and fades (`Nunes 2022b`). "Metabolic damage" is not
an explanation to offer.

## 6. Monitoring in the app today

- **The app logs:** sleep, workouts (type, duration, RPE), the daily check-in and nutrition adherence (short scale + hydration).
- **It does not yet store:** body-weight trend, waist or strength per lift (see [training-planning client-mode §2](../../training-planning/references/client-mode.md#2-mapping-app-data-to-coaching-decisions)).
- **In Client mode,** ask for these conversationally, at most one question per reply, and never compute a trend from a single number.
- **Weight tracking is disabled** when `anchors.v1` says `weight_tracking_allowed: false` (obstetric flag). Respect it.
- **Feature proposals** (weight trend with smoothing, waist log, adaptive maintenance estimate) go through the lean experiment gate. The first candidate experiment is minimum effective tracking (library 07 §28).
