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

### Interim re-rank (2026-11-03, survey v1.0 batch: 10 qualified, not decision-grade)

Source: [`survey-v1-readout.md`](survey-v1-readout.md). Only **uncertainty** moves, and only where the batch gives
a direction that holds even with wide intervals. Risk scores are unchanged. Nothing here is a
success, kill or ITERATE call: those wait for n ≥ 100 ([`experiment-card.md`](experiment-card.md) §1).
The original table above stays as the 2026-10-19 baseline.

| Rank | ID | Risk | Uncertainty (was → now) | Score (was → now) | Interim signal | Direction |
| ---- | -- | ---- | ----------------------- | ----------------- | -------------- | --------- |
| 1 | A-002 | 5 | 5 → 5 | 25 → 25 | Recovery in top-3 1/10. Time 6/10 and consistency 5/10 are 5–6× more frequent. Merged P11 option (v1.0 defect) keeps uncertainty at 5 | **Against**: leaning to the kill zone |
| 2 | A-019 *(candidate)* | 5 | 5 | 25 | New. See below | Untested |
| 3 | A-007 | 5 | 5 → 5 | 25 → 25 | No survey can test it | — |
| 4 | A-006 | 5 | 4 → 4 | 20 → 20 | 5/10 never log anything; 2/10 log weekly or more | Weakly against |
| 5 | A-003 | 4 | 4 → 4 | 16 → 16 | All 10 do something to recover, but satisfaction is not measured; P10 shows cheap self-fixes | Weakly against "not satisfied" |
| 6 | A-004 | 4 | 5 → 4 | 20 → 16 | 0/6 wearable owners act on a score; 4/6 don't know it exists | For |
| 7 | A-010 | 4 | 4 → 4 | 16 → 16 | Not measurable (no `canal`). Instagram 7/10, YouTube 6/10, TikTok 1/10 | Mixed: TikTok weaker than assumed |
| 8 | A-011 | 4 | 4 → 4 | 16 → 16 | 1/16 paid for an app; spend goes to gym and supplements | Weakly against |
| 9 | A-001 | 5 | 4 → 3 | 20 → 15 | 10/10 had an episode (95% CI 72–100%) | For (convenience sample; P7 lists only problems) |
| 10 | A-005 | 4 | 4 → 3 | 16 → 12 | 9/10 decide by feel, a fixed plan, or don't think about it | For, but "by feel" may be a method that works for them |
| 11 | A-013 | 3 | 3 → 3 | 9 → 9 | 6/16 train ≤ 2×/week; consistency is in the top-3 for 6/6 of them | Open |
| 12 | A-008 | 3 | 3 → 3 | 9 → 9 | No data | — |
| 13 | A-012 | 3 | 3 → 3 | 9 → 9 | No data | — |
| 14 | A-009 | 2 | 2 → 1 | 4 → 2 | Android 8/10 | For |

v2 additions (A-014…A-018) are unchanged and stay behind Gate G1.

**Desk corroboration ([`voc-001-play-reviews.md`](voc-001-play-reviews.md), 2026-11-03).** About 7,000
Spanish Google Play reviews of training apps mention consistency + time ≈ 6.8× more than recovery. That
passes the pre-registered 2× line and points the same way as the survey for A-002 (against) and A-019
(for). Readiness scores appear in 0.6% of wearable-app reviews, and only 1 reviewer acts on one (A-004
for, plus a low-demand warning). Desk data does not change any score: uncertainty only moves on target-segment
evidence. Two new inputs for the canvas:

- Competitors already offered in Spanish (Gym WP, FitAI) ship per-muscle recovery maps that users praise.
- Users value recovery as "which muscles can I train today, inside my plan", not as a standalone
  readiness number.

**A-019 (candidate, problem):** *For the segment, keeping consistency with limited and changing time
is the #1 training pain, and a daily "what do I do today with the time and energy I have" decision
reduces skipped sessions.*

- Canvas box: Problem. Risk 5, uncertainty 5, score 25.
- Test: problem interviews (Agent 25), which must separate "cansancio" from "constancia". No build,
  and no survey change beyond v1.1.
- Status: **candidate only.** It enters the cycle focus only if A-002 is confirmed in the kill zone at
  n ≥ 100, or if ≥ 10 coded interviews support it. Adopting it as the wedge is a customer-need pivot,
  so Agent 26 decides it, not this file.

### v3 additions (2026-11-11, from `planing/app-flow.md` v3)

Same scale. All are **solution/product or segment** bets. They are built under the 2026-10-29 override
(see [`learning-log.md`](learning-log.md), entry 2026-11-11), so they are **not** gated by G1. They are
learned from **real-client observation**, with no A/B. **Thresholds: to be defined with the first data,
set by the PO before each run.** None is pre-registered here, and none changes the card.

| ID | Assumption | Slice | Risk | Uncertainty | Score | Combined position | Observed through (events only, no values) | Threshold |
| -- | ---------- | ----- | ---- | ----------- | ----- | ----------------- | ------------------------------------------ | --------- |
| A-022 | **DEFERRED / descriptive (PO, 2026-11-11).** The first real clients (US, English, imperial units) are an adequate stand-in for, or a better beachhead than, the canvas segment (adults 25–45 in Colombia, es-CO). **Status: not tested.** The real-client test stays in Colombia, so the segment stays as in the canvas; US data, if any, is descriptive only and does not count toward EXP-003, G1 or G2. iOS not decided. Reopens only if the PO opens a US cohort | All | 4 | 5 | 20 (frozen; not on the cycle's critical path) | Was with A-014 / A-006; now **parked**, out of the active ranking | Region tag on every funnel; US data read separately and never pooled with Colombia | None. Not applicable while deferred |
| A-021 | Home users who declare an equipment inventory with exact weights complete the plan the inventory yields (inventory finished, plan feasible for the days asked, sessions done) | B | 4 | 4 | 16 | With A-015 / A-011 (16) | Inventory started / completed / abandoned; days offered vs asked; sessions done per plan place | To define with the first data |
| A-024 | Per-set logging inside a guided session is completed often enough to feed progression, without hurting session completion (this is separate from the 30 s daily loop of A-006) | B | 4 | 4 | 16 | With A-015 (16) | Sets logged ÷ planned sets (counts); session outcome mix `done / adjusted / partial / skipped`; exits mid-session | To define with the first data |
| A-025 | Users accept a mesocycle-closing proposal built from their own data. Caveat: only users who last 4 weeks ever see it (survivor bias), and it is a system card, not a coach proposal, so it is **not** pooled into EXP-005 / A-018 | B | 3 | 5 | 15 | With A-018 (15) | Closing proposal shown / accepted / not now; users reaching week 4 ÷ users with a plan | To define with the first data |
| A-020 | Moving questions out of onboarding into a mini-onboarding per block (Training, Food, Sleep) raises activation without leaving users who never open a block unscreened or unplanned | A | 3 | 4 | 12 | With A-016 / A-017 (12) | Funnel A: consent → 4 data saved. Funnel B: Training mini-onboarding start → plan reveal. Share of users who reach Today but never open Training | To define with the first data |
| A-026 | A daily-routine Home (strength / complementary / walk or rest) plus a manual walk form (minutes or steps) is used daily; hand-entered walks are logged, not ignored | C | 3 | 4 | 12 | With A-016 / A-017 (12) | Routine items shown vs opened vs completed, by kind; walk logged by input mode | To define with the first data |
| A-023 | **DEFERRED / descriptive (depends on the US cohort).** Defaulting units by device region (imperial in the US, metric elsewhere), always editable, is the right default. In a Colombian test the default is metric, so the imperial branch is not exercised | A | 2 | 3 | 6 | After A-013 (9); parked | Share of users who change the default unit (boolean), by region; descriptive only | None. Not applicable while deferred |

Notes:

- **A-016 is superseded in v3, not edited.** "Onboarding completion" as pre-registered (consent → "Start my plan") cannot be measured the same way, because the plan reveal moved to the Training mini-onboarding. A-020 replaces it as the working assumption; the card's thresholds for A-016 stay in the card, unevaluated for v3.
- **No new top-ranked assumption.** Nothing in v3 outranks A-002 and A-007 (both 25). The riskiest open question for this cycle is still the problem and the behavior-change assumptions behind EXP-001 and EXP-002.
- **A-022 resolved as deferred (PO, 2026-11-11).** v3 designs for US clients and imperial units, but the real-client test stays in Colombia (es-CO), so the canvas segment is unchanged and no segment drift is open. The US cohort is descriptive only. A **customer-segment** pivot stays Agent 26's call with evidence; none is raised.
- **Cohort dependence of the other v3 assumptions.** A-020, A-024, A-025 and A-026 do not depend on the US cohort and are read on Colombian users. **A-021** (equipment inventory) is read on Colombian users too; the US-typical increments in `app-flow.md` §6.7 (5 lb steps, 45 lb bar, plates) are a market assumption and are **deferred**, not tested. With A-022 and A-023 parked, the active v3 list is A-021, A-024, A-025, A-020, A-026 (thresholds still to define with the first data, set by the PO before each run).
- Vetoed as inputs for all of the above: total users, signups, downloads, total sets or sessions logged without a denominator.

## Cycle 1 focus

> **2026-11-03 update.** Focus unchanged in order, with one addition: problem interviews now probe
> A-002 against A-019 explicitly. EXP-001 fielding is extended once to 2026-11-10 with instrument v1.1
> (see [`survey-v1.md`](survey-v1.md) § Fielding log).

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
