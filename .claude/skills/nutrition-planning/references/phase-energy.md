# Phase, energy and rates of change

Citations use keys from [library 07](../../../../investigation/07_nutrition_adherence_evidence.md)
(keys marked →05 live in [library 05](../../../../investigation/05_natural_training_evidence.md)).
Tags: `[Consensus]` `[Meta-analysis]` `[RCT]` `[Heuristic]`.

> **App note.** In Client mode, express all of this as weight-trend bands and food
> anchors, never kcal. The in-app bands come from `rulesets/nutrition/anchors.v1.json`.

## Contents

1. Choose the phase
2. Estimate maintenance
3. Energy targets and rates by phase
4. Floors and hard limits
5. Realistic expectations
6. Diet breaks, refeeds and metabolic adaptation
7. Switching phases

---

## 1. Choose the phase

This table is shared with `training-coach`. Training runs first and writes a provisional
phase; nutrition confirms it or counter-proposes from body composition, goal and safety
([coach-handoff.md §4](coach-handoff.md#4-ownership-matrix)).

| Situation | Default phase | Why |
|---|---|---|
| Novice, or returning after a layoff, with moderate or higher body fat, who wants to "look better" | **Recomposition**: maintenance to a small deficit | Recomposition is most likely here (`Barakat 2020`; `Trexler 2026`) `[Meta-analysis]` for the deficit cost |
| Higher body fat (heuristic: men > ~20–25%, women > ~30–35%), with fat loss or health the priority | **Fat loss**: 0.5–1%/week. Novices still recompose along the way | `Helms 2014a`; `Garthe 2011`; `Aragon 2026`. Body-fat thresholds are `[Heuristic]` |
| Intermediate, moderate body fat, wants both | **Recomposition at maintenance**, or a slow cut (≤0.5%/week) alternating with lean-gain blocks | `Murphy 2022`; `Refalo 2025` |
| Lean (men ≲ 10–12%, women ≲ 18–20%) and/or advanced | **Lean gain** at 0.1–0.25%/week, with short cuts as needed. Don't promise recomposition at maintenance | `Trexler 2026`; `Helms 2023`; body-fat cut-offs are a [vendor] heuristic |
| Busy or stressful period, poor sleep, injury, or just finished a diet | **Maintenance**: practicing maintenance is a goal in itself | `Aragon 2026`; `Polidori 2016` ⚠ |
| Low energy-availability signs, eating-disorder signals, pregnancy/postpartum, limited screening | **Maintenance / health, no deficit**; refer as needed | `Mountjoy 2023`; [populations-safety.md](populations-safety.md) |
| Competitive natural physique athlete | **Contest prep with professional support** | `Helms 2014a` |

- **Body fat is always a range.** If there is no measurement, use the waist trend and self-report categories. Never present a body-fat percentage as precise.
- **Recomposition looks like this:** weight roughly stable (±0.25%/week), waist going down, strength going up, over blocks of 4–6 weeks or longer.

## 2. Estimate maintenance

1. **Starting equation, treated as a hypothesis (±200–400 kcal/day).**
   - Use Mifflin-St Jeor without a body-composition estimate, or Cunningham (FFM-based) when a reasonable FFM estimate exists.
   - Multiply by an activity factor `[Heuristic]`:

     | Daily activity | Factor |
     |---|---|
     | Desk job + 3–4 sessions/week | ~1.4–1.55 |
     | ≥10k steps/day or an active job | ~1.6–1.75 |
     | Other sport | Add separately |

   - Equations tend to **underestimate** resting metabolic rate (RMR) in resistance-trained people. Cunningham and ten Haaf were the least biased (`Tinsley 2019b`; `Fields 2022`; `Thompson 1996`).
2. **Adaptive estimate (better, Studio):**
   - Maintenance ≈ mean logged intake over 14–21 days − (trend-weight change × ~7,700 kcal/kg ÷ days).
   - It needs 2–4 weeks to settle. Consistent logging matters more than perfect logging. Changing logging method (e.g. starting to weigh cooking oil) shifts the estimate. ([vendor] method; the 7,700 kcal/kg figure applies to fat-dominated change `[Heuristic]`.)
3. **No logging (Client mode, app MVP):** if weight is stable over 3–4 weeks on the person's usual eating, that eating *is* maintenance. Adjust through portions and anchors, not kcal.
4. **Dynamic models over static rules:** never use "3,500 kcal = 1 lb" to promise a date (`Hall 2011` →05).

## 3. Energy targets and rates by phase

| Phase | Energy vs maintenance | Weekly weight target (% BW) | Notes |
|---|---|---|---|
| Recomposition | 0 to −15% (≈0–400 kcal/day); lean or trained people toward 0 | −0.25 to +0.25 (app band). Higher-fat novices, Studio only: −0.5 to +0.25 `[Heuristic]` | Never > ~500 kcal/day when gaining lean mass is a goal (`Murphy 2022` ⚠ the cut-off is contested; larger deficits cost more FFM, `Refalo 2025`) `[Meta-analysis]` |
| Fat loss | −15 to −25% (≈300–600 kcal/day) | −0.5 to −1.0; lean or advanced −0.5 to −0.7 | `Helms 2014a`; `Garthe 2011` (0.7%/wk raised lean mass, 1.4%/wk did not) `[RCT]` |
| Lean gain | +5 to +15% `[Heuristic]` | Novice +0.25 to +0.5; intermediate ~+0.25; advanced +0.1 to +0.25 | `Iraki 2019` suggested +10–20%; the lower range follows from the slower rates in `Trexler 2026` and `Helms 2023` (bigger surpluses mostly add fat) |
| Maintenance | 0 | ±0.25 | Hunger runs higher after a diet (`Polidori 2016` ⚠). Energy maintenance is not the training "maintenance dose": after a diet, training keeps progressing; only busy, stressful or injury periods drop to ~1/3 volume (`Spiering 2021` →05; training-coach's call) |
| Performance block | 0 to a small surplus; carbohydrate by training volume | Stable | `Thomas 2016` →05 |

**Alignment with the app:**

- `anchors.v1` uses recomposition ±0.25, fat loss −0.5 to −1.0 (lean −0.5 to −0.7) and `build_muscle` +0.25 to +0.5. The first two match this table.
- A lower gain band for trained or advanced lifters (0.1–0.25) is a **ruleset proposal** (library 07 §28). Until it is accepted, explain the app band and give the lower target in Studio plans only.

## 4. Floors and hard limits

These apply in every mode and override the user's request:

- **Prescriptions ≥1,200 kcal/day.** No sustained loss above ~1% of body weight per week. No VLED/LED: they bring no long-term advantage and need medical supervision (`Aragon 2026`).
- **Energy availability** = (intake − exercise kcal) ÷ kg FFM. Keep it above 30, and near 45 when maintaining or for women with any menstrual change (`Mountjoy 2023`; the 30 cut-off is debated, `Jeppesen 2025`).
  - Example: FFM 55 kg, training 400 kcal/day → EA ≥30 needs ≥ 30 × 55 + 400 = **2,050 kcal/day**.
- **Fat** ≥ ~20% of energy (never < 15% for long). **Protein** is never cut to "save calories" ([macros-timing.md](macros-timing.md)).
- **Deficits above ~25%** happen only as short, supervised phases, never from this skill.

## 5. Realistic expectations

Communicate these as ranges, never promises:

- **Muscle gain with enough energy:** natural men gain ~1.4 kg FFM in 12 weeks (IQR 1–2), mostly in less-trained people (`Trexler 2026`). Women gain proportionally similar amounts. A deficit reduces the gain.
- **By training age** `[Heuristic]`:

  | Training age | Expected change |
  |---|---|
  | Novice | Visible recomposition in ~3–6 months |
  | Intermediate | ~0.1–0.25 kg muscle per month |
  | Advanced | ~0.5–1 kg per year ([vendor]) |

  The McDonald and Aragon yearly models are unverified (library 07 §27).
- **Fat loss:** 80 kg at 0.5%/week ≈ 0.4 kg/week. Going from ~20% to ~15% body fat (~4 kg of fat) takes ~10–14 weeks `[Heuristic]`.
- **Measurement:** an intermediate's lean-mass change over 8–12 weeks is within DXA and BIA error. Don't promise to "see" muscle on a scan. Strength, waist and photos lead ([monitoring-adjustment.md](monitoring-adjustment.md)).

## 6. Diet breaks, refeeds and metabolic adaptation

- **Optional adherence tools, not metabolic hacks.**
  - In trained athletes, intermittent restriction with 1-week breaks gave no fat or FFM advantage, but less hunger and better muscular endurance (`Peos 2021`).
  - MATADOR's benefit comes from men with obesity who did no resistance training (`Byrne 2018`).
  - 2-day refeeds rest on one small, industry-funded RCT (`Campbell 2020`). Weak evidence.
- **When to use one** `[Heuristic]`: after 8–12 weeks of dieting, or when hunger, fatigue, mood or training quality degrade. Spend 1–2 weeks at maintenance, with the extra calories mostly from carbohydrate. Warn in advance that +0.5–1 kg of water and glycogen is expected and is not fat.
- **Adaptive thermogenesis** is small in well-designed studies and fades once weight stabilizes (`Nunes 2022b`). Large adaptation is individual (`Dulloo 2015`). A plateau is a cue to check measurement and adherence first ([monitoring-adjustment.md §5](monitoring-adjustment.md#5-plateau-checklist)), not proof of "metabolic damage".

## 7. Switching phases

All of these are `[Heuristic]`.

| From → to | Switch when |
|---|---|
| Recomposition → lean gain | Lean (men ≲ 10–12%, women ≲ 18–20%), and waist and strength stalled for 8–12 weeks with good adherence |
| Recomposition → fat loss | Fat loss or health becomes the priority, or body fat is high and recomposition is too slow for the person's goals |
| Fat loss → maintenance | Goal reached; 12–16 weeks of continuous dieting; REDs signs, persistent hunger, mood or performance drops; or a life-stress period. Ramp up to maintenance over 2–4 weeks and keep the habits ([adherence-behavior.md §8](adherence-behavior.md#8-maintenance-phase)) |
| Lean gain → maintenance or a short cut | Waist rising faster than strength, or gain rate above target for 3–4 weeks |
| Any → maintenance (safety) | Any red flag ([populations-safety.md §1](populations-safety.md#1-red-flags-stop-the-deficit-and-refer)) |

Every phase change goes through `training-coach`. A cut or a deficit week changes how
much volume and progression are realistic.
