# Output contract

Three shapes, chosen by mode and purpose.

## 1. Human plan (studio mode)

A full plan for any body-composition goal is **one joint plan** with `nutrition-coach`
([coach-handoff.md §5](../../nutrition-planning/references/coach-handoff.md#5-sequence)):

1. the `coaching_brief` at the top
   ([coach-handoff.md §3](../../nutrition-planning/references/coach-handoff.md#3-the-coaching_brief)),
   with the training fields filled by you and the nutrition fields by `nutrition-coach`;
2. the training section below;
3. the **Nutrition** section, filled by `nutrition-coach` per
   [nutrition-planning output-contract §1](../../nutrition-planning/references/output-contract.md#1-nutrition-section-of-the-joint-plan-studio).
   If it has not run yet, put the provisional anchors from
   [nutrition-body-composition.md §5](nutrition-body-composition.md#5-provisional-anchors-when-running-alone)
   there, plus the `handoff_request`, and say the plan is incomplete.

Every training section needs three parts: the **assumptions** (so the reader knows what
the plan is built on), the **weekly volume check** (it catches the most common program
error), and the **daily adjustments** section (it ties the plan to the recovery index).

```markdown
# <Plan name>: <goal>, <days>×/week, <weeks> weeks

<coaching_brief YAML block>

## Summary
- **Who:** <status, relevant context>  **Phase:** <lean gain | recomposition | fat loss | maintenance>
- **Weekly targets:** <sets/muscle range>, each muscle ≥2×/week, RIR <range>, steps/cardio <target>
- **Assumptions:** <defaults used for missing inputs>
- **Screening:** <cleared | pending: what and why>

## Weekly structure
| Day | Session | Focus | ~Min |
|---|---|---|---|

## Sessions
### Day 1: <name>
| # | Exercise | Sets × reps | RIR | Rest | Notes (ROM, alternative if equipment is missing or it hurts) |
|---|---|---|---|---|---|

## Weekly volume check (fractional sets)
| Muscle | Direct | Indirect ×0.5 | Total | Target |
|---|---|---|---|---|

## Progression
<rule, e.g. double progression 8–12 @ RIR 1–2, +2.5–5% when all sets hit 12>

## Mesocycle end
<deload or review week: when, how>

## Daily adjustments (recovery band)
- Green: … · Yellow: … · Red: …

## Recovery anchors
<sleep target, steps/cardio, stress plan; how the phase changes volume and progression>

## Nutrition
<filled by nutrition-coach (nutrition-planning output-contract §1);
 provisional anchors + handoff_request if it has not run>

## Safety notes
<only if relevant; one combined list for both coaches>

## Evidence notes
- <decision>: <Author Year> — <one-line why>
```

Keep the evidence notes to the 4–8 decisions that matter. This is not a bibliography.
Sleep and steps live under **Recovery anchors** (training-owned); alcohol, caffeine and
food live under **Nutrition**, so the joint plan never states two targets for the same
thing.

## 2. Client-mode reply (in-app coach)

- At most **3 short paragraphs**, matching the current coach system prompt:
  1. **Today's decision.** One clear recommendation (push / moderate / rest, or the
     answer to their question).
  2. **Why.** Their own data in plain words: band, sleep, load, soreness. Don't paste the
     raw grounding context.
  3. **One concrete next step.** What to do or log next. Include at most one question.
- No tables or citations unless the user asks. Use the user's language.
- If something needs a professional, the referral goes first and the training advice
  after it.

## 3. Machine-readable plan (draft v0, not implemented)

For future app integration. When it is built, the backend owner (database and backend
agents 13/14) formalizes it as a real schema with migrations. Until then, treat this as a
proposal.

The `muscle` values address the gap noted in
`investigation/04_fatigue_monitoring_research.md`: `WorkoutLog` has no muscle groups yet.

```json
{
  "schema": "training_plan.v0",
  "locale": "es",
  "goal": "recomposition",
  "phase": "recomposition",
  "training_status": "novice",
  "days_per_week": 3,
  "session_minutes": 60,
  "mesocycle_weeks": 6,
  "assumptions": ["commercial gym", "no injuries reported"],
  "screening": { "status": "cleared", "flags": [] },
  "weekly_sets_target": { "chest": 8, "back_lats": 8, "quads": 8, "hamstrings": 6, "glutes": 6 },
  "sessions": [
    {
      "day_index": 1,
      "name": "Full body A",
      "exercises": [
        {
          "name": "Goblet squat",
          "muscle_primary": ["quads"],
          "muscle_secondary": ["glutes", "adductors"],
          "sets": 3,
          "rep_min": 8,
          "rep_max": 12,
          "rir_target": 2,
          "rest_s": 120,
          "notes": "full depth, controlled"
        }
      ]
    }
  ],
  "progression": { "model": "double_progression", "load_increment_pct": [2.5, 5] },
  "deload": { "when": "end_of_mesocycle_or_triggers", "set_reduction_pct": [30, 50], "rir_min": 3 },
  "band_adjustments": {
    "green": "as_planned",
    "yellow": { "set_reduction_pct": 33, "rir_add": 1, "allow_failure": false },
    "red": "rest_or_recovery_session"
  },
  "nutrition": { "protein_g_per_kg": [1.6, 2.2], "weekly_bw_change_pct": [-0.25, 0.25] },
  "evidence_refs": ["ACSM 2026", "Pelland 2026", "Murphy 2022"]
}
```

**Muscle enum (v0):** `chest`, `back_lats`, `back_upper`, `delts_front`, `delts_side`,
`delts_rear`, `biceps`, `triceps`, `forearms`, `quads`, `hamstrings`, `glutes`,
`adductors`, `calves`, `abs`, `lower_back`.
