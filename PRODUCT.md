# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

Android ships first (closed beta in Colombia, mid-range Android phones). iOS is out of the MVP release, but the Expo / React Native app is designed to adapt to each OS's conventions (Material on Android, HIG on iOS) rather than imposing one platform's patterns on the other.

*v3 note (Nov 2026):* the user test uses **real clients and stays in Colombia** (PO decision, 2026-11-11). A US cohort is **descriptive only** (`lean/assumptions.md` A-022); imperial units, US example foods and US emergency numbers are a **design target**, not the initial cohort. **No iOS platform decision is taken now.**

## Users

**Primary:** adults 25–45 in Colombia who train consistently (≥3×/week: strength, CrossFit, running, recreational sport). Neither beginners nor elite. Many have already hit a plateau, injury, or burnout. They use a mid-range Android phone and do not depend on an expensive wearable.

**Situation and job:** once or twice a day (morning and/or evening), in under 30 seconds, they log how they slept, trained, ate, and feel. Then they want to know what to do today: push hard, go moderate, or rest, and why. Occasionally they ask the coach a question about their own data.

**Early adopters:** people in that segment who had a fatigue episode in the last 6 months and are already trying to manage recovery (logging workouts, following a coach, checking a readiness score) without being satisfied.

## Product Purpose

A recovery and body-composition coach for Latin America. It turns sleep, training load, a short daily check-in, and lightweight nutrition adherence into a daily **recovery index (0–100)** with three bands and a clear recommendation, plus a capped AI coach grounded in the user's data.

Two pillars carry equal weight in design decisions:

1. **Recovery / accumulated fatigue:** the daily "push hard / moderate / rest" decision.
2. **Body composition:** the user's goal (performance, general health, body composition) shapes the recommendations and the coach's context.

**Success (closed beta, 100–300 users):** north star is ≥4 days/week with a completed check-in and the index viewed. D30 retention ≥50%, D90 ≥40%, daily check-in adherence ≥60%, perceived index accuracy ≥4/5, NPS >40. *(v1 aspirations, not pre-registered. Thresholds are owned by `lean/experiment-card.md`; for the v3 flows no threshold exists yet and the PO sets them from the first real-client data. There are no A/B tests at the start, and vanity metrics are never decision inputs.)*

## Positioning

A coach that speaks Spanish natively, is built for low bandwidth and mid-range Android in LatAm, and gives a readiness-style daily decision **without requiring a wearable**. It works from manual logs completed in seconds, works offline, and is honest about uncertainty. Wearable readiness scores (Whoop, Oura, Garmin, Samsung, Fitbit) and US-centric apps (Fitbod, MyFitnessPal, Noom) are the alternatives it positions against.

## Operating Context

- Daily ritual: morning/evening check-in, often one-handed, often in a hurry, sometimes at night (dark mode matters).
- Offline-first: logs and the index compute locally (SQLite) and sync on reconnect. Only the AI coach needs a network.
- Main surfaces: four bottom tabs, `Today · Training · Food · Sleep` (`Hoy · Entreno · Comida · Sueño`); Today is the **daily routine** (Strength / Complementary / Walk / Rest, each opening its own component) with the recovery index, and the Coach is an action inside it; Profile opens from the avatar. Onboarding is **minimal and one-time**: consent plus sex, date of birth (asked once to confirm 18+, only the birth year is kept), weight and height (units preselected by device region). Everything else is asked in a **mini-onboarding inside each block** (Training, Food, Sleep) the first time it is opened. Sign-up is passwordless (email or phone + one-time code).
- Shortcuts are part of the product: "Igual que ayer" (same as yesterday), "No entrené hoy" (didn't train today).

## Capabilities and Constraints

- **Recovery index:** a rules engine with configurable weights (sleep vs baseline + quality, 3–7 day training load RPE × duration, check-in, nutrition adherence). Three bands: green "push hard today", yellow "moderate / listen to your body", red "rest today or light session". Each comes with a one-sentence explanation. Missing data produces a low-confidence estimate, never a fake exact number.
- **Logging:** sleep (hours + quality 1–5), check-in (energy, mood, muscle soreness, pain with area), nutrition adherence (short scale + optional hydration), free workout log (type, duration, RPE 1–10) for activity outside the plan, a **walk form** (minutes or steps of the walk, entered by hand, no calories), and **per-set logging inside a guided strength session** (load, reps, RIR; session outcome `done / adjusted / partial / skipped`, RPE). Logs are editable the same day.
- **Guided training plan:** deterministic offline plan built from the user's place (gym or home) and **equipment inventory with exact weights**, a 4-week mesocycle in the test, a real week-2 mini-review and a closing proposal the user accepts or rejects. The AI coach may only propose; the user decides.
- **Nutrition scope:** a Food mini-onboarding, habit **anchors by goal** (protein per meal, weekly weight-rate range) and optional weight tracking with eating-disorder and medical safety branches. Still **no calories, no macros, no daily protein total**.
- **Units and region:** imperial by default on US-region devices, metric elsewhere, always editable; values are stored as typed with their unit. Emergency and crisis numbers depend on the device region (no GPS).
- **AI coach:** answers in the user's language, grounded in their data, with a daily message cap (e.g. 5/day). It gives no medical diagnosis and refers acute pain or injury to a professional. The index never depends on the LLM.
- **History:** the last 7–14 days. **Notifications:** check-in reminder, plus alerts when the index crosses into red or back into green.
- **Out of MVP:** food photos/diary, calorie and macro counting, body-fat-by-photo, Health Connect / Apple Health / wearable and sensor integrations, paywall, multi-country rollout beyond the regions defined for units, foods and emergency numbers (Colombia for the test; US as a design target and descriptive cohort only), community. Out of the v3 user test: mixed gym/home mode, 5–6 day splits, return after a pause, several mesocycles, A/B tests.
- **Languages:** es-CO and en ship **with equal weight**. Every design must hold in both: tone, string length, formatting.
- **Lexicon:** índice de recuperación · descanso / carga · check-in · coach. Avoid clinical or diagnostic wording.
- **Open decisions:** no final product name yet (`Not_name_fit_app` is a placeholder, and the wordmark slot must accept the final name without rework). Monetization is deferred to Phase 2.
- **Validation status:** per `lean/lean-canvas.md`, the canvas is still assumed (desk research only) and new feature work is gated on cycle 1 experiments. Design refinement of the existing app is not new feature work.

## Brand Commitments

From `planing/ui-ux-brief.md` (§2):

- **Personality:** Sincerity first (honest, warm, wellbeing-first, transparent about uncertainty), Competence second.
- **Archetype:** the Caregiver (protects recovery, prevents burnout and injury) with a secondary Sage (translates signals into understanding). Explicitly **not** the Hero / hustle archetype.
- **Voice:** informal-professional *tú* in Spanish, standard *you* in English. Encouraging, not pushy. Calm in red-band messages. Reassuring in notifications.
- **Wellbeing as a positioning pillar:** non-aversive language, healthy ranges, no reinforcement of extreme goals, no body or food shaming. A rest day is a healthy outcome and is never framed or shown as failure or error.
- **Avoid:** cold clinical/medical tone, aggressive gym/hustle tone, falsely precise tech dashboards.

## Evidence on Hand

- Research and plans: `investigation/01_reporte_investigacion.md`, `investigation/02_plan_de_negocios.md`, `investigation/04_fatigue_monitoring_research.md`, `investigation/05_natural_training_evidence.md` (training/nutrition/recovery evidence library behind the `training-planning` skill and `training-coach` agent), `investigation/07_nutrition_adherence_evidence.md` (sports-nutrition and diet-adherence evidence library behind the `nutrition-planning` skill and `nutrition-coach` agent, which always works paired with `training-coach`), `planing/PRD.md`, `planing/TRD.md`, `planing/app-flow.md`, `planing/ui-ux-brief.md`, `lean/lean-canvas.md`, `lean/assumptions.md`, `lean/survey-v1.md`.
- Working app: `front/` (Expo), `back/`, recovery rulesets in `rulesets/`.
- **Absent, and must not be fabricated:** customer interviews, survey results, beta users, testimonials, retention data, accuracy validation, press, a final name, a logo. Third-party market reports are not customer evidence.

## Product Principles

1. **Decision over dashboard.** Every surface serves "what should I do today, and why?" before it shows raw data.
2. **Seconds, not minutes.** Closing the day takes a few taps. Every extra field or screen has to justify itself against churn.
3. **Honest about uncertainty.** Show confidence and ranges when data is thin, never false precision, and never claim what the rules engine cannot know.
4. **Rest is a win.** Recovery guidance is supportive and never punitive. Wellbeing guardrails outrank engagement.
5. **Works for everyone, everywhere.** Offline, low bandwidth, mid-range Android, es-CO and en with equal care.

## Accessibility & Inclusion

- WCAG AA contrast in light and dark themes. Meaning is never carried by color alone: every band pairs color + icon + text (≈8% of men have red/green deficiency, and the product hinges on the three bands).
- Touch targets ≥44×44 (48dp on Android). Supports system font scaling. Screen-reader labels on all controls, using native roles (radio groups, selected state).
- Spanish and English strings must survive translation length and stay culturally right for Colombia (no Spain-only terms).
