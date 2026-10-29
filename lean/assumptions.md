# Assumptions — Not_name_fit_app — Cycle 1

| Field | Value |
| ----- | ----- |
| **Date** | October 19, 2026 |
| **Owner** | Agent 24 — Lean Strategist |
| **Source** | [`lean-canvas.md`](lean-canvas.md) (all boxes `[assumed]`) |
| **Scoring** | Risk = how badly the business breaks if wrong (1–5). Uncertainty = how little evidence we have (1–5). Score = Risk × Uncertainty. Ties break toward problem-side assumptions (problem/solution fit before product/market fit). |

| ID | Assumption | Canvas box | Risk (1–5) | Uncertainty (1–5) | Score | Rank | Test method |
| -- | ---------- | ---------- | ---------- | ------------------ | ----- | ---- | ----------- |
| A-002 | Recovery / accumulated fatigue ranks among the top-3 training frustrations of the segment, above or alongside nutrition, visible results, motivation, and time. | Problem | 5 | 5 | 25 | 1 | Survey + interviews |
| A-007 | Users change what they do (intensity, rest day) because of a daily push / go-light / rest recommendation. | Solution | 5 | 5 | 25 | 2 | Concierge pilot |
| A-001 | Most of the segment had at least one fatigue episode (plateau, injury, burnout, persistent soreness) in the last 6 months, and it affected them. | Problem | 5 | 4 | 20 | 3 | Survey + interviews |
| A-004 | Wearable readiness scores do not already solve the problem for this segment: most don't have one, or don't trust / act on it. | Existing alternatives | 4 | 5 | 20 | 4 | Survey + interviews |
| A-006 | Users will log sleep, workout, and check-in manually every day (~30 s) without a wearable. | Solution | 5 | 4 | 20 | 5 | Survey (weak signal) → concierge pilot |
| A-003 | Early adopters are already actively trying to manage recovery and are not satisfied with their current method. | Early adopters | 4 | 4 | 16 | 6 | Survey + interviews |
| A-005 | The segment lacks a reliable way to decide "push / go light / rest" today (trains by feel or follows a fixed plan regardless of state). | Problem | 4 | 4 | 16 | 7 | Survey + interviews |
| A-010 | The segment can be reached at low cost through Spanish fitness content (TikTok, Instagram, YouTube), gyms/boxes, and WhatsApp communities. | Channels | 4 | 4 | 16 | 8 | Survey distribution (responses per channel) + smoke test |
| A-011 | The segment already spends money on training help (coach, app, program) and would pay ~USD 4–6/month. | Revenue | 4 | 4 | 16 | 9 | Survey (past spend only) → deferred |
| A-008 | Spanish-native experience matters: English-first apps are a real barrier for the segment. | UVP | 3 | 3 | 9 | 10 | Interviews |
| A-012 | Users trust an AI coach with their health data and recommendations. | Solution | 3 | 3 | 9 | 11 | Interviews + concierge pilot |
| A-013 | The right beachhead is adults 25–45 in Colombia training ≥3×/week (vs. another age, sport, or frequency). | Customer segments | 3 | 3 | 9 | 12 | Survey segmentation |
| A-009 | The segment mostly uses mid-range Android phones. | Customer segments | 2 | 2 | 4 | 13 | Survey |

### v2 additions (2026-10-29, from PRD v2 §3.2)

Ranked on the same scale. Combined position shows where each one falls in the full list above (ties break toward problem-side, then lower ID). They are **solution/product** bets: none of them is tested before A-001, A-002, A-006 and A-007 pass Gate G1 in [`experiment-card.md`](experiment-card.md).

| ID | Ex | Assumption | Slice | Risk | Uncertainty | Score | Combined position | Test |
| -- | -- | ---------- | ----- | ---- | ----------- | ----- | ----------------- | ---- |
| A-014 | CA-2 | A guided, band-adjusted plan keeps users in the daily loop (≥ 4 check-in days/week) at least as well as a human-delivered daily recommendation | B, C | 4 | 5 | 20 | After A-006 (score 20) | EXP-003 |
| A-015 | CA-3 | Users log an outcome for planned sessions; a meaningful share adds per-exercise detail | B | 4 | 4 | 16 | After A-011 (score 16) | EXP-003 |
| A-018 | CA-5 | Users accept server-validated coach proposals often enough to justify the proposal system | E | 3 | 5 | 15 | After A-015 | EXP-005 |
| A-016 | CA-1 | Users complete a mandatory ≈ 90 s onboarding with a health check without abandoning at a rate that kills acquisition | A | 3 | 4 | 12 | After A-018 | EXP-003 |
| A-017 | CA-4 | Habit anchors (protein per meal, weekly weight rate) without calorie counting are followed | D | 3 | 4 | 12 | After A-016 | EXP-004 |

## Cycle 1 focus

1. **A-002 + A-001 (problem):** survey ([`survey-v1.md`](survey-v1.md)) to size and rank the problem, then 30+ problem interviews recruited from it.
2. **A-007 (behavior change):** WhatsApp concierge pilot with 10–15 early adopters recruited from the survey — only if the problem assumptions hold.

The survey also collects secondary signal on A-003, A-004, A-005, A-006, A-009, A-010, A-011, and A-013. A-007, A-008, and A-012 cannot be answered by a survey; they need interviews or the concierge pilot.

## What would have to be true

- A meaningful share of people who train ≥3×/week in Colombia live with accumulated fatigue as a recurring, costly problem — not a once-a-year annoyance.
- They rank it as a top problem, not below "what to eat" or "seeing results."
- Their current method (feel, fixed plan, wearable score, coach) leaves a gap they recognize.
- They are willing to give ~30 seconds a day of manual input in exchange for a clear daily decision.
- They actually follow that decision often enough to see value.

## What evidence would make us abandon this

- Fewer than 20% of qualified respondents report a fatigue episode in the last 6 months (A-001).
- Recovery / fatigue is in the top-3 frustrations of fewer than 10% of qualified respondents, **or** another frustration is chosen at least twice as often (A-002). This would be input for a **customer-need pivot**, decided by Agent 26.
- Most respondents with a wearable already act on its readiness score and are satisfied (A-004).
- In the concierge pilot, fewer than 40% of participants still answer the daily check-in at day 14, or they follow the recommendation on fewer than 30% of days (A-006, A-007).

## Domain pacing

Default **1–2 week experiment loop**, 90-day validation cycle. This is consumer health and wellness, not a regulated medical device. However, recommendations touch physical health: the concierge pilot must keep the PRD safeguards (no medical diagnosis, refer to a professional on acute pain or injury, non-aversive language). The survey and pilot collect health data, so they need explicit consent under Colombian data protection law (Ley 1581 de 2012).
