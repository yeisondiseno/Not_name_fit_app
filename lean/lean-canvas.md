# Lean Canvas — Not_name_fit_app

| Field | Value |
| ----- | ----- |
| **Cycle** | **[v4]** weight-loss pivot (current). The cycle-1 canvas, still current through v3, is under Superseded. |
| **Date** | December 1, 2026 |
| **Owner** | Agent 24 — Lean Strategist |
| **Sources** | **[v4]** `lean/value/init_offers.md`, `lean/value/v4-evaluation-2026-12-01.md`, `planing/implementation-plan.md` (v4, steps 160–196, defaults V4-D1…D9), `lean/learning-log.md` (2026-12-01 founder override). Cycle-1 sources stay on the superseded canvas. |
| **Evidence base** | Still not customer evidence. Survey v1.0 (n = 10 qualified), VOC-001 (desk), concierge wave 0 (n = 3). None of it is decision-grade. The founder override is a build decision. It does not move any box to `[evidenced]`. |
| **Gate** | **[v4]** Founder override 2026-12-01 (`lean/learning-log.md`): build now, validate in production. Implementation-plan **Step 196** is the readout. No pre-registered experiment card is required before slices 8–14. Agents 15 / 16 / 17 are not overridden. |

> Status legend: `[assumed]` = belief from desk research or founder intuition, not yet tested with
> the target customer. `[evidenced]` = backed by data from the target customer (interviews,
> survey, experiment). Third-party market reports alone do not make a box `[evidenced]`.

> **[v4] replaces** the cycle-1 canvas (recovery wedge; last box edit 2026-11-03; v3 did not rewrite these boxes). That canvas is history under [Superseded](#superseded--cycle-1-canvas-still-current-through-v3). **Every box below stays `[assumed]`.** The build proceeds under the 2026-12-01 founder override. Validation moves to production (Step 196). Defaults V4-D1…D9 stand. This page does not set readout thresholds (V4-D8: the founder writes them before the reading).

---

## Canvas — [v4] (2026-12-01)

| Box | Content | Status |
| --- | ------- | ------ |
| **Problem** | **[v4] replaces** accumulated fatigue as the wedge. 1. People who want to lose fat and have little time have already failed, and they start over every Monday because the plan does not fit the week they have. 2. They do not know how to start, what to eat (including eating out or not cooking), or what to train today. 3. A hard day becomes a missed day, and missed days end the attempt. Fatigue still feeds **"Energía de hoy"**, which picks the session version. It is not the promise. | [assumed] |
| **Existing alternatives** | **[v4] adds** a nutritionist, social media / influencers, and Noom-like apps. The cycle-1 list already had a gym trainer and ChatGPT; both stay. Full set for this job: a nutritionist; a gym trainer or a gym plan; social media / influencers; Noom-like apps; ChatGPT; also still in the set, a fixed diet or "start again Monday", wearable readiness scores, and generic trackers (MyFitnessPal, Fitbod). Unknown, and untested, how many in the segment already pay a nutritionist or follow an influencer and why that fails them. The 2026-11-03 VOC note (per-muscle maps, readiness scores in 0.6% of wearable reviews) stays on the superseded canvas and still does not make this box `[evidenced]`. | [assumed] |
| **Customer segments** | **[v4] replaces** the beachhead "trains ≥ 3×/week, not a beginner". Adults 25–45 in Colombia who want to lose fat and have little time. They train 0–2×/week or irregularly. **Beginners are included.** Mid-range Android, es-CO, no wearable required. Age floor of the product stays 18+ (self-declared). The real-client test stays in Colombia. A US cohort stays descriptive only (A-022, deferred). | [assumed] |
| **Early adopters** | **[v4] replaces** "people already managing recovery after a plateau, injury, or burnout". The founder's own network, especially women 28–45 (a hypothesis; lead from concierge wave 0, n = 3) who tried to lose weight in the last 12 months and did not. n = 3 is a lead only. It is not evidence. | [assumed] |
| **Unique value proposition** | **[v4] replaces** the 15-second push / go-light / rest promise. "When you have little time and you have already failed, one minimum route — what to eat and what to train today — that fits your week, so you can lose fat without starting over every Monday." Beta promise: **"Tu ruta de 4 semanas"** (V4-D1). No 12–16-week claim until chained mesocycles ship. | [assumed] |
| **High-level concept** | **[v4] replaces** "a recovery coach in your pocket". "A 4-week fat-loss plan for people with no time: **Plan del día**, in Spanish, without counting calories." | [assumed] |
| **Solution** | **[v4] replaces** the recovery-index hero. 1. **Plan del día** on Hoy (≤ 3 items, exactly one primary CTA). **"¿Día complicado? Haz lo mínimo"** opens **Día mínimo**: two things (move: a `minimal` session of 15–20 min, or a 10-minute walk; protein at the next meal). That day counts as complete. **"Energía de hoy"** (high / medium / low, level 2) picks the session version. The 0–100 number sits only behind "¿Por qué?". Same ruleset, never recomputed. 2. **"Tu ruta de 7 días"** ("Día N de 7"), then **"Tu ruta de 4 semanas"**. **Modo principiante**: experience option "Estoy empezando" (`beginner`); home defaults to "mi cuerpo + una silla"; one-tap set logging; RIR only on the last set, asked as "¿Cuántas más podías hacer?" (Ninguna / 1 o 2 / 3 o más → 0 / 1 / 3). 3. **Progreso**: weekly review, waist (cintura) plus the weekly weight average, **Victorias pequeñas** (max 5, count-up, no streaks). **Guías**: versioned offline JSON (es / en). Food selector "¿Dónde comes hoy?" (Casa · Fuera · Sin cocinar · Domicilio). Tabs: `Hoy · Entreno · Comida · Progreso`. Sleep is a stack screen reachable from Progreso and Profile. Safety floors are unchanged and are not a doctor pathway: no kcal / macros anywhere; F3 / F4 eating-disorder and low-energy-availability branches; PAR-Q limited track (ActiveLimited) stays, and its exit is self-declared (no "Mi médico me dio el visto bueno", V4-D2); regional emergency copy (for example 123 in Colombia); events-only analytics, no health values. **No doctor pathway** in plans or copy beyond those floors. Out of this cycle: chained mesocycles / maintenance ("Anti-rebote"), human coach console, payments, guarantee, shift / travel plans, progress photos, exercise video, A/B tests. | [assumed] |
| **Channels** | **[v4] replaces** "content about recovery and smart rest" as the angle. The angle is fat loss with little time. The only path with any contact so far is the founder's own network (early adopters above). Assumed scale paths, still untested: Spanish fitness content (Instagram, YouTube; TikTok was the weak channel in the n = 10 batch), gyms in Colombia, WhatsApp communities, Spanish ASO on Google Play later. Paid ads exist only as the unregistered draft [`exp-006-ads-smoke-test-draft.md`](exp-006-ads-smoke-test-draft.md). They are not a committed channel. | [assumed] |
| **Revenue streams** | **[v4]** Same hypothesis as cycle 1, still not this cycle: freemium → subscription, premium ~USD 4–6/month or ~USD 35–45/year. Payments, the guarantee, and a human coach console are out of slices 8–14. The concierge draft EXP-007 keeps testing whether people pay for human follow-up; it informs Phase 2 and does not gate v4. Its new assumption is A-027 in `assumptions.md` (**candidate / not adopted**). | [assumed] |
| **Cost structure** | **[v4]** Same kinds of cost: founder time, capped LLM, hosting, push, OTP, Google Play, recruitment, content. **[v4] adds** the guide pack and the beginner-exercise catalog; the plan names that content as the bottleneck. Sunk cost: the v1–v3 codebase, reused (evolve, do not rewrite). | [assumed] |
| **Key metrics** | **[v4] replaces** the cycle-1 learning metrics as what this build is read on. **North star:** "weeks with the minimum met" = % of the active weekly cohort with ≥ 75% of planned sessions (done or partial) and ≥ 3 days with food logged, weeks 3–4. **Inputs** (same cohort, events only, no health values): D7 completion of **"Tu ruta de 7 días"**; return after a missed week; measurement kept to week 4 (not computed on the eating-disorder or low-energy-availability branches). Read in production at **Step 196**, four weeks after release. Thresholds are V4-D8: written before the reading, never after, and not in this file. **Vetoed** (vanity, not a decision input): total signups, downloads, page views, followers, content views, recipes opened, total sessions logged with no denominator, gross revenue with no cohort. | [assumed] |
| **Unfair advantage** | **[v4]** **None yet.** The cycle-1 candidates stay unproven: founder-market fit, a Spanish coaching tone, a later longitudinal dataset. The founder's network is the early-adopter channel. It is not hard to copy. **[v4] does not add an advantage.** | [assumed] |

---

## Riskiest boxes [v4]

Ordered by how much this pivot collapses if they are wrong. Scores are in `assumptions.md` (A-028…A-032). All of them are read at Step 196, not before the build.

1. **Problem + promise (A-032, with A-019 still a candidate)** — that fat loss with little time is the pain, and that this promise pulls more qualified users than recovery.
2. **Solution, behaviour (A-028)** — that these users follow **Plan del día** and **Día mínimo** often enough to meet the north star in weeks 3–4.
3. **UVP, promise length (A-031)** — that **"Tu ruta de 4 semanas"** is enough to retain to week 4.
4. **Solution, activation (A-029)** — that **"Tu ruta de 7 días"** raises week-1 activation (D7 completion).
5. **Solution, beginners (A-030)** — that "Estoy empezando" can log a one-tap session without help.
6. **Channels** — that anyone beyond the founder's network can be reached. Unchanged in rank behind the five above, and still untested.
7. **Revenue** — deferred. A-027 (paid human plan) is candidate / not adopted and does not gate v4.

## Reversibility [v4]

**This cycle's build is durable.** Slices 8–14 evolve the existing app and ship to production (Step 195). They are not throwaway experiment code. Learning is still open: every box above is `[assumed]`, and the learning loop is the production readout (Step 196), not a pre-build card.

The cycle-1 ruling (throwaway survey / concierge / smoke test, and the 2026-10-29 gate that blocked guided plan until G1 / G2) stays in the superseded section. It still covers the v3 card. It does not block slices 8–14. G1 and G2 stay unmet. This override does not close them.

**Gate status (2026-12-01):** build agents for v4 are not blocked for lack of a new `experiment-card.md`. The founder override is the record (`lean/learning-log.md`). Agents 15, 16 and 17 still run on every slice. No health values in analytics. Safety floors in the Solution box are not optional.

## Inconsistencies noted while writing this revision

- `lean/value/init_offers.md` still shows an example promise of 12–16 weeks and a doctor referral in its disclaimer. **[v4] replaces** both for this cycle: 4 weeks (V4-D1), and no doctor pathway beyond the safety floors. That offer file was not edited here.
- [`exp-006-ads-smoke-test-draft.md`](exp-006-ads-smoke-test-draft.md) arm B is consistency / time ("Entrena constante aunque tu horario cambie"), not a fat-loss promise. A-032 links to that draft and to A-019. The draft's arms do not yet test fat loss against recovery. A/B tests are out of this cycle, so Step 196 cannot run that comparison inside the app.
- `planing/PRD.md` §3.4 (if present) uses placeholder IDs A-027…A-033 for v4 learning goals and says they stand until this file assigns them. Assigned IDs are in `assumptions.md`: A-027 is the EXP-007 candidate, and the v4 bets are A-028…A-032. This canvas does not edit the PRD.

---

## Superseded — cycle 1 canvas, still current through v3

[v4] replaces this canvas as the current page. v3 added assumptions (A-020…A-026) and did not rewrite these boxes. The segment note in v3 (real-client test stays in Colombia; US descriptive only) is carried into the [v4] Customer segments box. Text below is the canvas as of 2026-11-03.

| Field | Value |
| ----- | ----- |
| **Cycle** | 1 (Design → Validation) |
| **Date** | October 19, 2026 |
| **Owner** | Agent 24 — Lean Strategist |
| **Sources** | `investigation/01_reporte_investigacion.md`, `investigation/02_plan_de_negocios.md` (used in place of `venture-brief.md`, which does not exist yet), `planing/PRD.md`, `investigation/04_fatigue_monitoring_research.md` |
| **Evidence base** | Desk research only. No customer interviews, survey, landing page, or waitlist data exist as of this date. |

### Canvas

| Box | Content | Status |
| --- | ------- | ------ |
| **Problem** | 1. Fatigue accumulates silently: people who train consistently don't notice overload until a plateau, injury, or burnout. 2. Existing apps show data dashboards but don't translate them into a clear daily decision ("push hard / go light / rest"). 3. Tools are built for the U.S., English, and premium wearables — not for Spanish speakers on mid-range Android phones. | [assumed] |
| **Existing alternatives** | "Train by feel"; following a fixed plan regardless of state; a human coach or gym trainer; wearable readiness scores (Garmin Body Battery, Samsung Energy Score, Fitbit Readiness, Whoop, Oura); generic apps (Fitbod, Strava, MyFitnessPal); ChatGPT. **Not yet analyzed in research:** how many in the segment already use a readiness score and why it isn't enough. **Desk input (2026-11-03, [`voc-001-play-reviews.md`](voc-001-play-reviews.md)):** training apps already offered in Spanish ship per-muscle recovery maps that users praise (Gym WP 10M+ installs, FitAI 5M+), and BodBot and Freeletics adapt load to reported fatigue. Readiness scores appear in 0.6% of wearable-app reviews. Survey batch v1.0: 0/6 wearable owners act on a score. | [assumed] |
| **Customer segments** | Adults 25–45 in Colombia (launch country) who train ≥3×/week — strength, CrossFit, running, or recreational sport — neither beginners nor elite, on a mid-range Android phone, with or without an inexpensive wearable. | [assumed] |
| **Early adopters** | People in that segment who had a plateau, injury, or burnout in the last 6 months **and** are already trying to manage recovery (log workouts, follow a coach, check a readiness score) without being satisfied. | [assumed] |
| **Unique value proposition** | "Your body warns you before it breaks. Every morning, in 15 seconds, we tell you in Spanish whether to push hard, go light, or rest — and why." | [assumed] |
| **High-level concept** | "A recovery coach in your pocket — readiness score without the expensive wearable, in your language." | [assumed] |
| **Solution** | 1. 15-second daily check-in (sleep, energy, mood, soreness) plus quick workout log (type, duration, RPE). 2. Daily recovery index (0–100, green/yellow/red) with a one-sentence reason and honest confidence level. 3. Proactive Spanish-language coach (notification + capped chat) grounded in the user's own data. | [assumed] |
| **Channels** | Fitness content in Spanish (TikTok, Instagram, YouTube) about recovery and smart rest; gyms, CrossFit boxes, and running clubs in Colombia; partnerships with local trainers and micro-influencers; WhatsApp communities; Spanish ASO on Google Play (Phase 2). | [assumed] |
| **Revenue streams** | Freemium → subscription. Premium ~USD 4–6/month or ~USD 35–45/year; 14-day trial or card-free freemium. Phase 2+: affiliates (wearables), sponsored challenges, B2B with gyms/boxes. **Out of scope for cycle 1** — no revenue is tested until problem/solution fit holds. | [assumed] |
| **Cost structure** | Founder/team time; LLM cost per user (bounded by the daily message cap); hosting (FastAPI + DB); push notifications and OTP email/SMS; Google Play account; customer-recruitment incentives for interviews and pilots; content production. Sunk cost: the MVP codebase already built before validation. | [assumed] |
| **Key metrics** | **Cycle 1 (learning):** % of qualified respondents with a fatigue episode in the last 6 months; % ranking recovery/fatigue in their top-3 training frustrations; interview opt-in rate per channel; concierge pilot daily check-in response rate (D7/D14) and % of days the recommendation was followed. **Later (product):** activation rate, D7/D30/D90 retention by weekly cohort, check-in adherence per active day, free → paid conversion by cohort, CAC by channel. **Vetoed:** total signups, downloads, page views, followers. | [assumed] |
| **Unfair advantage** | **None yet.** Candidates to test: founder-market fit (founder lives the problem and has access to the Colombian training community); culturally native Spanish coaching tone; a longitudinal dataset of LatAm manual recovery signals once the beta runs. None of these is hard to copy today. | [assumed] |

### Riskiest boxes (input for `assumptions.md`)

Ordered by how much the business collapses if they are wrong:

1. **Problem + early adopters** — that accumulated fatigue is a frequent, painful problem the segment
   actively tries to solve, and that it ranks above other frustrations (nutrition, visible results,
   motivation, time).
2. **Existing alternatives** — that wearable readiness scores and "train by feel" don't already
   solve the problem well enough for this segment.
3. **Solution (behavior)** — that users will log manually every day without a wearable, and will
   change what they do because of the recommendation.
4. **Channels** — that the segment can be reached at low cost through Spanish fitness content and
   gyms/boxes.
5. **Revenue** — willingness to pay USD 4–6/month (deferred until 1–3 hold).

### Inconsistencies to resolve before cycle 1 closes

- **Scope drift:** `04_fatigue_monitoring_research.md` reframes the goal as "body recomposition and
  general health," and the PRD added English from day 1. Both dilute the canvas wedge
  (accumulated fatigue, Spanish, LatAm). Keep them out of cycle 1 unless the survey surfaces them as
  the stronger need — that would be a **customer-need pivot**, decided by Agent 26 with evidence.
- **Missing reference:** `04_fatigue_monitoring_research.md` cites
  `investigation/03_sleep_hygiene_research.md`, which does not exist in the repo.
- **Missing upstream:** no `venture-brief.md` (Agent 01). The business plan stands in for now;
  produce it if the vision changes.

### Reversibility

**This cycle's work is throwaway.** Cycle 1 experiments (survey, problem interviews, WhatsApp
concierge pilot, landing-page smoke test) must be cheap and disposable.

The existing app (`front/`, `back/`, `rulesets/`) was built to durable, production quality **before**
problem/solution fit. Treat it as sunk cost: freeze new feature work, do not delete it, and reuse it
as the thin-slice MVP only after the concierge pilot shows that users respond to and act on a daily
recommendation. The recovery ruleset can be reused immediately to compute the concierge pilot's
daily recommendations by hand or script.

**Gate status (2026-10-29):** see [`experiment-card.md`](experiment-card.md) §0. Only the A-core
slice (auth, consent, age gate, health screening, onboarding state) and analytics instrumentation are
unblocked, with a ≤ 10 dev-day ceiling. Guided plan, Today, Food and coach proposals stay blocked until
the survey and concierge pilot pass Gate G1 / G2.

---

## Revision log

| Date | Cycle | Change |
| ---- | ----- | ------ |
| 2026-10-19 | 1 | Initial canvas from desk research. All boxes `[assumed]`. |
| 2026-10-29 | 1 | Gate ruling on PRD v2 risk R1 recorded in `experiment-card.md`; freeze lifted only for A-core + instrumentation. Canvas boxes unchanged (still `[assumed]`). |
| 2026-11-03 | 1 | Existing alternatives box annotated with desk input (VOC-001) and the survey v1.0 interim batch. No box moves to `[evidenced]`: n = 10 qualified, and desk data never counts. See `survey-v1-readout.md`. |
| 2026-12-01 | v4 | Weight-loss pivot. Current canvas replaced; cycle-1 / v3 canvas moved under Superseded (not deleted). Problem, segments, early adopters, UVP, high-level concept, solution, existing alternatives, channels, and key metrics rewritten. Revenue, cost, and unfair advantage carried forward and marked. Every box stays `[assumed]`. Build under the 2026-12-01 founder override; validation is production Step 196. |
