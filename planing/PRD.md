# PRD — Not_name_fit_app

**Product Requirements Document — v2 (guided training plan)**

| Field             | Value                                                                                                                                                       |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Product**       | Not_name_fit_app — Recovery and body composition coach for Latin America                                                                                    |
| **Version**       | v2 — October 29, 2026 (supersedes v1, July 22, 2026)                                                                                                        |
| **Author / role** | Agent 03 — Product Manager                                                                                                                                  |
| **Product owner** | Training Coach ([training-coach.md](../.claude/agents/training-coach.md))                                                                                   |
| **Source of truth** | [`planing/app-flow.md`](app-flow.md) v2 (October 2026). Where this PRD and the flow disagree, the flow wins and this PRD must be corrected                 |
| **Based on**      | `app-flow.md` v2, PRD v1, `lean/lean-canvas.md`, `lean/assumptions.md`, `investigation/01_reporte_investigacion.md`, `investigation/02_plan_de_negocios.md` |
| **Build scope**   | **Full flow** (PO decision, app-flow §12.5), delivered in vertical slices **A → E**, each measurable and revertible on its own                               |
| **Repo status**   | `front/`, `back/` and `rulesets/` exist (v1 capabilities). v2 is specification only; nothing in this PRD is built                                           |
| **Gate status**   | **Build blocked** until Agent 24 publishes `experiment-card.md` covering slices A–E (see §10)                                                               |

---

## 0. Changelog v1 → v2

### 0.1 Summary of changes

| Area                  | v1 (July 2026)                                                    | v2 (this document)                                                                                                                                                                  |
| --------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Training**          | Free logging: type + duration + RPE                               | **Guided plan** from deterministic offline templates; daily band adjustment; AI coach may only **propose** structured changes the user accepts or rejects. Free log kept for extra activity |
| **Session logging**   | Session-level only                                                | Session outcome (done / adjusted / skipped / replaced) + duration + RPE in ≥ 3 taps; **optional per-exercise detail** (load, reps, RIR) for double progression                       |
| **Onboarding**        | ≤ 3 skippable steps, local flag, progressive profiling            | **Mandatory, once per account**, server-side state; consent, 18+ age gate, 7-question health check, body, goal, week, sleep, plan reveal                                            |
| **Safety**            | Coach safeguards only                                             | Pre-participation screening; **ActiveLimited** mode; persistent pain areas with daily follow-up                                                                                      |
| **Food**              | Adherence + optional hydration                                    | Adherence (1–3) + **anchors by goal/phase** (protein per meal, weekly weight-rate target) + **optional weight tracking** with guardrails. Still no calories, no macros                |
| **Home (Today)**      | Index + checklist + coach entry + trend                           | **One primary next action** + index + today's adjusted session + accumulated data (plan progress, weight trend, per-pillar summary)                                                  |
| **Navigation**        | Today + Sleep / Exercise / Nutrition pillars                      | 4 tabs: `Today · Training · Food · Sleep` (`Hoy · Entreno · Comida · Sueño`). Coach is an action in Today; Profile via avatar                                                       |
| **Goal model**        | `performance / health / fat_loss` (client), `recover_better` (backend) | `build_muscle · recomposition · fat_loss · health · performance`; `recover_better` maps to `health`                                                                              |
| **Notifications**     | Check-in reminder + band alerts                                   | Adds session reminder (planned days only), evening food reminder (off by default), proposal ready; all toggleable by type                                                            |
| **Success metrics**   | Absolute targets (D30 ≥ 50 %, NPS > 40, etc.) set without pre-registration | Leading indicators per slice, cohort-based; **thresholds pre-registered by Agent 24** in `experiment-card.md`, not in this PRD                                                    |
| **Work order**        | Slices 1–4 (logging → persistence → coach → beta)                 | Slices **A** onboarding · **B** plan/training · **C** Today · **D** Food · **E** coach proposals                                                                                     |

### 0.2 Scope conflicts resolved (app-flow §1.3 and others found in v1)

| # | v1 statement | v2 resolution | Rationale |
| - | ------------ | ------------- | --------- |
| C1 | §3.1 / §4.1: onboarding ≤ 3 **skippable** steps | **Mandatory**: 1 consent + 6 question screens + 1 reveal, no "Skip", target ≈ 90 s | Safety screening can never be skipped, and the answers generate the plan. Fallback if completion misses its threshold: move "Body" and "Your sleep" to the first week (app-flow §14 #1). Consent, age and health check never move |
| C2 | §3.1: age and biological sex deferred to progressive profiling | **Asked in onboarding** (birth year as safety gate; sex with "prefer not to say"). Name and other non-essential data stay in progressive profiling | Age gates eligibility; sex drives female- and older-adult-specific notes |
| C3 | §4.2: workout = type + duration + RPE | **Plan sessions** with outcome + RPE, optional per-exercise logs. Free log (type + duration + RPE) kept for non-plan activity | Guided plan needs session outcome; detail enables progression |
| C4 | Out of MVP: calorie/macro counting | **Still out.** Anchors are habits expressed as food examples, not numbers to count | Low friction; eating-disorder risk |
| C5 | No training-plan capability in MVP | **Guided plan is a core capability** (Slice B) | PO decision; answers "what should I do today?" concretely |
| C6 | §3.1 / §6.1: navigation around Sleep / Exercise / Nutrition pillars | 4 tabs `Today · Training · Food · Sleep`; Coach inside Today; Profile via avatar | ≤ 5 bottom items; Coach is contextual, not a destination |
| C7 | §4.1: local onboarding flag | Server is the source of truth (`onboarding_step`, `onboarding_completed_at`); local cache only for offline launches, server wins | Onboarding shown once per account, never per device or reinstall |
| C8 | §4.1: "target sleep" in onboarding | "Usual hours of sleep" (5–10 h) as the index baseline | Baseline must describe habit, not aspiration |
| C9 | §4.2 #4: check-in = energy, mood, soreness | Adds "Pain that isn't normal soreness?" with area; areas persist until cleared | Pain triage and exercise swaps |
| C10 | §2: absolute success targets and NPS | Replaced by per-slice cohort indicators; thresholds owned by Agent 24 | Lean gate: thresholds are pre-registered, never set or retrofitted in the PRD |
| C11 | Header: "Greenfield (no code)" | Code exists for v1; `lean-canvas.md` asks to freeze new feature work until the concierge pilot. PO chose the full flow anyway | Recorded as open risk R1 (§11) for Agent 24 to rule on |

---

## 1. Purpose and problem

- **Problem:** fatigue accumulates silently. People train, sleep poorly, and eat without adjusting; they don't notice the overload until they hit a plateau, an injury, or burnout. Almost no app **closes the loop** sleep → recovery → training → nutrition; they stop at dashboards instead of a **clear decision**.
- **Question the app answers every day:** _"What should I do today, and why?"_
- **Usage moment:** daily, under 30 s for the minimum loop (sleep + check-in + session outcome). The one-time onboarding (≈ 90 s) is the only longer moment, and it pays back with a plan.
- **Why now:** a real gap in **Spanish / low bandwidth / LatAm**, ignored by Noom, MyFitnessPal and Fitbod, which optimize for the U.S., English and premium wearables.
- **User ROI:** an actionable daily decision applied to a concrete session ("today's session, adjusted for yellow: 2 sets removed") that prevents plateaus and injuries.

### 1.1 Principles (from app-flow §1.1)

1. Decision over dashboard. 2. Seconds, not minutes. 3. Offline-first. 4. Honest about uncertainty. 5. Rest is a win. 6. Safety outranks goals and engagement. 7. es-CO and en with equal weight; accessibility AA.

---

## 2. Persona and jobs to be done

- **Primary user:** adults **18+** (beachhead 25–45) in **Colombia** who train consistently (strength or recreational sport, neither absolute beginners nor elite), have experienced plateaus or overtraining, use a **mid-range Android phone**, and don't depend on wearables.
- **Secondary (served safely, not targeted):** users with a screening flag (ActiveLimited), pregnant/postpartum users, users over ~45 moving to higher intensity.
- **Excluded:** under 18 (Blocked state).

| JTBD | Served by |
| ---- | --------- |
| J1 — "When I wake up, tell me whether to push, go light, or rest today" | Recovery index + band adjustment (Slices B, C) |
| J2 — "Give me a plan that fits my week, my equipment and my sport" | Onboarding + plan generation (Slices A, B) |
| J3 — "Help me progress without thinking about sets and loads" | Session logging + double progression + weekly review (Slices B, E) |
| J4 — "Help me eat for my goal without counting calories" | Food anchors + adherence (Slice D) |
| J5 — "Keep me safe when something hurts or I have a health condition" | Screening, ActiveLimited, pain areas (Slices A, B, C) |

---

## 3. Hypothesis and learning goals

- **Product thesis (v2):** _a Spanish-language coach that turns body signals (sleep + load + check-in) into a daily recovery band **applied to a guided training plan** gets users to act on the recommendation and keep logging, above what free logging achieved._
- **Experiment design, thresholds, comparison group and kill criteria:** owned by **Agent 24** in `experiment-card.md`. This PRD proposes indicators only (§7).

### 3.1 Traceability to `lean/assumptions.md`

| Assumption | How v2 tests it |
| ---------- | --------------- |
| **A-007** — users change what they do because of the daily recommendation | Band-adjusted session shown and logged (Slices B, C); behavior on yellow/red days |
| **A-006** — users log manually every day (~30 s) without a wearable | Minimum loop (sleep → check-in → session outcome) in Today (Slice C) |
| **A-005** — the segment lacks a reliable way to decide "push / go light / rest" (trains by feel or a fixed plan) | Guided plan that adapts daily vs. a fixed plan (Slice B) |
| **A-012** — users trust an AI coach with their data and recommendations | Coach proposals accepted or rejected (Slice E) |
| **A-008** — Spanish-native experience matters | es-CO and en parity; locale split in every metric |

### 3.2 Candidate assumptions for Agent 24 to add and rank

v2 introduces bets not present in `assumptions.md`. Proposed IDs are provisional (`CA-*`); Agent 24 assigns final IDs and ranks them.

| ID | Candidate assumption | Slice |
| -- | -------------------- | ----- |
| CA-1 | Users complete a mandatory ≈ 90 s onboarding including a health check without abandoning at a rate that kills acquisition | A |
| CA-2 | A guided plan increases daily logging and check-in consistency compared with free logging | B, C |
| CA-3 | Users log session outcomes for planned sessions; a meaningful share adds per-exercise detail | B |
| CA-4 | Habit anchors (protein per meal, weekly weight rate) without calorie counting are perceived as useful and followed | D |
| CA-5 | Users accept server-validated coach proposals often enough to justify the proposal system | E |

---

## 4. Scope of this cycle (full flow, sliced)

### 4.1 Includes

| Slice | Capability | Revert target if the slice misses its threshold (proposal for Agent 24) |
| ----- | ---------- | ------------------------------------------------------------------------ |
| **A — Onboarding** | Single-path auth, consent, age gate, health check, body, goal, week (incl. recurring activities), sleep baseline, plan reveal; server-side onboarding state; Blocked and ActiveLimited states; Profile editing and clearance | Move "Body" and "Your sleep" to week 1 (app-flow §14 #1). Consent, age gate and health check are never reverted |
| **B — Plan & Training** | Plan generation, mesocycle lifecycle, Training tab, band adjustment, session screen and logging, per-exercise detail, free log, recurring blocks, missed/replaced sessions, pain swaps, weekly review rules | Free logging (v1) with band recommendation only |
| **C — Today** | Next-action engine, index card, today's session card, accumulated data, check-in sheet with pain, Sleep tab, offline/low-confidence/first-day states, notifications | v1 Today (index + checklist) |
| **D — Food** | Adherence 1–3, anchors by goal/phase, protein reference weight, optional hydration, optional weight tracking with guardrails | Adherence + hydration only (v1) |
| **E — Coach proposals** | Coach grounding on plan data, structured plan diffs validated server-side, proposal card, Accept / Not now, one pending max, offline queue | Coach chat without proposals (v1) |

Build order: **A → B → C → D → E**. C depends on B for the session card; D depends on A for weight/height; E depends on B.

### 4.2 Pricing hypothesis

- **No monetization this cycle.** The beta is free; no payment screens.
- **Hypothesis carried forward (A-011, deferred):** ~USD 4–6/month subscription, with the coach daily message cap and proposals as the future premium boundary. Not tested until problem and behavior assumptions (A-001, A-002, A-007) hold.

---

## 5. Functional requirements

Priority: **P0** = required for the slice to ship; **P1** = ships in the slice if capacity allows, otherwise next increment. Section references (§x) point to `app-flow.md`.

### 5.1 Slice A — Onboarding, screening and Profile

| ID | Pri | Requirement | Acceptance criteria |
| -- | --- | ----------- | ------------------- |
| FR-A01 | P0 | **Single-path auth.** Welcome → email or phone → one-time code. No "log in vs register" choice (§2, §3) | Given a new or returning identifier, the same screens are shown; after the code is verified the app routes based only on the server response |
| FR-A02 | P0 | **Server-side onboarding state.** `onboarding_step` and `onboarding_completed_at` live on the server and are fetched right after verification, before routing (§3, §12.1) | (a) A user who completed onboarding on device 1 and signs in on device 2 or after reinstall lands on Today. (b) A user interrupted at step N resumes at step N on any device. (c) On conflict between local cache and server, the server value wins |
| FR-A03 | P0 | **Consent screen** before any health question, with link to the data policy in the active locale (§4.1 #0) | No health question is reachable without an accepted consent record with timestamp and policy version |
| FR-A04 | P0 | **About you:** birth year + sex (female / male / prefer not to say) (§4.1 #1) | Both required to continue; "prefer not to say" is a valid answer |
| FR-A05 | P0 | **Age gate 18+ (self-declared, no verification).** The consent screen has a required checkbox "I confirm I am 18 or older". Not checking it, or a birth year that makes the user certainly under 18 (`current_year − birth_year < 18`), → Blocked state with calm message, suggestion of a qualified coach with a guardian, account deletion offered; no data kept beyond legal minimum (§3, §4.3) | Consent cannot be submitted as eligible without the checkbox; the confirmation is stored with a timestamp; a birth year with `current_year − birth_year < 18` routes to Blocked; the boundary year (`= 18`) is eligible because the user self-declared; no health answers are stored for Blocked users; delete account is available from the Blocked screen |
| FR-A06 | P0 | **Health check:** the 7 PAR-Q+ style questions (§4.2), each Yes / No, no pre-selected answer, plus "None of these apply to me" which sets all 7 to No in one tap while keeping rows visible (§4.1 #2) | Continue is disabled until all 7 have an explicit answer; "None apply" sets all to No visibly; answers are stored with `answered_at` |
| FR-A07 | P0 | **Screening outcome.** Any Yes → ActiveLimited, recording which answer triggered it; all No → Cleared (§4.3) | (a) Flag on Q1–Q5 or Q7: Training shows light-activity card (walk/easy cycling 20–40 min, mobility), no plan; Food shows health/maintenance anchors only (no deficit); referral message shown. (b) Flag on Q6: same plus no weight-rate target. (c) Cleared: full plan |
| FR-A08 | P0 | **Body:** weight (kg), height (cm) with numeric steppers and sensible starting values (§4.1 #3) | Values within plausible ranges (defined by Agent 04) are required to continue |
| FR-A09 | P0 | **Goal + experience.** Goal enum `build_muscle · recomposition · fat_loss · health · performance`; experience < 1 y / 1–3 y / > 3 y → novice / intermediate / advanced (§4.1 #4) | Stored as the v2 enum; existing `recover_better` users migrate to `health`; experience maps deterministically to training status |
| FR-A10 | P0 | **Your week:** days/week (2–6), minutes/session (30/45/60/75+), equipment (full gym / home with dumbbells / bodyweight only), other activity (none / running / team sport / CrossFit / physical job); for each recurring activity: weekday(s), ~minutes, usual effort (easy/moderate/hard) (§4.1 #5) | Each selected recurring activity requires ≥ 1 weekday, minutes and effort; stored as recurring activities |
| FR-A11 | P0 | **Your sleep:** usual hours (slider 5–10 h) as index baseline (§4.1 #6) | Baseline is saved and used by the index from day 1 |
| FR-A12 | P0 | **Onboarding UX rules:** progress bar "Step n of 6", Back always available, no Skip, large controls, both locales (§4.1) | Every question screen shows progress and Back; no Skip control exists; all copy present in es-CO and en |
| FR-A13 | P0 | **Plan reveal:** pick training weekdays (preselected from days/week); summary card with plan name, days/week, mesocycle weeks (4/6/8 by status), phase, weekly structure (day → session → ~minutes), one "why" line, stated assumptions; CTA "Start my plan" → Today (§4.4) | Number of selected weekdays must equal days/week; tapping "Start my plan" sets `onboarding_completed_at`; ActiveLimited users see the light-activity summary instead of a plan |
| FR-A14 | P0 | **Offline completion.** After the code is verified, onboarding can finish offline: steps saved locally, plan generated on device, completion synced on reconnect (§11) | With network cut after verification, the user reaches Today with a plan; on reconnect the server records completion and the same plan (parity, NFR-05) |
| FR-A15 | P0 | **Clearance.** Profile → Health check shows status (cleared / limited and why), "My doctor cleared me for moderate to vigorous training", "Redo health check" (§4.3, §9.2) | Confirming clearance stores a timestamp with the original flag and unlocks plan generation; Q6 clearance requires the obstetric-clearance wording |
| FR-A16 | P1 | **Re-screening prompts** after the user reports illness or surgery, and once when a user over ~45 moves to a higher-intensity plan (§4.3) | The prompt fires once per trigger; a new Yes moves the user to ActiveLimited (§3 state diagram) |
| FR-A17 | P0 | **Profile** sections: About you, Health check, Goal and training, Sleep, Food (weight tracking on/off), Notifications, Language and theme, Privacy and data (policy, export, delete), Account (§9.2) | Every onboarding answer is editable; export produces the user's data; delete removes the account per policy |
| FR-A18 | P0 | **Plan regeneration on profile change** (goal, days, weekdays, equipment, minutes, other activity) with confirmation "This builds a new plan from next week. Your history is kept." (§6.4) | After confirm, a new plan version starts next week; past logs remain visible and linked to the old version |

### 5.2 Slice B — Plan and Training

| ID | Pri | Requirement | Acceptance criteria |
| -- | --- | ----------- | ------------------- |
| FR-B01 | P0 | **Deterministic plan generation** from versioned templates in `rulesets/`: days → split, experience → volume and RIR, equipment → exercises, minutes → exercises per session, goal → rep zones and cardio; volume starts at the low end of the range (§6.4, §12.4) | Same inputs + same template version → identical plan on client and server (parity fixtures) |
| FR-B02 | P0 | **Recurring activities as fixed blocks** in the week; no hard lower-body session the day before a hard activity; lifting volume starts at the low end when recurring activities exist (§6.1, §6.4, §14 #5) | For a fixture with "Football · Thu · hard", no hard lower-body session is scheduled on Wednesday |
| FR-B03 | P0 | **Mesocycle length by status:** novice 4, intermediate 6, advanced 8 weeks; last week is a deload (30–50 % fewer sets, RIR ≥ 3, moderate loads) followed by a short review screen ("What went well, what to change") and the next mesocycle generated (§6.4, §14 #3) | Mesocycle weeks are stored in the plan's input snapshot; the deload week and review appear at the configured week |
| FR-B04 | P0 | **Training tab:** today's card (session / rest / light activity), this week with status, my plan (weeks, sessions, why), history and progress per main lift, proposals (badge when pending), "Log another activity" (§6.1) | All six entries reachable from the tab; ActiveLimited shows light activity instead of a session |
| FR-B05 | P0 | **Daily band adjustment** applied to today's session (§6.2): green med/high → as planned, progression allowed; green low → as planned, no top-set attempts; yellow → same loads, RIR +1 (never < 2 RIR), ~1/3 fewer sets, no failure, intervals → easy cardio; red med/high → recovery session (walk/easy cycling 20–40 min, mobility, or technique ≤ 50 % volume, RIR ≥ 4); red low → light session or rest | Each band × confidence fixture produces the specified prescription; band is read from the index ruleset and never recomputed by the plan or the coach |
| FR-B06 | P0 | **Adjustment is explicit:** session screen shows e.g. "Adjusted for yellow: 2 sets removed, RIR 2–3" with a "Why?" link (§6.2) | Every non-green session shows the adjustment text and Why link |
| FR-B07 | P1 | **Priority sessions** (test day, match) move to the next green day (§6.2) | A priority session on a yellow/red day is offered on the next green day |
| FR-B08 | P0 | **Session logging, minimum 3 taps:** outcome (done / adjusted / skipped) → session RPE 1–10 → save; duration prefilled with planned minutes; skipped gets a neutral confirmation (§6.3) | A "done" log is completable in 3 taps; session load = RPE × duration; skipping shows no guilt copy |
| FR-B09 | P1 | **Optional per-exercise detail:** load, reps per set, RIR of last set, prefilled from the last time for that exercise; unlocks double-progression suggestions ("Last time 3×12 at 20 kg: try 22.5 kg") (§6.3) | Repeat session detail is confirmable without retyping; suggestion appears only when detail exists; without detail the plan says "Add your loads to get precise progression" |
| FR-B10 | P0 | **Free log** (type + duration + RPE) for activity outside the plan; counts toward load and tomorrow's index (§6.1) | A free log changes tomorrow's load input exactly as a session log of the same RPE × duration |
| FR-B11 | P0 | **Free log on a planned day:** planned session stays pending; sheet offers [Move it to {next free day}] [Count this instead] [Keep it for later today]; "Count this instead" marks it `replaced` (neutral) (§6.1, §14 #6) | No double counting: load comes only from logged activity; `replaced` is treated like skipped in progress, never as failure |
| FR-B12 | P0 | **Recurring block logging in one tap** (prefilled type, minutes, effort → RPE) (§6.1) | One tap creates the log; values editable |
| FR-B13 | P0 | **Missed session** is never stacked onto the next day; week view offers "Move to {next free day}" or "Skip" (neutral) (§6.1) | No day ever contains two planned sessions as a result of a miss |
| FR-B14 | P0 | **Pain swaps:** an active pain area (FR-C07) overrides the band for that area: exercises loading it are swapped for pain-free alternatives and a professional evaluation is suggested; no diagnosis (§5.4, §6.2) | With "knee" active, no exercise tagged as loading the knee appears in today's session |
| FR-B15 | P0 | **Weekly review rules** (every 1–2 weeks): progressing → keep; stalled ≥ 2 weeks with good recovery → coach proposal (+1–2 sets or variant); ≥ 3 yellow/red days in a week or lifts down → reactive deload proposal (§6.4). Rules run offline; resulting proposals are generated in Slice E | Fixtures for each condition produce the expected outcome (keep / proposal request) |
| FR-B16 | P0 | **Chronic short sleep** (7-day average ≥ 1 h under baseline) adds "Short on sleep this week: we kept your volume steady" to the session card and is an input to the weekly review (§8) | Fixture with the condition shows the line and blocks volume increases that week |

### 5.3 Slice C — Today, check-in and Sleep

| ID | Pri | Requirement | Acceptance criteria |
| -- | --- | ----------- | ------------------- |
| FR-C01 | P0 | **Navigation:** 4 bottom tabs `Today · Training · Food · Sleep` (es `Hoy · Entreno · Comida · Sueño`); Coach as an action row in Today; Profile from the avatar top right (§2) | Exactly 4 tabs; Coach and Profile reachable from Today in one tap |
| FR-C02 | P0 | **One primary next action** card, evaluated top to bottom, first match wins; day starts at 04:00 local (§5.1): 1 no sleep log → log sleep; 2 no check-in → check-in; 3 planned session not logged (green/yellow) → today's session; 3r (red) → recovery or rest; 4 after 17:00 or session logged and no food log → food; 5 rest day → "Rest day: this is progress too"; 6 → "Day closed" | Rule fixtures produce the right action for each state; it is the only primary CTA on screen; ActiveLimited turns step 3 into "Light activity today: {suggestion}" |
| FR-C03 | P0 | **Continuous morning loop:** after saving sleep from the next action, the check-in sheet opens directly ("Next: check-in") (§5.1, §8) | Sleep save → check-in sheet without returning to Today |
| FR-C04 | P0 | **Recovery index card:** 0–100, band, one-sentence reason, confidence; low confidence shown as a range/estimate with "Missing: {data}" and a link to log it (§5.3) | Index computes offline; with missing sleep or check-in it is never shown as an exact number |
| FR-C05 | P0 | **Today's session card:** name, band adjustment, ~minutes; marked "estimate" when confidence is low (§5) | Card matches the Training tab prescription for today |
| FR-C06 | P0 | **Check-in sheet:** energy, mood, muscle soreness (1–5) + "Pain that isn't normal soreness?" (No/Yes) → area (shoulder, elbow/wrist, lower back, hip, knee, ankle, other) → pain-triage message (§5.4) | Completable in ~15 s without pain; with pain, area is required and triage copy is shown |
| FR-C07 | P0 | **Persistent pain areas:** an area stays active until cleared; while active, check-in opens with "Is your {area} still bothering you? (Yes / Better now)"; "Better now" or Profile clears it; 14+ days active repeats the professional-evaluation suggestion once (§5.4, §14 #2) | Area state survives app restarts and devices; the 14-day suggestion fires exactly once per episode |
| FR-C08 | P0 | **Accumulated data (level 3):** plan progress ("Week 2 of 6 · 3 of 4 sessions" + session dots with icons, not color only); weight trend (only if opted in); per-pillar summary (sleep 7-day avg vs baseline, training load trend ↑↓→, food adherence days); each block taps into its tab; empty states per §5.2 | Empty states render before data exists; no streaks and no "you broke your streak" copy anywhere |
| FR-C09 | P0 | **Today states:** offline (all works except Coach row, disabled with "Coach needs a connection"; banner only while sync pending); first day (index unavailable until sleep + check-in); loading skeletons (§5.3) | Each state reproducible in QA |
| FR-C10 | P0 | **Sleep tab:** hours + quality (1–5), "Same as yesterday" in one tap, editable the same day; 7–14 day trend vs baseline; baseline editable here and in Profile (§8) | Same-as-yesterday creates today's log in one tap |
| FR-C11 | P0 | **Notifications**, each toggleable by type: morning check-in (configurable time), session reminder on planned days only, evening food reminder (off by default), red-band alert and back-to-green alert, proposal ready (§11) | No session reminder on rest days; food reminder off on first install |

### 5.4 Slice D — Food

| ID | Pri | Requirement | Acceptance criteria |
| -- | --- | ----------- | ------------------- |
| FR-D01 | P0 | **Adherence 1–3** ("Off my plan / More or less / On my plan") feeding the index as in v1; adherence this week view (§7.1, §7.2) | One tap logs adherence; index uses it as before |
| FR-D02 | P0 | **Anchors by goal/phase** per §7.2 table: protein source at each of 3–4 meals (every meal in fat loss); weekly weight-rate target (`build_muscle` +0.25 to +0.5 %, `recomposition` stable ±0.25 %, `fat_loss` −0.5 to −1.0 % with lean users toward −0.5 to −0.7 %, `health`/`performance` stable); one extra anchor per goal | Each goal fixture shows its anchors; no calorie or macro number appears anywhere |
| FR-D03 | P0 | **Protein per meal** 0.4–0.55 g/kg of a **reference weight**: current weight, or weight at BMI 25 (`25 × height_m²`) when BMI ≥ 30; shown once as context ("≈ 30 g per meal for you"), then as LatAm food examples; reference weight never shown; weight-rate percentages use current weight (§7.2, §14 #4) | Fixtures for BMI < 30 and ≥ 30 produce the expected gram range; the reference weight value is not rendered |
| FR-D04 | P0 | **Safety overrides:** ActiveLimited → health/maintenance anchors only, no deficit; pregnancy/postpartum flag → no deficit and no weight-rate target (§4.3) | Fat-loss goal + any flag never shows a negative weight-rate target |
| FR-D05 | P1 | **Hydration** optional, one tap (§7.1) | Optional; absence does not lower index confidence |
| FR-D06 | P0 | **Optional weight tracking:** opt-in from Food or plan reveal; suggest 3+ morning weigh-ins/week; show weekly average and change, never a single weigh-in as progress; trend after 2 weeks as a range with the phase target band (§7.3) | Without opt-in, no weight prompts beyond onboarding; trend hidden until 2 weeks of data |
| FR-D07 | P0 | **Disordered-eating guardrails:** weight tracking and weight-rate targets are disabled automatically when the goal is incompatible (pregnancy flag) or eating-disorder signals are detected; Food then shows only adherence, gentle anchors and referral copy (§7.3) | On trigger, weight UI and targets disappear and referral copy is shown; detection criteria per open question Q4 |
| FR-D08 | P0 | **Body-neutral language:** no "good/bad" foods; weight gain in `build_muscle` framed as on track; plateau (weight trend off target 2–3 weeks) triggers a habit proposal (e.g. +2,000 steps/day, one more protein meal), never a kcal number (§7.2, §7.3) | Copy review checklist passes in both locales |

### 5.5 Slice E — Coach and proposals

| ID | Pri | Requirement | Acceptance criteria |
| -- | --- | ----------- | ------------------- |
| FR-E01 | P0 | **Coach entry points:** Today action row, session screen ("Ask the coach about this session"), proposal card (§9.1) | All three open the coach with the relevant context |
| FR-E02 | P0 | **Grounding** adds current week, today's session and adjustment, last session outcome/detail, food anchors, weight trend (if opted in), and screening **status only** (`cleared` / `limited`) (§9.1, §12.2) | Grounding payload never contains health-check answers, flag reasons or pain-area details (see Q3) |
| FR-E03 | P0 | **Reply contract** unchanged: ≤ 3 short paragraphs, one recommendation, ≤ 1 question, referrals first; daily message cap unchanged; no diagnosis (§9.1) | Coach eval set passes; cap message shown when reached |
| FR-E04 | P0 | **Proposals are structured diffs** (add/remove sets, swap exercise, deload, move a day), never free text applied to the plan; the coach never edits the plan directly (§6.5, §12.4) | No code path lets LLM output modify a plan without a user Accept |
| FR-E05 | P0 | **Server-side validation** of every diff against template constraints: weekly sets per muscle within range, RIR ≥ 0, no exercise excluded by equipment or an active pain area, session duration within the user's minutes; invalid diffs are rejected and never reach the client (§12.4) | Each constraint has a failing fixture that is rejected |
| FR-E06 | P0 | **Proposal card:** what changes, why (user's own data), [Accept] [Not now]; Accept → new plan version from the next session; Not now → dismissed, revisitable in Proposals; badge on Training + card in Today level 3 (§6.4, §10.4) | Accept creates a new plan version; rejected proposals remain listed |
| FR-E07 | P0 | **Max one pending proposal** at a time (§6.5) | A second proposal is not generated while one is pending |
| FR-E08 | P0 | **Offline:** coach chat and proposal generation unavailable; accepting a cached proposal offline is queued and applied on sync; index, plan and band adjustment remain (§6.5, §11) | Offline Accept applies exactly once after reconnect |
| FR-E09 | P1 | **Food habit proposals** on plateau (FR-D08) use the same card and Accept / Not now flow | See Q5 on whether habit proposals share the one-pending limit |

---

## 6. Non-functional requirements

| ID | Area | Requirement |
| -- | ---- | ----------- |
| NFR-01 | **Offline-first** | Onboarding (after code verification), all logs, index, band adjustment, plan view, session screen, plan generation and weekly review rules work without network (§11). Only coach chat and proposal generation need it. Offline logs sync without duplicates on reconnect |
| NFR-02 | **Latency** | Cold start < 3 s on a mid-range Android 9+ device; index and band adjustment computed locally with no perceptible delay; on-device plan generation fast enough that the reveal screen shows no blocking wait (target to be set by Agent 04 in the TRD); first index and first session visible < 3 min from first open; daily minimum loop < 30 s |
| NFR-03 | **Privacy — special-category data** | Health-check answers, flags, clearance and pain areas are **special-category health data**: explicit consent before collection (Colombian Ley 1581 de 2012), encrypted at rest, minimal retention, **excluded from analytics and from LLM grounding except as a status** (`cleared` / `limited`). Under-18: no health data stored. Export and delete available. Requires Agent 17 review |
| NFR-04 | **Privacy — analytics** | Product analytics carry funnel and outcome events only (step reached, session outcome, proposal decision), never health answers, pain areas, weight values or free-text coach content. Metrics in §7 must be computable under this rule |
| NFR-05 | **Determinism and parity** | Index, band adjustment and plan generation are deterministic, versioned in `rulesets/`, with Python/TS parity fixtures; the same inputs produce the same plan offline and online |
| NFR-06 | **Safety** | Screening never skippable; referral phrasing per `safety-guardrails.md §8`; non-aversive, body-neutral copy; no medical diagnosis; no streaks or guilt mechanics |
| NFR-07 | **Locales** | es-CO and en fully translated with equal weight, device-language detection, in-app switch; coach replies in the active language; i18n ready for more locales |
| NFR-08 | **Accessibility** | WCAG 2.x AA contrast; touch targets ≥ 48 dp; color never the only signal (band = color + icon + text; session dots with icons); steppers, sliders and yes/no lists operable with screen readers; review by Agent 15 |
| NFR-09 | **AI cost and resilience** | Daily message cap; compact prompts; bounded per-user budget; any coach failure degrades to the rules-based index and plan |
| NFR-10 | **Platform** | Android 9+ mid-range; React Native architecture ready for iOS without a rewrite (iOS not published) |
| NFR-11 | **Revertibility** | Each slice can be disabled independently (revert targets in §4.1) without data loss; mechanism defined by Agent 04 |

---

## 7. Success metrics (leading indicators per slice)

**Rules:** every metric is a **rate within a cohort** (weekly sign-up cohort, split by locale, goal and training status; ActiveLimited users reported separately). **No vanity metrics** (total users, downloads, installs, page views, followers, total messages). **All thresholds, sample sizes, durations and comparison groups are to be pre-registered by Agent 24 in `experiment-card.md`;** none are set here.

| Slice | Metric (cohort-based) | Definition | Tests | Threshold |
| ----- | --------------------- | ---------- | ----- | --------- |
| A | **Onboarding completion rate** | Users reaching "Start my plan" / users who accepted consent, per weekly cohort | CA-1 | To be pre-registered by Agent 24 |
| A | **Per-screen drop-off** | Share of users who reach screen n but not n+1 | CA-1; triggers the §14 #1 fallback | To be pre-registered by Agent 24 |
| A | Median onboarding duration | Consent → reveal, completers only | CA-1 (≈ 90 s design target) | To be pre-registered by Agent 24 |
| A | Resume-to-complete rate | Interrupted onboardings completed within 7 days | FR-A02 | To be pre-registered by Agent 24 |
| B | **Session log rate** | Planned sessions with an outcome logged by end of next day / planned sessions, per cohort week 1–4 | CA-3, A-006 | To be pre-registered by Agent 24 |
| B | Detail adoption | Share of logged sessions with per-exercise detail | CA-3 | To be pre-registered by Agent 24 |
| B | **Band-consistent behavior** | On red days: share logged as recovery/rest or RPE ≤ the red prescription; on yellow days: share logged as done/adjusted vs skipped | A-007 | To be pre-registered by Agent 24 |
| B | Mesocycle reach | Share of a cohort reaching the deload week of mesocycle 1 | CA-2 | To be pre-registered by Agent 24 |
| C | **≥ 4 check-in days/week** | Share of plan users with ≥ 4 days/week with check-in + index viewed (v1 north star, now cohort-based) | CA-2, A-006 | To be pre-registered by Agent 24 |
| C | Morning loop completion | Days with sleep + check-in in one continuous flow / active days | A-006 | To be pre-registered by Agent 24 |
| C | Next-action tap-through | Days where the primary next action was completed / days Today was opened | Decision-over-dashboard | To be pre-registered by Agent 24 |
| C | Week-4 / week-8 active rate (lagging) | Share of cohort with ≥ 1 check-in in week 4 / week 8 | CA-2 | To be pre-registered by Agent 24 |
| D | Food log days/week | Days with adherence logged / active days, per cohort | CA-4 | To be pre-registered by Agent 24 |
| D | Weight-tracking opt-in and consistency | Opt-in share; among opted-in, share with ≥ 3 weigh-ins/week | CA-4 | To be pre-registered by Agent 24 |
| E | **Proposal acceptance rate** | Accepted / proposals shown, per cohort and proposal type | CA-5, A-012 | To be pre-registered by Agent 24 |
| E | Validation rejection rate | Server-rejected diffs / generated diffs (quality, not engagement) | FR-E05 | To be pre-registered by Agent 24 |
| E | Post-acceptance adherence | Session log rate 2 weeks after Accept vs 2 weeks before | CA-5 | To be pre-registered by Agent 24 |

**Safety guardrails (monitored, never optimized as success metrics):** ActiveLimited share per cohort (status only), share of active pain episodes reaching 14 days, eating-disorder guardrail activations, unsafe-reply rate on the coach eval set. A rise is a stop-and-review signal, not a growth lever.

**Comparison group:** app-flow §13 suggests "users with a plan vs without". In v2 every Cleared user gets a plan, and ActiveLimited users are not a valid control (different population). Agent 24 must choose the comparison (e.g. v1 historical cohort, holdout, or pre/post) — see Q2.

---

## 8. Out of scope / non-goals (this cycle)

- Calorie or macro counting, food diary, food photos/voice, body-fat estimation, **any body photos**.
- LLM-generated plans or LLM edits applied without user acceptance; free-text plan changes.
- Medical diagnosis, clinical or medically supervised programs, rehab protocols for reported pain.
- Users under 18.
- Wearables and Health Connect / Google Fit / Apple Health integrations (manual logging only).
- iOS publication; multi-country (Colombia only); B2B; GLP-1 segment.
- Paywall, subscriptions, payments.
- Community, challenges, leaderboards, streaks, social sharing.
- Advanced analytics and long-term longitudinal dashboards beyond plan history, per-lift progress and 7–14 day trends.
- Password-based auth (passwordless only unless policy requires).

---

## 9. Conceptual data (for Agent 04; technology not chosen here)

Entities the product needs: user profile (v2 fields: birth year, sex, weight, height, goal v2, experience, days, weekdays, minutes, equipment, other activities, sleep baseline, weight-tracking flag, onboarding step/completion), consent record, health screening (answers, flags, clearance), recurring activities, training plan (version, status, mesocycle weeks, input snapshot), plan sessions, session logs (outcome incl. `replaced`, band applied), exercise logs, free activity logs, sleep logs, check-ins, pain areas (reported/cleared), nutrition check-ins, body-weight logs, recovery scores, plan proposals (diff, reason, status), coach messages. Proposed schema in app-flow §12; the TRD is authoritative.

---

## 10. Dependencies and gates

| # | Gate | Owner | Blocks |
| - | ---- | ----- | ------ |
| 1 | This PRD v2 | Agent 03 | — (done) |
| 2 | **Learning gate:** `experiment-card.md` covering slices A–E with pre-registered thresholds, sample size, duration, comparison group, kill criteria and which slice reverts on a miss; add and rank CA-1…CA-5 in `assumptions.md` | **Agent 24** | All build work (Agents 11–14) |
| 3 | TRD update from app-flow §12 (onboarding state, screening data, plan model, template/proposal validation, slice flags, latency targets) | Agent 04 | Data layer, API, screens |
| 4 | Data layer and API | Agents 13, 14 | Screens that need live API |
| 5 | Screens and components (next-action card, session screen, proposal card, health-check list) | Agent 12 with Agent 09 | — |
| 6 | Security review: screening and pain data, LLM proposal validation, onboarding state, analytics payloads | **Agents 16 and 17** | Merge/release on any open Critical/High |
| 7 | Accessibility review (band + icon + text, session dots, steppers, yes/no lists) | **Agent 15** | Release below AA |
| 8 | Coach content: es/en copy, system prompt with plan grounding, proposal eval cases | Training Coach | Slice E release |
| 9 | Cycle close: pivot-or-persevere recorded in `pivot-decision.md` | Agent 26 | Next cycle |

Security (16, 17) and accessibility (15) are exempt from the learning gate and never market-validated.

---

## 11. Risks and open questions

### 11.1 Risks

| ID | Risk | Mitigation |
| -- | ---- | ---------- |
| R1 | **Gate conflict:** `lean-canvas.md` freezes new feature work until the concierge pilot validates A-007; `problem-solution-fit.md` (Agent 25) does not exist; A-001/A-002 are untested. The PO chose the full flow | Agent 24 must explicitly rule whether the experiment card authorizes build before the pilot, or sequence the pilot first. Slices keep each investment revertible. **Ruled 2026-10-29:** see [`lean/experiment-card.md`](../lean/experiment-card.md) §0 (Q2 resolved in §7) |
| R2 | **Wedge dilution:** goals `build_muscle` / `recomposition` and English day 1 broaden beyond the canvas wedge (fatigue, Spanish, LatAm) | Report every metric split by goal and locale; any re-focus is a pivot decided by Agent 26 |
| R3 | Mandatory onboarding drop-off | Per-screen funnel; pre-agreed fallback (§14 #1); safety screens never move |
| R4 | Scope size (full flow) vs. learning speed | Strict slice order A→E; each slice ships behind its own revert path |
| R5 | Unsafe or invalid coach proposals | Structured diffs, server validation, user acceptance, eval set |
| R6 | Health-data exposure (screening, pain, weight) | NFR-03/04, Agent 17 review, analytics allow-list |
| R7 | Eating-disorder harm from weight tracking | Opt-in, weekly averages only, automatic disable, referral copy |
| R8 | Manual logging fatigue (A-006) | 3-tap minimum, prefills, same-as-yesterday, one-tap recurring blocks |

### 11.2 Open questions (not resolvable from app-flow v2)

| ID | Question | Proposed owner |
| -- | -------- | -------------- |
| Q1 | ~~Birth year alone cannot decide 18+ at the year boundary.~~ **Resolved 2026-10-29 (PO):** self-declared 18+ checkbox on consent, no verification; boundary year eligible. Minimum age stays 18 (14–17 would need guardian authorization under Ley 1581 / Decreto 1377 and youth programming rules; out of scope) | Resolved |
| Q2 | Comparison group for the guided-plan hypothesis, given every Cleared user gets a plan | Agent 24 |
| Q3 | Should the coach know the active pain **area** (useful replies) or only "pain active: yes/no" (status-only rule)? Default in this PRD: status only | Training Coach + Agent 17 |
| Q4 | What concretely counts as an "eating-disorder signal" the coach detects, and is that detection itself special-category data? | Training Coach + Agent 17 |
| Q5 | Do food habit proposals share the "one pending proposal" limit with training proposals? | Training Coach |
| Q6 | Which check-in signals move an Active user to ActiveLimited (app-flow §3 says "Profile or check-in", §5.4 only swaps exercises for pain)? Default in this PRD: only a new health-check Yes (Profile / re-screening) | Training Coach |
| Q7 | Are recurring activity blocks counted toward load only when logged (default here, consistent with §6.1) or assumed when not logged? | Training Coach |

---

## 12. Release-level acceptance (all slices)

- [ ] A new user goes Welcome → code → consent → 6 screens → reveal → Today with a plan; a returning user on a new device lands directly on Today.
- [ ] Under-18 users are blocked; any health-check Yes yields ActiveLimited with no plan until self-reported clearance.
- [ ] Today always shows exactly one primary next action, per the §5.1 rules.
- [ ] Today's session is adjusted to the band offline, with the adjustment and "Why?" visible.
- [ ] A planned session is logged in 3 taps; free logs on planned days never double-count load.
- [ ] An active pain area swaps affected exercises until the user clears it.
- [ ] Food shows anchors for the goal with no calorie or macro numbers; weight tracking is opt-in and auto-disables under guardrails.
- [ ] No coach output changes a plan without a validated diff and a user Accept.
- [ ] Health-check answers and pain areas never appear in analytics or LLM payloads.
- [ ] Everything works in es-CO and en, meets AA, and no payment screens or body photos exist.
- [ ] No open Critical/High findings from Agents 16 and 17.

---

## 13. Next step

Handoff to **Agent 24** for the learning gate (experiment card covering A–E, ranking CA-1…CA-5, ruling on R1), then **Agent 04** for the TRD update. Brand/UI prep (Agents 05, 09) may run in parallel with Agent 04. No build agent starts before the experiment card exists.
