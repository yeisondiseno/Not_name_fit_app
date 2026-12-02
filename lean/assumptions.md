# Assumptions — Not_name_fit_app — Cycle 1

| Field | Value |
| ----- | ----- |
| **Date** | October 19, 2026 (baseline). **[v4] revision: December 1, 2026.** |
| **Owner** | Agent 24 — Lean Strategist |
| **Source** | [`lean-canvas.md`](lean-canvas.md) (all boxes `[assumed]`). **[v4]** canvas revision 2026-12-01, `planing/implementation-plan.md` steps 160–196, `lean/learning-log.md` founder override 2026-12-01. |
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

### [v4] additions (2026-12-01, weight-loss pivot)

**[v4] replaces** the cycle-1 focus for the build that is starting now. It does not delete the tables above, and it does not adopt A-019. Every row below is `[assumed]`. The founder override of 2026-12-01 (`lean/learning-log.md`) says build now and validate in production. These assumptions are **read at implementation-plan Step 196**, not pre-build. No new experiment card is opened here. Thresholds are **not** set in this file (V4-D8: the founder writes them before the reading, never after).

Next free ID on this date, read from the tables above, was **A-027**. It is reserved for the EXP-007 candidate so the A-020 clash is fixed before the v4 sequence. v4 assumptions are **A-028…A-032**.

Ties still break toward problem-side assumptions, then lower ID. Scores use the same 1–5 × 1–5 scale. Nothing here is a success, kill, or persevere call. Agent 26 makes that call at Step 196, in `lean/pivot-decision.md`.

**A-019 stays candidate / not adopted.** The v4 wedge (fat loss + little time) is the direction A-019 pointed at, narrowed further. Adopting A-019 as the wedge is still a customer-need pivot for Agent 26. The override builds that direction anyway. This section does not record the pivot as evidence. A-032 is the production assumption that links to A-019 and to the EXP-006 draft.

**[v4] supersedes, without editing the rows:** A-002 is no longer the wedge this build aims at (A-032 is the problem bet). A-007 is no longer the behaviour bet (A-028 is: follow the minimum plan; **"Energía de hoy"** still picks the session version). A-020's Sleep mini-onboarding and plan-reveal path are replaced for a new user by **"Tu ruta de 7 días"** (A-029). A-020's row is unchanged and is not renumbered. A-024 (per-set logging with load and RIR) does not apply inside `beginner` (A-030). A-026 (daily routine list) is narrowed: **Plan del día** is the Today hero (A-028).

#### ID clash — A-027 (EXP-007 candidate, not a v4 product bet)

The draft `lean/concierge/participants/P3/borrador-EXP-007.md` called a new assumption "A-020 candidata". A-020 already exists (v3: mini-onboarding per block). The reference in that draft now says **A-027**. Nothing else in that draft was edited. The sentence there that says the assumption does not enter this file until there is a decision is now stale: it is entered here as **candidate / not adopted**, which is not a decision to adopt it.

| ID | Assumption | Canvas box | Risk | Uncertainty | Score | Combined position | Test | Status |
| -- | ---------- | ---------- | ---- | ----------- | ----- | ----------------- | ---- | ------ |
| A-027 | A goal-based personalized plan with human follow-up is something people both use and pay for. Source wording in the EXP-007 draft (Spanish): "Un plan personalizado por objetivo, con seguimiento humano, es algo que la gente usa y por lo que paga". | Revenue (and Solution: human delivery) | 4 | 5 | 20 | **Not ranked.** A score of 20 would sit with A-014. Excluded from the active list because it is not adopted. | EXP-007, only if the founder pre-registers that draft. It does not gate v4. Learning-log 2026-12-01: EXP-007 informs Phase 2 (human coach, payments). | **Candidate / not adopted (2026-12-01).** Adopting it as the wedge is a pivot Agent 26 decides. Not a v4 slice assumption. |

#### v4 assumptions — read at Step 196, not pre-build

| ID | Assumption | Slice | Risk | Uncertainty | Score | Combined position | Observed through (events only, no values) | Threshold |
| -- | ---------- | ----- | ---- | ----------- | ----- | ----------------- | ------------------------------------------ | --------- |
| A-032 | **(e)** The weight-loss promise pulls more qualified users than the recovery promise. Links to **A-019** (candidate, not adopted) and to [`exp-006-ads-smoke-test-draft.md`](exp-006-ads-smoke-test-draft.md) (not pre-registered). That draft's arm B is consistency / time, not fat loss; this row does not rewrite the draft. | — (no in-app A/B; A/B is out of this cycle) | 5 | 5 | 25 | After A-002 and A-019, before A-007 (score 25, problem-side) | **Read at Step 196, not pre-build.** Step 196 has no recovery arm, so the cohort recruited on the fat-loss promise is the production signal (north star, qualified enough to be in the active weekly cohort). A head-to-head against recovery stays the EXP-006 draft. | Not set here. Not pre-build. A single-arm cohort does not by itself prove "more than recovery". |
| A-028 | **(a)** People with little time who want to lose fat will follow a minimum daily plan in the app: **Plan del día** (≤ 3 items, exactly one primary CTA) on a normal day, and **Día mínimo** ("¿Día complicado? Haz lo mínimo" → move: `minimal` session 15–20 min or a 10-minute walk, plus protein at the next meal) on a hard day. The minimum day counts as a complete day. | 9, 14 | 5 | 5 | 25 | After A-007 (score 25, solution). **[v4]** working behaviour bet | **Read at Step 196, not pre-build.** North star: % of the active weekly cohort, weeks 3–4, with ≥ 75% of planned sessions done or partial and ≥ 3 days with food logged. Session outcome and food-log days only. No health values. | Not set here. V4-D8: founder writes it before the Step 196 reading. |
| A-031 | **(d)** A 4-week promise ("Tu ruta de 4 semanas") is enough to retain users to week 4. No 12–16-week claim until chained mesocycles ship (V4-D1). | 8, 14 | 4 | 5 | 20 | With A-006 / A-014 (20). UVP, so ahead of A-029 and A-030 inside this score | **Read at Step 196, not pre-build.** Share of the releasing cohort still in the active weekly cohort in week 4. | Not set here. V4-D8. |
| A-029 | **(b)** "Tu ruta de 7 días" (one task a day, "Día N de 7", a skipped day never shown as failed) raises week-1 activation, read as D7 route completion. **[v4] replaces** A-020 as the activation bet for a new user. A-020 is not edited. | 12, 14 | 4 | 5 | 20 | With A-014 (20), after A-031 | **Read at Step 196, not pre-build.** `route_day_completed` (day number only), `route_completed`. | Not set here. V4-D8. |
| A-030 | **(c)** Beginners can log a session with one tap and without help. Experience option "Estoy empezando" (`beginner`). Home defaults to "mi cuerpo + una silla". RIR is asked only on the last set, as "¿Cuántas más podías hacer?" (Ninguna / 1 o 2 / 3 o más → 0 / 1 / 3). Beginner screens do not show the string "RIR". | 10, 14 | 4 | 5 | 20 | With A-014 (20), after A-029 (logging mechanic, furthest from the problem) | **Read at Step 196, not pre-build.** Beginner session outcome mix; one-tap sets logged (counts). No loads, no RIR values. | Not set here. V4-D8. |

Vetoed as inputs for A-028…A-032: downloads, content views, recipes opened, total sessions with no denominator, signups, page views, followers. Measurement kept to week 4 (waist and weekly weight average) is a Step 196 **input**, not its own assumption here, and it is not computed on the eating-disorder or low-energy-availability branches. Return after a missed week is the other Step 196 input and is part of how A-028 and A-031 are read. PRD §3.4 may still show placeholder IDs A-027…A-033; those placeholders were waiting on this file. The IDs in the two tables above are the ones that count.

**Active v4 list, by score:** A-032 (25), A-028 (25), A-031 (20), A-029 (20), A-030 (20). A-027 is off this list.

## Cycle 1 focus

> **[v4] replaces this focus for the weight-loss build (2026-12-01).** The focus is A-032 (fat-loss promise vs recovery) and A-028 (follow the minimum plan), then A-031, A-029 and A-030. They are read in production at Step 196, not pre-build. A-027 is not in the focus. The list below is the cycle-1 focus and stays as history. No experiment card is added. G1 and G2 stay unmet and do not block slices 8–14.

> **2026-11-03 update.** Focus unchanged in order, with one addition: problem interviews now probe
> A-002 against A-019 explicitly. EXP-001 fielding is extended once to 2026-11-10 with instrument v1.1
> (see [`survey-v1.md`](survey-v1.md) § Fielding log).

1. **A-002 + A-001 (problem):** survey ([`survey-v1.md`](survey-v1.md)) to size and rank the problem, then 30+ problem interviews recruited from it.
2. **A-007 (behavior change):** WhatsApp concierge pilot with 10–15 early adopters recruited from the survey — only if the problem assumptions hold.

The survey also collects secondary signal on A-003, A-004, A-005, A-006, A-009, A-010, A-011, and A-013. A-007, A-008, and A-012 cannot be answered by a survey; they need interviews or the concierge pilot.

## What would have to be true

**[v4] replaces the bullets below as what this build needs (2026-12-01).** The bullets stay as the recovery-wedge history.

- People 25–45 in Colombia who want to lose fat and have little time will follow **Plan del día** and **Día mínimo** in the app (A-028).
- **"Tu ruta de 7 días"** gets them through week 1 (A-029).
- Someone who picks "Estoy empezando" can log a one-tap home session without help (A-030).
- **"Tu ruta de 4 semanas"** is a long enough promise to still be there in week 4 (A-031).
- That fat-loss promise brings more qualified users than the recovery promise (A-032, linked to A-019 and the EXP-006 draft).

- A meaningful share of people who train ≥3×/week in Colombia live with accumulated fatigue as a recurring, costly problem — not a once-a-year annoyance.
- They rank it as a top problem, not below "what to eat" or "seeing results."
- Their current method (feel, fixed plan, wearable score, coach) leaves a gap they recognize.
- They are willing to give ~30 seconds a day of manual input in exchange for a clear daily decision.
- They actually follow that decision often enough to see value.

## What evidence would make us abandon this

**[v4] replaces the bullets below for the weight-loss wedge (2026-12-01).** No number is pre-registered here. V4-D8: the founder writes the Step 196 thresholds before the reading. The shape of an abandon signal, once those thresholds exist:

- The north star (A-028) on the weeks 3–4 active cohort is in the kill zone the founder wrote down before looking.
- D7 completion of **"Tu ruta de 7 días"** (A-029) is so low that week-1 activation failed.
- Beginners do not finish one-tap sessions (A-030).
- The cohort recruited on a 4-week promise is gone before week 4 (A-031).
- A later, pre-registered comparison (the EXP-006 draft, rewritten so one arm is actually fat loss) shows the recovery promise pulling as many qualified users as fat loss (A-032). Step 196 alone, with no recovery arm, cannot abandon A-032.

The cycle-1 kill lines stay in force for the v3 card. They are not the v4 readout.

- Fewer than 20% of qualified respondents report a fatigue episode in the last 6 months (A-001).
- Recovery / fatigue is in the top-3 frustrations of fewer than 10% of qualified respondents, **or** another frustration is chosen at least twice as often (A-002). This would be input for a **customer-need pivot**, decided by Agent 26.
- Most respondents with a wearable already act on its readiness score and are satisfied (A-004).
- In the concierge pilot, fewer than 40% of participants still answer the daily check-in at day 14, or they follow the recommendation on fewer than 30% of days (A-006, A-007).

## Domain pacing

Default **1–2 week experiment loop**, 90-day validation cycle. This is consumer health and wellness, not a regulated medical device. However, recommendations touch physical health: the concierge pilot must keep the PRD safeguards (no medical diagnosis, refer to a professional on acute pain or injury, non-aversive language). The survey and pilot collect health data, so they need explicit consent under Colombian data protection law (Ley 1581 de 2012).

**[v4] replaces the 1–2 week pre-build loop for this pivot (2026-12-01).** The founder override moves validation to production. The loop is: build slices 8–14, release, read four weeks of the production cohort (Step 196). That is longer than 1–2 weeks because validation was moved, not because this is hardware, biotech, or a regulated device. Do not force a pre-build experiment card onto v4. **[v4] replaces** "refer to a professional" in the sentence above as a pathway in plans or copy. Safety floors stay, and they are not a doctor pathway: PAR-Q limited track (ActiveLimited) with a self-declared exit (no "Mi médico me dio el visto bueno"), F3 / F4 eating-disorder and low-energy-availability branches, pain triage, regional emergency copy (for example 123 in Colombia). Events-only analytics. Agents 15, 16 and 17 are not overridden. Ley 1581 still applies wherever health data is collected.
