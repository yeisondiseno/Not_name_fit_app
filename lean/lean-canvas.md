# Lean Canvas — Not_name_fit_app

| Field | Value |
| ----- | ----- |
| **Cycle** | 1 (Design → Validation) |
| **Date** | October 19, 2026 |
| **Owner** | Agent 24 — Lean Strategist |
| **Sources** | `investigation/01_reporte_investigacion.md`, `investigation/02_plan_de_negocios.md` (used in place of `venture-brief.md`, which does not exist yet), `planing/PRD.md`, `investigation/04_fatigue_monitoring_research.md` |
| **Evidence base** | Desk research only. No customer interviews, survey, landing page, or waitlist data exist as of this date. |

> Status legend: `[assumed]` = belief from desk research or founder intuition, not yet tested with
> the target customer. `[evidenced]` = backed by data from the target customer (interviews,
> survey, experiment). Third-party market reports alone do not make a box `[evidenced]`.

---

## Canvas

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

---

## Riskiest boxes (input for `assumptions.md`)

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

## Inconsistencies to resolve before cycle 1 closes

- **Scope drift:** `04_fatigue_monitoring_research.md` reframes the goal as "body recomposition and
  general health," and the PRD added English from day 1. Both dilute the canvas wedge
  (accumulated fatigue, Spanish, LatAm). Keep them out of cycle 1 unless the survey surfaces them as
  the stronger need — that would be a **customer-need pivot**, decided by Agent 26 with evidence.
- **Missing reference:** `04_fatigue_monitoring_research.md` cites
  `investigation/03_sleep_hygiene_research.md`, which does not exist in the repo.
- **Missing upstream:** no `venture-brief.md` (Agent 01). The business plan stands in for now;
  produce it if the vision changes.

---

## Reversibility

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
