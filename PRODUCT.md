# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

Android ships first (closed beta in Colombia, mid-range Android phones). iOS is out of the MVP release, but the Expo / React Native app is designed to adapt to each OS's conventions (Material on Android, HIG on iOS) rather than imposing one platform's patterns on the other.

*v3 note (Nov 2026):* the user test uses **real clients and stays in Colombia** (PO decision, 2026-11-11). A US cohort is **descriptive only** (`lean/assumptions.md` A-022); imperial units, US example foods and US emergency numbers are a **design target**, not the initial cohort. **No iOS platform decision is taken now.**

**[v4]** The 2026-12-01 pivot does not change the platform. The production cohort is still Colombia, es-CO, mid-range Android, no wearable. US remains a design target and a descriptive cohort only.

## Users

**Primary:** **[v4] replaces the v3 primary.** Adults 25–45 in Colombia who want to lose fat and have little time. They train 0–2 times a week, or irregularly. Beginners are included. They use a mid-range Android phone and do not depend on an expensive wearable.

*[v3, superseded as the primary]:* adults 25–45 in Colombia who train consistently (≥3×/week: strength, CrossFit, running, recreational sport), neither beginners nor elite, often after a plateau, injury or burnout.

**Situation and job:** **[v4]** When they have little time and have already failed at losing weight, they want one minimum route: what to eat and what to train today, fitted to their week, so they can lose fat without starting over every Monday. Once a day, in a hurry, they open **Plan del día** (at most 3 items, exactly one primary action) and can close the loop with **Registro de 30 s**. A hard day uses **Día mínimo** and still counts.

*[v3, superseded as the job]:* once or twice a day, in under 30 seconds, log sleep, training, food and feel, then learn whether to push hard, go moderate or rest. Asking the coach about their own data stays available; it is not the job.

**Early adopters:** **[v4]** The founder's own network, especially women 28–45 (a hypothesis; lead from concierge wave 0, n = 3) who tried to lose weight in the last 12 months and did not. n = 3 is a lead only, not evidence.

*[v3, superseded]:* people in the old training segment who had a fatigue episode in the last 6 months and were already trying to manage recovery.

## Product Purpose

**[v4] replaces the hero.** A fat-loss coach for people with little time. The hero is the minimum route: **Plan del día** (≤ 3 items, exactly one primary CTA). During the first week the header reads "Día N de 7" on **"Tu ruta de 7 días"**. The beta promise is **4 weeks** ("Tu ruta de 4 semanas"): a minimum plan, a habit in place, and a first trend of waist (cintura) and weight. There is no 12–16-week claim until chained mesocycles ship.

**Energía de hoy** is an input, not the hero. **[v4] replaces** the user-facing recovery index: high / medium / low, level 2, and it picks the session version. The 0–100 number appears only behind "¿Por qué?". Same ruleset, never recomputed. A capped AI coach can still explain; it never produces the band.

*[v3, superseded as the purpose]:* a recovery and body-composition coach whose hero was a daily recovery index (0–100) with three bands and a push / moderate / rest recommendation. Body composition remains the goal; the goal in this cycle is fat loss. Recovery remains the input above.

**Success (production readout, Step 196):** **[v4] replaces** the v1 north star. North star is **"weeks with the minimum met"**: the share of the active weekly cohort with ≥ 75% of planned sessions done or partial, and ≥ 3 days with food logged, in weeks 3–4. Inputs, same cohort, events only: (1) D7 completion of "Tu ruta de 7 días"; (2) return after a missed week (a week below the minimum followed by a week that meets it); (3) measurement kept to week 4 (at least two weekly averages of weight or waist). Input (3) is not computed on the eating-disorder or low-energy-availability branches. **Thresholds are set before reading** (V4-D8), never after data exists, and this document does not invent the pass/fail bar. No A/B tests. Vanity metrics (downloads, content views, recipes opened, sessions with no denominator) are never decision inputs.

*[v1 aspirations, superseded, not pre-registered]:* ≥4 days/week with a completed check-in and the index viewed; D30 retention ≥50%; D90 ≥40%; daily check-in adherence ≥60%; perceived index accuracy ≥4/5; NPS >40. They are not v4 success metrics.

## Positioning

**[v4]** Fat loss for people with little time, in Spanish, offline, on a mid-range Android phone, without a wearable. It works from a minimum plan and from logs completed in seconds, and it is honest about uncertainty (trends, not a single weigh-in; 0.5–1 kg a week is a good pace, and some weeks show no change).

Alternatives it positions against: a nutritionist, a gym plan, social-network advice, and US-centric or wearable products (Noom, MyFitnessPal, Fitbod, Whoop, Oura, Garmin, Samsung, Fitbit).

*[v3, superseded as the position]:* a readiness-style daily decision for people who already train, without a wearable.

## Operating Context

- Daily ritual: one-handed, in a hurry, sometimes at night (dark mode matters). **[v4]** The ritual is **Registro de 30 s** (sleep "igual que ayer", energy in one tap, weight when it is a weigh-in day) and then **Plan del día**.
- Offline-first: logs, **Plan del día** and **Energía de hoy** compute locally (SQLite) and sync on reconnect. Only the AI coach needs a network. Guides are bundled offline.
- **[v4] replaces the tab set.** Four bottom tabs: `Hoy · Entreno · Comida · Progreso`. Sleep is a stack screen reachable from Progreso and Profile, not a tab. Today’s hero is **Plan del día** (≤ 3 items, exactly one primary CTA). **"¿Día complicado? Haz lo mínimo"** is always visible and reversible. Profile opens from the avatar. The coach stays an action, not a tab.
- **[v4] replaces the order of the per-block mini-onboardings** for a new user. Sign-up stays passwordless (email or phone + one-time code). Consent plus the four data points (sex, date of birth asked once to confirm 18+, only the birth year kept, weight and height, units preselected by device region) stay first. Then one path, **"Tu ruta de 7 días"**: goal ("Bajar de peso" first, not preselected) → time (15 / 20–30 / 45 min; 2 / 3 / 4 days) → place (Casa defaults to "mi cuerpo + una silla"; Gym) → health check (no Skip) → Food safety (F3 / F4) and restrictions (F1) **before any weight target or waist** → the route. Day 1 baseline (weight + waist), a 10-minute walk, "Arma tu plato". Day 2 first short home session. Day 3 "Comer fuera / Cero cocina". Day 4 session plus "RIR sin calculadora". Day 5 **Día mínimo**. Day 6 "Protocolo viernes–domingo". Day 7 first weekly review and the week-2 plan. The Sleep mini-onboarding is removed; the baseline comes from the first logs and is editable in Profile. A skipped day is never shown as failed.
- *[v3, superseded in order]:* four tabs `Hoy · Entreno · Comida · Sueño`, Today as a routine list whose hero was the recovery index, and a mini-onboarding the first time Training, Food or Sleep was opened.
- Shortcuts stay: "Igual que ayer", "No entrené hoy", and **[v4]** "Volver al plan completo" from a minimum day.

## Capabilities and Constraints

- **Plan del día [v4]:** at most 3 items for the logical day, exactly one primary CTA. During the start route the header is "Día N de 7". Day kinds (strength, complementary, walk, rest) still decide what may appear. The list is deterministic and offline.
- **Día mínimo [v4]:** "¿Día complicado? Haz lo mínimo" → [Poco tiempo] [Sin energía] [Las dos] → two things: move (a `minimal` session of 15–20 min, or a 10-minute walk) and protein at the next meal. Low energy offers rest or an easy walk. "Con esto, hoy cuenta": the day is complete, not partial and not failed. Used ≥ 2 times a week for 2 weeks, the app may propose fewer days. Missed sessions are not stacked onto the next day.
- **Energía de hoy [v4]:** the recovery ruleset, renamed for the user. High / medium / low, shown with icon + word + color, never color alone. It picks the session version. 0–100 only behind "¿Por qué?". Missing data produces a low-confidence estimate, never a fake exact number. A quick log is lower confidence than a full check-in. The plan and the coach never recompute it.
- **Logging:** **Registro de 30 s [v4]** on the daily path. The full check-in (energy, mood, soreness, pain with area) remains available. Sleep (hours + quality 1–5) is logged from Today and from the Sleep stack screen. Free workout log, walk form (minutes or steps, no calories) and same-day edits stay. **Modo principiante [v4]:** one tap per set ("Hice las N" / "Hice menos" / "No pude"); load and reps are not asked. **[v4] replaces asking RIR on every set:** RIR is asked only on the last set, and in beginner mode only as "¿Cuántas más podías hacer?" (Ninguna / 1 o 2 / 3 o más → 0 / 1 / 3). The word "RIR" is not shown in beginner mode. Session outcome stays `done / adjusted / partial / skipped`.
- **Modo principiante [v4]:** experience option **"Estoy empezando"** (`beginner`), editable in Profile. Lowest volume: 2–3 days of 20–30 minutes. Home defaults to **"mi cuerpo + una silla"**; exact weights are asked only after "tengo pesas"; approximate classes (light / medium / heavy) are enough. A home plan with no equipment is reachable in ≤ 3 equipment answers. Each beginner exercise has a common name, an alias and three technique cues ("Técnica en 60 s"), offline. No exercise video this cycle.
- **Guided training plan:** deterministic offline plan. **[v4]** The test promise is one 4-week mesocycle ("Tu ruta de 4 semanas"). The week-2 review and the closing proposal the user accepts or rejects stay. The AI coach may only propose; the user decides. The `minimal` session type is what **Día mínimo** runs.
- **Progreso [v4]:** weekly review, waist (cintura) plus the weekly weight average, and **Victorias pequeñas** (max 5, count-up, no streaks, no "fallaste"). Waist is optional, stored with its unit, shown as a weekly average, never as today’s number. It uses the same lock as weight (`food_ed`, `food_lowea`, `screening_obstetric`): on those branches the review shows wins only. "Tendencia en 2 semanas" when the series is thin.
- **Guías [v4]:** versioned offline JSON (es / en), no CMS. Food selector **"¿Dónde comes hoy?"** (Casa · Fuera · Sin cocinar · Domicilio). At least one no-cook option per meal on the default profile. "Lo pedí" logs in one tap. No kcal and no macros in any guide.
- **Nutrition scope:** habit anchors by goal (protein per meal, weekly weight-rate range) and optional weight tracking, with eating-disorder and low-energy-availability branches (F3 / F4) answered **before** any weight or waist. Still **no calories, no macros, no daily protein total**.
- **Safety floors, unchanged [v4]:** no kcal / macros anywhere; F3 / F4 eating-disorder and low-energy-availability branches; PAR-Q limited track (ActiveLimited) stays, and **[v4] replaces** its exit: self-declared, with no "Mi médico me dio el visto bueno" and no document (V4-D2). Regional emergency copy stays (for example 123 in Colombia). Pain triage stays. **No doctor pathway** in plans or copy beyond those floors.
- **Units and region:** imperial by default on US-region devices, metric elsewhere, always editable; values are stored as typed with their unit, including waist (cm / in). Emergency and crisis numbers depend on the device region (no GPS).
- **AI coach:** answers in the user's language, grounded in their data, with a daily message cap (for example 5/day). It gives no medical diagnosis. Acute danger uses the regional emergency number. **Energía de hoy** never depends on the LLM.
- **Notifications:** check-in reminder, plus alerts when **Energía de hoy** crosses into low or back into high. Wording stays calm.
- **Out of this cycle [v4]:** chained mesocycles and maintenance ("Anti-rebote"); any 12–16-week claim; human coach console; payments and the guarantee; shift and travel plans; progress photos; exercise video; A/B tests. "Delivery sin arruinar" stays out while it asks for macros (V4-D9: content only, no macros, after release). Also still out: calorie and macro counting, food photos as a diary of quantities, body-fat-by-photo, Health Connect / Apple Health / wearable and sensor integrations, community, multi-country rollout beyond the regions defined for units, foods and emergency numbers (Colombia for the test; US as a design target and descriptive cohort only).
- *[v3 out of the user test, still out unless a v4 slice above pulls it in]:* mixed gym/home mode, 5–6 day splits, the `return` session type. Several mesocycles are the chained-mesocycle item above, not a v4 deliverable. Waist is **no longer** out: **[v4]** moves it into Progreso.
- **Languages:** es-CO and en ship **with equal weight**. Every design must hold in both: tone, string length, formatting.
- **Lexicon:** **[v4]** Plan del día · Día mínimo · Energía de hoy · Tu ruta de 7 días · Victorias pequeñas · Registro de 30 s. The recovery index is no longer the central term; it is the internal ruleset behind Energía de hoy. Still used: descanso / carga · coach. Avoid clinical or diagnostic wording, kcal, "quemar", "ganarte la comida", "cheat", and body-shape words.
- **Open decisions:** no final product name yet (`Not_name_fit_app` is a placeholder, and the wordmark slot must accept the final name without rework). Monetization is deferred to Phase 2. **[v4]** V4-D1…D9 stand at their plan defaults (2026-12-01): 4-week promise; ActiveLimited exit self-declared; index renamed Energía de hoy with 0–100 behind "¿Por qué?"; Sleep leaves the tab bar; RIR words map to 0 / 1 / 3; waist uses the weight locks; `day_mode` and route progress stay on device; readout thresholds are written before reading; delivery-with-macros stays out.
- **Validation status:** **[v4] replaces** the cycle-1 feature gate for this pivot. v4 is built under the founder override of 2026-12-01 (`lean/learning-log.md`): build now, validate in production (implementation-plan Step 196). Canvas boxes stay assumed. No new experiment card is required before this build. Agents 15, 16 and 17 are not overridden.

## Brand Commitments

From `planing/ui-ux-brief.md` (§2):

- **Personality:** Sincerity first (honest, warm, wellbeing-first, transparent about uncertainty), Competence second.
- **Archetype:** the Caregiver (protects recovery, prevents burnout and injury) with a secondary Sage (translates signals into understanding). Explicitly **not** the Hero / hustle archetype.
- **Voice:** informal-professional *tú* in Spanish, standard *you* in English. Encouraging, not pushy. Calm when Energía de hoy is low. Reassuring in notifications.
- **Wellbeing as a positioning pillar:** non-aversive language, healthy ranges, no reinforcement of extreme goals, no body or food shaming. A rest day is a healthy outcome and is never framed or shown as failure or error. **[v4]** A minimum day counts the same way: "Con esto, hoy cuenta" is a complete day, never a failure.
- **Avoid:** cold clinical/medical tone, aggressive gym/hustle tone, falsely precise tech dashboards, and any doctor pathway beyond the safety floors.

## Evidence on Hand

- **[v4] Decision record, not customer evidence:** `lean/value/init_offers.md`, `lean/value/v4-evaluation-2026-12-01.md`, the v4 section of `planing/implementation-plan.md`, and `lean/learning-log.md` (entry 2026-12-01). The founder chose to build and to validate in production. Nothing in those files is proof that the offer works.
- **What was actually collected, and is not decision-grade:** desk research (VOC-001); survey v1.0, n = 10 qualified (time 6/10, consistency 5/10, recovery 1/10); concierge wave 0, P1–P3, n = 3. No further interviews, retention, accuracy or testimonials are claimed here.
- Research and plans: `investigation/01_reporte_investigacion.md`, `investigation/02_plan_de_negocios.md`, `investigation/04_fatigue_monitoring_research.md`, `investigation/05_natural_training_evidence.md` (training/nutrition/recovery evidence library behind the `training-planning` skill and `training-coach` agent), `investigation/07_nutrition_adherence_evidence.md` (sports-nutrition and diet-adherence evidence library behind the `nutrition-planning` skill and `nutrition-coach` agent, which always works paired with `training-coach`), `planing/PRD.md`, `planing/TRD.md`, `planing/app-flow.md`, `planing/ui-ux-brief.md`, `lean/lean-canvas.md`, `lean/assumptions.md`, `lean/survey-v1.md`.
- Working app: `front/` (Expo), `back/`, recovery rulesets in `rulesets/`. v3 slices 1–6 are the base; v4 slices 8–14 are not built yet.
- **Absent, and must not be fabricated:** decision-grade customer evidence, beta retention, accuracy validation, press, a final name, a logo. The survey and the concierge wave above are leads. Third-party market reports are not customer evidence.

## Product Principles

1. **Decision over dashboard.** Every surface serves "what should I do today, and why?" before it shows raw data. **[v4]** That decision is **Plan del día**, not the 0–100 index.
2. **Seconds, not minutes.** Closing the day takes a few taps (**Registro de 30 s**, one-tap sets in beginner mode). Every extra field or screen has to justify itself against churn.
3. **Honest about uncertainty.** Show confidence and ranges when data is thin, never false precision, and never claim what the rules engine cannot know. Trends, not a single weigh-in.
4. **Rest is a win.** Recovery guidance is supportive and never punitive. **[v4]** The minimum counts: a **Día mínimo** is a complete day. Wellbeing guardrails outrank engagement. No streaks.
5. **Works for everyone, everywhere.** Offline, low bandwidth, mid-range Android, es-CO and en with equal care, no wearable required.

## Accessibility & Inclusion

- WCAG AA contrast in light and dark themes. Meaning is never carried by color alone: **Energía de hoy** (high / medium / low) pairs icon + word + color, and the level is announced when it changes. **[v4] replaces** "the product hinges on the three index bands" as the hero; the three levels remain, one step down the screen.
- Touch targets ≥44×44 (48dp on Android). Beginner result buttons are stacked and at least 48 dp. "¿Cuántas más podías hacer?" is a radio group. "Volver al plan completo" stays on screen, not in a timed toast. Supports system font scaling. Screen-reader labels on all controls, using native roles (radio groups, selected state). "Día N de 7" is read as one sentence.
- Spanish and English strings must survive translation length and stay culturally right for Colombia (no Spain-only terms). Guides use real headings and stay readable at 200% text size, with no text baked into images. Trends use an arrow plus a word, not a celebration animation.
