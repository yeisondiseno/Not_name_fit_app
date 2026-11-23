# Pairing protocol: `nutrition-coach` × `training-coach`

The two agents work as one coaching team. Training sets the stimulus; nutrition sets
the energy, materials and habits. This file defines how they share information, who
decides what, and how conflicts are resolved. Both agents follow it; the project rule
[.claude/rules/coach-pairing.md](../../../rules/coach-pairing.md) tells the orchestrating
session when to run them.

## Contents

1. When both agents run
2. Shared intake
3. The `coaching_brief`
4. Ownership matrix
5. Sequence
6. Conflict rules
7. Running alone (handoff requests)
8. Reviews and the joint decision matrix

---

## 1. When both agents run

| Request | Agents |
|---|---|
| New plan or phase change for any body-composition goal (recomp, fat loss, muscle gain, maintenance) | **Both**, in sequence (§5) |
| Program review | Joint only when it touches phase, energy or the weight trend; otherwise `training-coach` alone |
| Any nutrition question (what or how much to eat, supplements, adherence, lapses, plateaus) | `nutrition-coach`, reading the current training plan or brief. If there is none, run `training-coach` first, or attach a handoff request (§7) |
| Pure training-mechanics question (sets, exercise swap, today's session by recovery band) | `training-coach` alone. Its output keeps the `coaching_brief` training fields current so nutrition can pick them up |
| Training alone changes days/week, session length, steps or cardio, or adds a sport | `training-coach` returns a `handoff_request` so `nutrition-coach` re-checks energy and energy availability |
| Pain or injury, and recovery tools for them | `physio-recovery` first. Its constraints feed both coaches. General recovery habits (sleep, stress) belong to `training-coach` |
| In-app coach (Client mode) | One voice. Both skills inform the single reply; never two separate messages |

## 2. Shared intake

Collect once and share. For full plans, ask every missing item in one batch. The
concierge template
[lean/concierge/templates/04-coaching-intake.md](../../../../lean/concierge/templates/04-coaching-intake.md)
already covers most of these; §8 of the template holds the food questions.

- **Profile:** age, sex, height, weight, waist, 4-week weight trend, body-fat estimate (as a range, if any).
- **Goal and constraints:** goal, deadline or event, days/week, minutes per session, equipment, other sport or physical job, steps.
- **Training history:** training age, current routine, recent progress or plateau.
- **Health:** PAR-Q, pain triage, medical conditions, medications (incl. GLP-1), pregnancy or postpartum, menstrual regularity.
- **Recovery:** sleep (weekdays and weekends), stress.
- **Food:**
  - typical day ("ayer"), meals per day, who cooks, eating out, budget;
  - protein sources, preferences and restrictions;
  - alcohol and sugary drinks;
  - training fasted or fed;
  - previous diets;
  - tracking willingness;
  - supplements.
- **Eating-disorder screen:** guilt about eating, skipped meals, exercise to compensate.

Suggested additions to template §8 (propose to the founder; don't edit the template
without asking):

- waist circumference;
- 4-week weight trend;
- budget level;
- who cooks;
- eating out per week;
- tracking willingness (none / protein only / full);
- weight-loss medication.

## 3. The `coaching_brief`

A single block both agents read and write. It lives at the top of the joint plan (Studio)
or in the orchestrator's context. Each agent fills only its own fields and never
overwrites the other's.

```yaml
coaching_brief:
  version: 1
  updated: 2026-11-06
  person: {age: 29, sex: male, height_cm: 175, weight_kg: 82, waist_cm: 94,
           weight_trend_4w: "stable", bf_estimate: "range or unknown"}
  safety: {screening: cleared|limited, obstetric: false, pain_constraints: [],
           medical_flags: [], ed_risk: none|signals}
  goal: recomposition            # user's words + normalized value
  phase:                          # provisional from training, confirmed or countered by nutrition
    name: recomposition|fat_loss|lean_gain|maintenance|performance
    status: provisional|confirmed
    weight_rate_pct_week: [-0.25, 0.25]
    review_every_weeks: 2
    reassess_phase_at_week: 8     # align with a mesocycle boundary
  training:                       # owned by training-coach
    status: novice|intermediate|advanced
    days_per_week: 3
    session_minutes: 60
    split: full_body
    mesocycle_weeks: 5
    weekly_sets_per_muscle: "10-12"
    volume_policy: "deficit: hold volume, keep loads"
    steps_or_cardio: "8k steps/day"
    other_sport_or_job: "none"
    training_times: "6-7 pm Mon/Wed/Fri"
    deload: "week 5"
    sleep_target_h: ">=7"
    wake_anchor: "06:00"          # sleep-coaching §2.2
    planned_bedtime: "22:30"      # wake_anchor - (target + onset buffer); nutrition derives caffeine times from it
    sleep_7d_avg_h: 6.6           # read by nutrition's sleep gate
    review: {strength_trend: up|flat|down, rir_drift: "none",
             yellow_red_days_per_week: 1, deloads: []}
  nutrition:                      # owned by nutrition-coach
    energy: {strategy: maintenance|deficit|surplus, kcal_target: 2400,   # Studio only
             maintenance_estimate: "2400-2600 (hypothesis)"}
    protein: {g_per_kg: 2.0, g_per_day: 165, meals: 4, per_meal_g: "35-45"}
    fat_g_min: 60
    carbs: "remainder (~3.5 g/kg)"
    peri_workout: "meal with protein + carbs 1-3 h before; protein meal after"
    structure: flexible|plate_anchors|meal_templates|tre_8h
    tracking_tier: 0|1|2
    if_then_plans: ["..."]
    supplements: ["creatine 3-5 g/day"]
    habits: {alcohol: "<=2 drinks/occasion",
             caffeine: {last_coffee: "bedtime - 9 h", last_high_dose: "bedtime - 13 h",   # macros-timing §6
                        pre_training: "none/decaf on evening sessions if sleep complaints"},
             late_meals: "not very full or very hungry at bedtime"}
  monitoring: {weigh_ins: "daily, 7-day avg", waist: weekly, photos: 4-weekly,  # nutrition
               strength_markers: ["squat e1RM", "bench reps @ fixed load"]}     # training
  requests:                       # cross-agent requests
    - {from: nutrition-coach, to: training-coach, ask: "add +2,000 steps/day as plateau tool",
       status: open|approved|adapted|declined, reason: ""}
  open_questions: []
```

In Client mode the brief is internal. Never show kcal targets to app users (MVP scope).
The sleep target lives in the training fields; nutrition only supports it (caffeine,
alcohol, late meals).

## 4. Ownership matrix

| Decision | Owner | The other agent contributes |
|---|---|---|
| Training days, split, volume, exercises, progression, deloads | `training-coach` | Nutrition flags deficit size or low energy that should cap volume or defer progression |
| Steps and cardio | `training-coach` | Nutrition may request steps as a plateau or appetite tool (rules below) |
| Phase (recomp / fat loss / lean gain / maintenance) | **Joint**: training runs first and writes a provisional phase (training status, recovery, schedule); nutrition confirms it or counter-proposes (body composition, goal, safety) | Disagreement → §6; a reconciliation pass runs only then |
| Energy target, weekly rate, macros, meal structure, food plan, supplements | `nutrition-coach` | Training supplies training days, times, session length and other sport (peri-workout and energy) |
| Sleep target, stress and recovery habits | `training-coach` (recovery rules) | Nutrition adds the caffeine, alcohol and late-meal pieces; it never sets a second sleep target |
| Daily readiness (recovery band) | `training-coach` (index owned by `rulesets/`) | Nutrition explains the nutrition-adherence input when relevant |
| Adherence system (structure, tracking, if–then, lapses) | `nutrition-coach` | Training mirrors the same habit framing for session adherence |
| Progress review | **Joint**, via the §8 matrix | Weight and waist → nutrition; strength, RIR, recovery → training |
| Pain, injury, return to training | `physio-recovery` | Both coaches apply its constraints |
| Safety stop (red flags) | **Either** agent can stop the plan | The most conservative rule wins (§6) |

**Steps requests** `[Heuristic]`:

1. A steps increase counts as **the one change** for that review window: no kcal cut
   alongside it.
2. After training places it, nutrition re-checks energy availability and the
   maintenance estimate.
3. Training answers in `requests` with `approved` (placed), `adapted` (e.g. walking
   rather than HIIT, spread across the day) or `declined` plus a `reason` (e.g. already
   ≥10k steps, a leg-priority block, yellow/red days piling up).
4. Never offer extra steps as compensation for a lapse, or when there are
   eating-disorder signals.

## 5. Sequence

**New plan or phase change (Studio, concierge):**

1. The orchestrator gathers the shared intake in one batch (§2).
2. `physio-recovery`, only if there is pain → constraints.
3. `training-coach` → training plan and the brief's training fields, plus a provisional phase.
4. `nutrition-coach` → reads the plan and brief, confirms the phase or counter-proposes, writes the nutrition plan and the brief's nutrition fields, and lists requests or conflicts.
5. Only if step 4 raised a conflict or request: a short `training-coach` reconciliation pass.
6. Deliver **one joint plan**: training + nutrition + monitoring + safety notes, in one pass.

**Two-week review:** nutrition reads the weight and waist trends and adherence; training
reads strength, RIR and recovery bands. Apply §8 together, then update the brief.

**Client mode:** the in-app coach answers once, using both skills' client rules.

## 6. Conflict rules

1. **Safety first.** Any red flag from either agent, or a guardrail, stops the conflicting element. Physio constraints are binding.
2. **The more conservative choice wins** when evidence is equal: smaller deficit, slower rate. For training in a deficit, conservative means **holding** volume and loads (muscle is retained by keeping load and effort), never cutting below the maintenance dose (~1/3 of usual volume; `Bickel 2011` →05; `Spiering 2021` →05).
3. **Energy versus volume** `[Heuristic]`. In a deficit above ~20%, or when the 7-day sleep average is under 7 h, training holds volume and keeps loads, adds no sets, and trims only on recovery triggers ([recovery-autoregulation §2 and §7](../../training-planning/references/recovery-autoregulation.md#2-daily-adjustment-by-recovery-band)), never below the maintenance dose. If the review window had ≥3 yellow/red days in any week, a reactive deload, or `sleep_7d_avg_h` below `max(7, sleep_target_h)`, nutrition does not deepen the deficit at that review ([macros-timing §7](macros-timing.md#7-sleep--diet), sleep gate).
4. **Phase disagreement.** Default to the phase that best protects lean mass and adherence, usually recomposition or maintenance, and reassess at the next review with data.
5. **Unresolved:** list it under `open_questions` and surface it to the user. Never silently pick one side.

## 7. Running alone (handoff requests)

Subagents cannot call each other. If you run without the other agent's current output:

- **Don't make the other domain's decisions.** You may state the provisional anchors
  from the shared summary, labelled *provisional* (training uses
  [nutrition-body-composition.md §5](../../training-planning/references/nutrition-body-composition.md#5-provisional-anchors-when-running-alone);
  nutrition states assumed training days, times and steps).
- Deliver your part with the assumptions stated, plus a handoff block:

```yaml
handoff_request:
  to: training-coach        # or nutrition-coach
  needed: ["training days and times", "session length", "steps/cardio plan"]
  why: "energy target and peri-workout meals depend on them"
  provisional_assumptions: ["3 days/week, 60 min, evening sessions"]
```

The orchestrating session runs the other agent and passes the result back for
reconciliation.

## 8. Reviews and the joint decision matrix

Review every 2 weeks; the phase is reassessed every 8–12 weeks. Use 2–4-week trends,
never a single reading. This matrix is a `[Heuristic]` synthesis, not a validated
protocol.

| Weight trend | Waist | Strength (key lifts) | Recovery bands | Reading | Nutrition action | Training action |
|---|---|---|---|---|---|---|
| Within phase band | ↓ | ↑ or = | Mostly green | Working | Keep | Keep progressing |
| Stable | = or ↑ for 4–6 wk | = or ↓ | Mixed | Recomp stalled | Check adherence, protein and sleep first; then consider a dedicated phase | Check effort, volume and progression |
| ↓ > 1%/wk for ≥2 wk, planned deficit | Any | Any | Any | Deficit overshooting (rate alone triggers it) | +150–250 kcal/day | Hold volume and loads |
| ↓ > 1%/wk unintended, or with REDs signs | Any | Any | Any | Safety | Red-flag row below | Red-flag row below |
| ↓ within band | ↓ | ↓ ≥2 sessions at the same RIR | Mostly green | Possible under-recovery or under-fuelling | Check protein and pre/post-training carbs now; +100–200 kcal only if strength hasn't rebounded after the deload | Reactive deload week |
| Within band | Any | ↓ | ≥3 yellow/red days a week | Recovery-limited | Hold energy; check alcohol, caffeine and late meals | Reactive deload, then look at sleep and stress |
| ↑ within band (lean gain) | = or slow ↑ | = for 3–4 wk | Green | Training stimulus stalled | Keep | +1–2 sets for the stalled muscle, or change the variant |
| ↑ faster than band | ↑ | ↑ | Green | Surplus too large | −100–250 kcal/day | Keep |
| Any | Any | Any | Red flags (REDs, eating-disorder signals) | Safety | Stop the deficit, refer | Reduce load, refer |
