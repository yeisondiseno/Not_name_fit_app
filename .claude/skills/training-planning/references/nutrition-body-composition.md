# Nutrition and body composition (training-side summary)

This is the training coach's summary of the nutrition side. The owner is
[nutrition-planning](../../nutrition-planning/SKILL.md), run by the `nutrition-coach`
agent: every nutrition prescription (energy target, macros, meal structure, food plan,
supplements, adherence system) and all the detail live there. The two coaches work as
one team under [coach-handoff.md](../../nutrition-planning/references/coach-handoff.md).

Use this file to:

1. propose and confirm the phase with `nutrition-coach`;
2. know the numbers that bound the training plan;
3. give **provisional** anchors when `nutrition-coach` has not run yet (§5).

If this file and nutrition-planning disagree, nutrition-planning wins; fix this file in
the same change. Citations use keys from
[library 07](../../../../investigation/07_nutrition_adherence_evidence.md) (keys marked
→05 live in [library 05](../../../../investigation/05_natural_training_evidence.md)).
Tags: `[Consensus]` `[Meta-analysis]` `[RCT]` `[Heuristic]`. Library 07 marks `◐`
(abstract only) and `⚠` (contested); keep those caveats.

> **App scope note.** The MVP has no calorie or macro counting, food photos or body fat
> from photos (PRODUCT.md). In Client mode, nutrition is habits, per-meal protein and
> food anchors from `rulesets/nutrition/anchors.v1.json`
> ([nutrition-planning output-contract §2](../../nutrition-planning/references/output-contract.md#2-client-mode-nutrition-reply)).
> In Studio mode, full numbers are fine.

## Contents

1. Who owns what
2. Choose the phase (shared table)
3. Key numbers
4. Training implications by phase
5. Provisional anchors when running alone
6. Measuring progress and the joint review
7. Floors and red flags
8. Myths that come up in training conversations

---

## 1. Who owns what

Full matrix: [coach-handoff.md §4](../../nutrition-planning/references/coach-handoff.md#4-ownership-matrix).

| Training (`training-coach`) | Nutrition (`nutrition-coach`) | Joint |
|---|---|---|
| Days, split, volume, exercises, progression, deloads; steps and cardio; sleep, stress and recovery rules; daily readiness by recovery band | Energy target, weekly rate, macros, meal structure, food plan, supplements, alcohol and caffeine, adherence system, energy adjustments | Phase choice and phase changes; the 2-week review ([§6](#6-measuring-progress-and-the-joint-review)); safety stops (either coach can stop the plan) |

You never set or change energy intake yourself. When training changes something that
moves energy needs (days/week, session length, steps or cardio, a new sport), update the
`coaching_brief` training fields and flag it for `nutrition-coach`.

## 2. Choose the phase (shared table)

The canonical table is
[nutrition-planning phase-energy.md §1](../../nutrition-planning/references/phase-energy.md#1-choose-the-phase).
It is a joint decision: you write a provisional phase in the brief from training status,
recovery and schedule; `nutrition-coach` confirms it or counter-proposes from body
composition and safety; disagreements follow
[coach-handoff.md §6](../../nutrition-planning/references/coach-handoff.md#6-conflict-rules).
Summary:

| Situation | Default phase |
|---|---|
| Novice or returning after a layoff, moderate or higher body fat, wants to "look better" | **Recomposition**: maintenance to a small deficit (`Barakat 2020` →05; `Trexler 2026`) |
| Higher body fat, fat loss or health is the priority | **Fat loss**, 0.5–1%/week; novices still recompose (`Helms 2014a` →05; `Garthe 2011` →05) |
| Intermediate, moderate body fat, wants both | **Recomposition at maintenance**, or a slow cut (≤0.5%/week) alternating with lean-gain blocks |
| Lean and/or advanced | **Lean gain** at 0.1–0.25%/week with short cuts; don't promise recomposition at maintenance (`Trexler 2026`; `Helms 2023` →05) |
| Busy or stressful period, poor sleep, injury, just finished a diet | **Maintenance** |
| Low energy-availability signs, eating-disorder signals, pregnancy or postpartum, limited screening | **Maintenance / health, no deficit**; refer as needed |
| Competitive natural physique athlete | **Contest prep with professional support** |

Body-fat thresholds are `[Heuristic]`, and body fat is always a range. Recomposition
looks like weight roughly stable (±0.25%/week), waist down and strength up over blocks
of 4–6 weeks or longer.

## 3. Key numbers

Detail: [phase-energy.md §3–4](../../nutrition-planning/references/phase-energy.md#3-energy-targets-and-rates-by-phase)
and [macros-timing.md §1–2](../../nutrition-planning/references/macros-timing.md#1-protein).

| Variable | Default | Keys |
|---|---|---|
| Recomposition energy | Maintenance to −15% (≈0–400 kcal/day); lean or trained people toward 0. Never > ~500 kcal/day when gaining lean mass matters: deficits blunt lean-mass gain but not strength, and larger deficits cost more FFM | `Murphy 2022` →05 ⚠ (the 500-kcal cut-off is contested: an upper bound, not a safe zone); `Refalo 2025` `[Meta-analysis]` |
| Fat-loss rate | 0.5–1.0% BW/week; lean or advanced 0.5–0.7 | `Helms 2014a` →05; `Garthe 2011` →05 (0.7%/week raised lean mass, 1.4%/week did not) `[RCT]` |
| Lean-gain rate | Novice 0.25–0.5% BW/week; intermediate ~0.25; advanced 0.1–0.25. Bigger surpluses mostly add fat | `Iraki 2019` →05; `Trexler 2026`; `Helms 2023` →05 |
| Protein at maintenance or in a surplus | 1.6–2.2 g/kg/day; ~2.0 covers individual variation | `Morton 2018` →05; `Nunes 2022` →05 `[Meta-analysis]` |
| Protein in a deficit (non-obese, trained) | ≥1.9 g/kg BW (≈2.5 g/kg FFM); 1.9–3.2 when the risk of losing lean mass is high (leaner, longer or larger deficit) | `Refalo 2025` (exploratory) `[Meta-analysis]`; `Aragon 2026` →05 `[Consensus]` |
| Protein in recomposition | ~2.0 g/kg (inside both rows above), e.g. ~165 g/day at 82 kg | `[Heuristic]` |
| Protein with obesity (BMI ≥30) | Dose on reference weight (BMI 25), goal weight or FFM, not total weight | `Weijs 2016` ◐; `[Heuristic]` |
| Protein, adults ≥60–65 who train | 1.2–1.6 g/kg; ≥0.4 g/kg (25–30 g) per meal | `Bauer 2013`; `Deutz 2014`; `Moore 2015`; `Nunes 2022` →05 |
| Protein per meal | ~0.4 g/kg (0.25–0.55) × 3–5 meals; large servings are not wasted; the daily total comes first | `Schoenfeld & Aragon 2018` →05; `Trommelen 2023` →05 |
| Carbohydrate | ≥3 g/kg; 4–5 when muscle gain is the priority; mixed or endurance sport needs more (flag it) | `Trexler 2026`; `Henselmans 2022` →05; `Thomas 2016` →05 |
| Fat | ≥ ~20% of energy, never < 15% for long | `Trexler 2026`; `Whittaker 2021` →05 |
| Supplements | Creatine monohydrate 3–5 g/day first; caffeine optional; protein powder is food. Everything else: [supplements.md](../../nutrition-planning/references/supplements.md) | `Kreider 2017` →05; `Desai 2024` ◐; `Guest 2021` →05 |

Energy is estimated with a dynamic model, never "3,500 kcal = 1 lb" (`Hall 2011` →05).
In-app weight-rate bands come from `anchors.v1`; its `build_muscle` band (+0.25 to
+0.5%/week) is higher than the advanced-lifter target, and lowering it is a ruleset
proposal (library 07 §28).

## 4. Training implications by phase

This part is training-owned. All rules are `[Heuristic]` unless tagged.

| Phase | Volume | Progression | Steps and cardio |
|---|---|---|---|
| Recomposition | Normal ranges ([programming.md §3](programming.md#3-weekly-volume-targets)) | Normal; strength should rise | Health floor; ~7,000+ steps/day (`Ding 2025` →05) |
| Fat loss | Hold volume; keep loads and effort high to signal muscle retention. Don't add sets "to burn more". If recovery suffers, trim toward the maintenance dose (~1/3 of usual volume, `Bickel 2011` →05; `Spiering 2021` →05), never below it | Slower; holding strength in a deficit is a win | Steps are the main low-fatigue lever. HIIT ≈ steady cardio for fat loss (`Wewege 2017` →05); fasted cardio gives no advantage (`Schoenfeld 2014` →05) |
| Lean gain | Progress per [programming.md §8](programming.md#8-progression) | Full | Health floor |
| Maintenance | Post-diet maintenance: keep progressing. Busy or stressful period: the maintenance dose is enough (`Spiering 2021` →05) | Load and effort kept | Health floor |

- **Deficit above ~20%, or chronic short sleep:** hold or trim volume, add no new sets,
  and deload on the usual triggers ([recovery-autoregulation.md §7](recovery-autoregulation.md#7-deloads-and-fatigue-management)).
  Short sleep in a deficit shifts the loss toward lean mass (`Nedeltcheva 2010` →05;
  `Wang 2018`).
- **Exercise alone produces modest weight loss** (`Donnelly 2009` →05; `Pontzer 2016` →05):
  the diet drives fat loss and training preserves muscle.
- **Requests from `nutrition-coach`** (steps as a plateau or appetite tool, cardio,
  session timing): answer in the brief's `requests` with approve-and-place, adapt or
  decline plus the reason. A steps increase counts as the one change for that review
  window.

## 5. Provisional anchors when running alone

When you run without `nutrition-coach`'s current output (an eval, a quick request, or
the orchestrator has not run it yet):

1. **Give only the provisional anchors from this file:** the phase, its energy
   direction (maintenance, small deficit, moderate deficit or small surplus) and weekly
   rate band, protein in g/kg and g/day, protein at every meal, ≥7 h of sleep, and
   steps. Label them *provisional until the nutrition section is complete*.
2. **Don't produce** kcal targets beyond the phase band, macro splits beyond protein,
   meal plans, supplement stacks or an adherence system.
3. **Add a handoff block** and tell the orchestrating session that the joint plan is
   incomplete until `nutrition-coach` runs:

```yaml
handoff_request:
  to: nutrition-coach
  needed: ["energy target and maintenance estimate", "macros and meal structure", "adherence system"]
  why: "joint plan; phase proposed as recomposition, pending confirmation"
  provisional_assumptions: ["maintenance to small deficit", "protein ~2.0 g/kg"]
```

The block is for the orchestrating session. In a user-facing reply, say in the user's
language that the eating part will be completed with the nutrition side; in Client mode
the user only ever sees one reply.

## 6. Measuring progress and the joint review

- **Signals:** 7-day average body weight, waist, photos every 4 weeks (owned by
  nutrition), plus strength on 2–4 key lifts as e1RM or reps at a fixed load and RIR,
  and the recovery bands (owned by training). Detail:
  [monitoring-adjustment.md](../../nutrition-planning/references/monitoring-adjustment.md).
- **Review every 2 weeks with the joint decision matrix**
  ([coach-handoff.md §8](../../nutrition-planning/references/coach-handoff.md#8-reviews-and-the-joint-decision-matrix)).
  You read strength, RIR drift and bands and set the training action; any energy change
  belongs to `nutrition-coach`. Use 2–4-week trends, never one reading.
- **Strength holding in a deficit is not proof of muscle gain:** strength can rise while
  lean mass stalls (`Murphy 2022` →05). A sustained drop over 2–3 weeks is the more
  useful warning.
- **Body-composition methods** have individual error close to the effects being
  measured (`Tinsley 2021` →05; `Dallman 2024`). Standardize scans (`Nana 2015` →05),
  report ranges and trends, and never present a body-fat percentage as precise.

## 7. Floors and red flags

Hard limits for both coaches, in every mode, over the user's own request:

- **≥1,200 kcal/day**; no sustained loss above ~1% of body weight per week; no VLED/LED,
  which give no long-term advantage and need medical supervision (`Aragon 2026` →05).
- **Energy availability above 30 kcal/kg FFM** (near 45 to maintain); the 30 cut-off is
  debated (`Mountjoy 2023` →05; `Jeppesen 2025`).
- **Deficits above ~25%** only as short, professionally supervised phases, never from
  these skills. No stage-level leanness for non-competitors.
- **Event deadlines:** realistic loss = weeks × the rate band. At 80 kg and 0.5–1%/week
  that is ~0.4–0.8 kg/week, ~1.6–3.2 kg in 4 weeks `[Heuristic]` arithmetic. Offer that,
  plus how to look and feel best on the day ([safety-guardrails.md §7](safety-guardrails.md#7-goal-and-language-guardrails)).
- **Red flags** (low energy availability or REDs signs, eating-disorder signals,
  unintended fast loss): no deficit, no tracking targets, reduce training load, and refer
  with empathy. Full list:
  [populations-safety.md §1](../../nutrition-planning/references/populations-safety.md#1-red-flags-stop-the-deficit-and-refer).
- **After natural contest prep,** hormones can stay suppressed for months
  (`Rossow 2013` →05), and harder preps mean harder recoveries (`Buechel 2025` →05).
  Return to maintenance gradually, with professional support.

## 8. Myths that come up in training conversations

Full table: [library 07 §26](../../../../investigation/07_nutrition_adherence_evidence.md#26-myths-the-app-should-correct).

| Myth | Short answer |
|---|---|
| "Fasted cardio burns more fat" | No advantage over fed cardio (`Schoenfeld 2014` →05); the daily energy balance decides |
| "I'll burn off what I ate with extra cardio" | Exercise is never payment for food; resume the plan at the next meal, no compensation ([adherence-behavior.md §5](../../nutrition-planning/references/adherence-behavior.md#5-lapse-protocol)) |
| "You can't build muscle in a deficit" | Possible in novices, returners and with modest deficits; harder when lean (`Garthe 2011` →05; `Barakat 2020` →05; `Murphy 2022` →05) |
| "My metabolism is damaged" | Adaptive thermogenesis is small and fades; check measurement and adherence first (`Nunes 2022b`) |
| "Diet breaks and refeeds speed up fat loss" | Optional adherence tools, not metabolic hacks (`Peos 2021`; `Byrne 2018` →05 was in non-lifters) |
