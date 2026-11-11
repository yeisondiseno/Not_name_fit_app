# App Flow — Not_name_fit_app

**User flow v2 (guided training plan)**

| Field             | Value                                                                                                                                                                                                                                                          |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Product**       | Not_name_fit_app — Recovery and body composition coach for LatAm                                                                                                                                                                                               |
| **Date**          | October 29, 2026 (supersedes the July 22, 2026 version)                                                                                                                                                                                                        |
| **Owner (PO)**    | Training Coach ([.claude/agents/training-coach.md](../.claude/agents/training-coach.md))                                                                                                                                                                      |
| **Support**       | UI/UX — Agent 09 ([09-ui-ux.md](../.claude/agents/09-ui-ux.md)) · Tech Architect — Agent 04 ([04-tech-architect.md](../.claude/agents/04-tech-architect.md))                                                                                                 |
| **Based on**      | `PRODUCT.md`, `planing/PRD.md`, `planing/TRD.md`, `planing/back-schema.md`, [training-planning skill](../.claude/skills/training-planning/SKILL.md) and its references                                                                                         |
| **Status**        | Specification only. Not built. Expands the MVP scope (guided plan, nutrition anchors, mandatory onboarding): requires a PRD update (Agent 03) and an experiment card (Agent 24) before any build work. See §13.                                               |

> **Document objective:** define the complete user flow — entry, one-time mandatory onboarding, **Today** (home), **Training** with a guided plan, **Food** with simple anchors, **Sleep**, **Coach** and **Profile** — so the app answers one question every day: _"what should I do today, and why?"_

---

## 1. Principles and what changed

### 1.1 Principles (kept)

1. **Decision over dashboard.** Every surface serves today's decision before raw data.
2. **Seconds, not minutes.** Daily use stays < 30 s for the minimum loop (sleep + check-in + session outcome). The one-time onboarding is the only longer moment, and it pays the user back with a plan.
3. **Offline-first.** Logging, index, plan and band adjustment work without a network. Only the AI coach and its proposals need one.
4. **Honest about uncertainty.** Low-confidence index, ranges for weight trends, assumptions stated in the plan.
5. **Rest is a win.** A rest or recovery day is part of the plan, never a failure.
6. **Safety outranks goals and engagement.** Screening is never skipped ([safety-guardrails.md](../.claude/skills/training-planning/references/safety-guardrails.md)).
7. **es-CO and en with equal weight. Accessibility AA**, touch targets ≥ 48 dp, color never the only signal.

### 1.2 Decisions taken in this session

| Topic                | v1 (July 2026)                                     | v2 (this document)                                                                                                                      |
| -------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **Training**         | Free logging: type + duration + RPE                | **Guided plan.** Deterministic template (offline) + AI coach may **propose** changes the user accepts or rejects                       |
| **Session logging**  | Session-level only                                 | Session-level by default (done / adjusted / skipped + duration + RPE); **optional per-exercise detail** (load, reps, RIR) for progression |
| **Food**             | Adherence + hydration                              | Adherence + **simple anchors by goal** (protein per meal, weekly weight rate) + **optional body weight**. No calories, no macros       |
| **Onboarding**       | 3 skippable steps, local flag                      | **Mandatory, one time only.** Includes safety screening. **Server is the source of truth** for completion                             |
| **Home (Today)**     | Index + 4-item checklist + coach + trend           | **One next action** + index + today's session + accumulated data (plan progress, weight trend, per-pillar summary)                     |
| **Navigation**       | `Today · Sleep · Exercise · Nutrition`             | `Today · Training · Food · Sleep` (4 tabs). Coach is an action in Today; Profile opens from the avatar                                   |

### 1.3 Conflicts with the PRD (to resolve by Agent 03)

| PRD statement                                                    | v2 position                                                                                         |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| §3.1 / §4.1: onboarding ≤ 3 **skippable** steps                  | Mandatory, ~6 question screens. Justified by the safety screening and by the plan it produces       |
| §3.1: age and biological sex deferred to progressive profiling   | Asked in onboarding (age is a safety gate; sex has a "prefer not to say" option)                    |
| §4.2: workout = type + duration + RPE                            | Adds plan sessions and optional per-exercise logs                                                   |
| Out of MVP: calorie/macro counting                               | Still out. Anchors are habits, not numbers to count                                                 |
| No training-plan capability in MVP                               | Guided plan becomes a core capability                                                               |

---

## 2. Navigation map

```mermaid
graph TD
    Open([Open app]) --> HasSession{"Active session?"}
    HasSession -- No --> Welcome[Welcome]
    Welcome --> Identify["Email or phone"]
    Identify --> Code["One-time code"]
    Code --> ServerCheck{"Server: onboarding complete?"}
    ServerCheck -- "Yes (returning user or reinstall)" --> Home
    ServerCheck -- "No (or resume at saved step)" --> Onboarding["Mandatory onboarding (§4)"]
    Onboarding --> PlanReveal["Your plan: summary + first session"]
    PlanReveal --> Home
    HasSession -- Yes --> Home

    subgraph tabs [Bottom tabs]
        Home["Today"]
        Train["Training"]
        Food["Food"]
        Sleep["Sleep"]
    end

    Home --> Coach["Coach (action in Today)"]
    Home --> Profile["Profile (avatar in header)"]
    Profile -- "Change goal, days or equipment" --> Regen["Regenerate plan (confirm)"]
    Regen --> Train
```

- **Bottom tabs (4):** `Today · Training · Food · Sleep` (es: `Hoy · Entreno · Comida · Sueño`). Four items respects Hick's law and the 3–5 bottom-nav rule.
- **Coach:** highlighted action inside Today, plus a contextual entry from a plan proposal or from the session screen ("Ask the coach about this session").
- **Profile:** avatar, top right of Today. Holds everything the onboarding collected, editable.
- **Daily check-in:** a bottom sheet opened from the Today next action (not a tab).

---

## 3. User states

```mermaid
stateDiagram-v2
    [*] --> Unauthenticated
    Unauthenticated --> Verifying: Email or phone
    Verifying --> Onboarding: Code ok, server says not complete
    Verifying --> Active: Code ok, server says complete
    Onboarding --> Onboarding: Interrupted, resumes at saved step
    Onboarding --> Blocked: Under 18
    Onboarding --> Active: Finished, plan generated
    Onboarding --> ActiveLimited: Finished with a screening flag
    ActiveLimited --> Active: User confirms medical clearance in Profile
    Active --> ActiveLimited: New flag reported (Profile or check-in)
    Active --> Unauthenticated: Log out
    ActiveLimited --> Unauthenticated: Log out
```

| State             | What the user can do                                                                                                                                       |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Unauthenticated** | Welcome, identify, verify. A single path: the server decides whether the person is new or returning (no "log in vs register" choice).                    |
| **Onboarding**    | Only the onboarding screens. Progress is saved per step on the server and locally, so an interrupted onboarding resumes where it stopped.                 |
| **Blocked**       | Under 18. Calm message, no data kept beyond what is legally required, account deletion offered.                                                            |
| **ActiveLimited** | Index, logging, coach and Food without deficit-oriented anchors. Training shows **light activity** (walking, mobility) instead of a plan. See §4.3.        |
| **Active**        | Everything.                                                                                                                                                |

**Rule:** onboarding is shown **once per account**, never per device. Completion and the current step live in the user profile on the server and are pulled right after verification, before routing.

---

## 4. Mandatory onboarding (one time)

Owner: Training Coach. Sources: Intake table of the [training-planning skill](../.claude/skills/training-planning/SKILL.md#1-intake), pre-participation screening (`Riebe 2015`; `Warburton 2011`), [programming.md §10](../.claude/skills/training-planning/references/programming.md).

### 4.1 Screens

Grouped to keep it to **1 consent + 6 question screens + 1 reveal**, target ≈ 90 s. Each screen: one header, large controls, a progress bar ("Step 2 of 6"), Back always available. No "Skip".

| # | Screen                 | Questions                                                                                                                                         | Why it matters                                                         | Control                                                   |
| - | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------- |
| 0 | **Consent**            | Health-data consent (legal) · "I confirm I am 18 or older" (self-declared, no verification)                                                       | Required before any health question; age eligibility                   | Required checkbox + accept button + link to policy        |
| 1 | **About you**          | Birth year · Sex (female / male / prefer not to say)                                                                                              | Age gate (≥ 18), older-adult and female-specific notes                 | Year picker · segmented                                   |
| 2 | **Health check**       | The 7 PAR-Q+ style questions (§4.2), each Yes / No                                                                                                | Pre-participation screening (never optional)                           | List of 7 yes/no rows + "None of these apply to me"       |
| 3 | **Body**               | Weight (kg) · Height (cm)                                                                                                                         | Protein anchor per meal, weight-rate ranges                            | Numeric steppers with sensible starting values            |
| 4 | **Your goal**          | Goal: build muscle / recomposition / lose fat / health and energy / perform in my sport · Training experience: < 1 year / 1–3 years / > 3 years | Phase (nutrition §1) and training status (novice / intermediate / advanced) | Vertical segmented controls                               |
| 5 | **Your week**          | Days per week (2–6) · Minutes per session (30 / 45 / 60 / 75+) · Equipment (full gym / home with dumbbells / bodyweight only) · Other activity (none / running / team sport / CrossFit / physical job) · For each recurring activity: weekday(s), ~minutes, usual effort (easy / moderate / hard) | Split, session length, exercise selection, total load, fixed activity blocks (§6.4) | Slider · chips · segmented · multi-select chips · weekday chips per activity |
| 6 | **Your sleep**         | Usual hours of sleep                                                                                                                              | Sleep baseline for the index                                           | Slider 5–10 h                                             |
| 7 | **Your plan** (reveal) | Pick training weekdays (preselected from days/week) · See plan summary · Start                                                                    | Reward for the effort; schedule for the next action                    | Weekday chips + summary card + primary CTA                |

Notes:

- **"None of these apply to me"** answers all 7 health questions as "No" in one tap. Individual rows stay visible so the answer is explicit, not defaulted. There is no pre-selected answer.
- **Goal enum v2:** `build_muscle`, `recomposition`, `fat_loss`, `health`, `performance`. Replaces `performance / health / fat_loss` in the current client and `recover_better` in the backend (migration in §12).
- **Pain is not asked as a free-text field** in onboarding. PAR-Q question 5 (bone, joint or soft-tissue problem) covers it. Day-to-day pain is reported through the check-in (§5.4).
- Copy is in both locales and uses the referral phrasing of [safety-guardrails.md §8](../.claude/skills/training-planning/references/safety-guardrails.md#8-referral-phrasing-es--en).

### 4.2 Health check questions

Adapted from `Riebe 2015` and `Warburton 2011` (official forms: [eparmedx.com](https://eparmedx.com/)):

1. Has a doctor ever said you have a heart condition or high blood pressure?
2. Do you feel chest pain at rest, in daily activities or when exercising?
3. In the past 12 months, have you lost balance from dizziness or lost consciousness?
4. Do you have another chronic condition (diabetes, kidney, lung, etc.) or take medication that affects exercise?
5. Do you have a bone, joint or soft-tissue problem that gets worse with activity?
6. Are you pregnant or have you given birth in the past year?
7. Has a doctor said you should only do medically supervised activity?

### 4.3 Screening outcomes

```mermaid
graph TD
    Age{"Age 18 or older?"} -- No --> Blocked["Blocked: the app is for adults. Suggest a qualified coach with a guardian"]
    Age -- Yes --> Parq{"Any health-check answer is Yes?"}
    Parq -- No --> Cleared["Cleared: full plan"]
    Parq -- Yes --> Limited["ActiveLimited: light activity only + referral message"]
    Limited --> Record["Record which answer triggered it"]
    Record --> Clearance{"Later: user confirms medical clearance in Profile"}
    Clearance -- Yes --> Cleared
```

| Outcome           | Training                                                                                         | Food                                                    | Message (tone)                                                                     |
| ----------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **Cleared**       | Full plan                                                                                        | Anchors for the goal                                    | —                                                                                  |
| **Flag (Q1–Q5, Q7)** | Light activity card (walk or easy cycling 20–40 min, mobility). No plan until clearance       | Anchors for health/maintenance only (no deficit)        | "Before we raise the intensity, check with your doctor about … Until then, walking and gentle movement are a great base." |
| **Flag Q6 (pregnancy / postpartum)** | Light activity card; individual plan only with obstetric clearance            | No deficit, no weight-rate target                       | General reassurance that activity is usually beneficial + referral                 |
| **Under 18**      | None                                                                                             | None                                                    | Calm, respectful; no plan                                                          |

- **Clearance** is self-reported in Profile ("My doctor cleared me for moderate to vigorous training"), stored with a timestamp and the original flag. It unlocks the plan generation step (§4.1 screen 7).
- **Re-screening** (from the skill): Profile prompts the health check again after the user reports illness or surgery, and once when a user over ~45 moves to a higher-intensity plan.

### 4.4 Plan reveal

The last screen shows the **generated plan summary** (Studio output contract reduced to a card):

- Plan name, days per week, weeks in the mesocycle (novice 4 · intermediate 6 · advanced 8), phase.
- Weekly structure (Day → session name → ~minutes).
- One line of *why* ("3 full-body days because each muscle grows best when trained at least twice a week").
- Assumptions stated ("Commercial gym, no injuries reported").
- CTA: **"Start my plan"** → Today.

---

## 5. Today (home)

Owner: UI/UX (Agent 09), rules from the Training Coach. Three-level hierarchy:

| Level           | Content                                                                 | Visual weight                          |
| --------------- | ----------------------------------------------------------------------- | -------------------------------------- |
| **1. Primary**  | **Next action** card: one sentence + one primary button                 | The only primary CTA on screen (Von Restorff) |
| **2. Secondary**| Recovery index (0–100, band, one-sentence reason, confidence) · Today's session card (name, band adjustment, ~minutes) | Cards, medium weight |
| **3. Tertiary** | Accumulated data: plan progress · weight trend · per-pillar summary     | Compact rows, muted text               |

### 5.1 Next action rules

Evaluated top to bottom; the first match wins. Times are local; the day starts at 04:00.

```mermaid
graph TD
    Start["Open Today"] --> SleepQ{"Last night's sleep logged?"}
    SleepQ -- No --> A1["Log how you slept"]
    SleepQ -- Yes --> CheckQ{"Check-in done?"}
    CheckQ -- No --> A2["15-second check-in"]
    CheckQ -- Yes --> SessQ{"Planned session today and not logged?"}
    SessQ -- "Yes, band green or yellow" --> A3["Start today's session (adjusted to band)"]
    SessQ -- "Yes, band red" --> A3r["Today: recovery session or rest"]
    SessQ -- No --> FoodQ{"After 17:00 or session logged, and food not logged?"}
    FoodQ -- Yes --> A4["How did you eat today?"]
    FoodQ -- No --> RestQ{"Rest day in the plan?"}
    RestQ -- Yes --> A5["Rest day: part of the plan"]
    RestQ -- No --> A6["Day closed: well done"]
```

| # | Condition                                         | es copy (draft)                                   | en copy (draft)                              | Opens                       |
| - | ------------------------------------------------- | ------------------------------------------------- | -------------------------------------------- | --------------------------- |
| 1 | No sleep log for last night                       | "Registra cómo dormiste"                          | "Log how you slept"                          | Sleep sheet ("Same as yesterday" visible) |
| 2 | No check-in today                                 | "Check-in de 15 segundos"                         | "15-second check-in"                         | Check-in sheet              |
| 3 | Planned session, green/yellow                     | "Tu sesión de hoy: {name} · {adjustment}"         | "Today's session: {name} · {adjustment}"     | Session screen (§6.2)       |
| 3r| Planned session, red                              | "Hoy toca recuperar: caminata suave o descanso"   | "Today is for recovery: easy walk or rest"   | Recovery session screen     |
| 4 | After 17:00 or session logged, no food log        | "¿Cómo comiste hoy?"                              | "How did you eat today?"                     | Food sheet                  |
| 5 | Rest day in the plan                              | "Día de descanso: también es progreso"            | "Rest day: this is progress too"             | Nothing (no CTA) or Food    |
| 6 | Everything done                                   | "Día cerrado. Mañana seguimos"                    | "Day closed. See you tomorrow"               | No CTA                      |

- Steps 1 and 2 can be done in one flow: after saving sleep, the check-in sheet opens directly ("Next: check-in"), so the morning loop is one continuous action.
- Without sleep and check-in the index has low confidence; the session card still shows the plan and the band adjustment marked as "estimate".
- **ActiveLimited:** step 3 becomes "Light activity today: {suggestion}".

### 5.2 Accumulated data (level 3)

| Block                 | Content                                                                                                  | Empty state                                                     |
| --------------------- | -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| **Plan progress**     | "Week 2 of 6 · 3 of 4 sessions this week" + a row of session dots (done / adjusted / skipped / upcoming, each with an icon, not color only) | Before the first session: "Your first session is {day}"         |
| **Weight trend**      | Weekly average and change vs last week, with the target range for the phase ("Goal: stable ±0.25 %/week") | "Log your weight 3 times a week to see your trend" (only if the user opted in, §7.3) |
| **Per-pillar summary**| Sleep: 7-day average vs baseline · Training: weekly load trend (↑ ↓ →) · Food: adherence days this week | "We'll show this after 3 days of logs"                          |

Each block taps into its tab. No streaks, no "you broke your streak" copy.

### 5.3 Other states

| State               | Behavior                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------ |
| **Offline**         | Everything works except the Coach row (disabled with "Coach needs a connection"). Banner only while sync is pending. |
| **Low confidence**  | Index shown as a range/estimate with "Missing: {data}" and a link to log it.                     |
| **First day**       | Index unavailable until sleep + check-in; next action leads there. Session card shows the first session. |
| **Loading**         | Skeletons with the shape of each card.                                                           |

### 5.4 Check-in (sheet)

Energy, mood, muscle soreness (1–5), unchanged. One addition from the Training Coach: **"Pain that isn't normal soreness?" (No / Yes)**. If Yes → ask the area (shoulder, elbow/wrist, lower back, hip, knee, ankle, other) and show the pain-triage message ([safety-guardrails.md §3](../.claude/skills/training-planning/references/safety-guardrails.md#3-pain-triage-not-diagnosis)). Today's session then swaps exercises loading that area for pain-free alternatives and suggests a professional evaluation. No diagnosis.

**Pain areas persist.** A reported area stays active (sessions keep swapping exercises for it) until the user clears it. While any area is active, the check-in opens with "Is your {area} still bothering you? (Yes / Better now)". "Better now" clears it; it can also be cleared from Profile. An area active for 14+ days repeats the professional-evaluation suggestion once.

---

## 6. Training (Entreno)

Owner: Training Coach. Sources: [programming.md](../.claude/skills/training-planning/references/programming.md), [recovery-autoregulation.md](../.claude/skills/training-planning/references/recovery-autoregulation.md), [output-contract.md §3](../.claude/skills/training-planning/references/output-contract.md#3-machine-readable-plan-draft-v0-not-implemented).

### 6.1 Main view

```mermaid
graph TD
    TrainTab["Training tab"] --> TodayCard["Today's session card (or rest / light activity)"]
    TrainTab --> WeekView["This week: sessions with status"]
    TrainTab --> PlanView["My plan: weeks, sessions, why"]
    TrainTab --> History["History and progress per main lift"]
    TrainTab --> Proposals["Coach proposals (badge when pending)"]
    TrainTab --> FreeLog["Log another activity (run, sport, class)"]
    TodayCard --> Session["Session screen"]
```

- **Free log stays** for activity outside the plan (a one-off match, a run). It counts toward load with type + duration + RPE, as today, and always feeds tomorrow's index.
- **Free log on a planned day:** the planned session stays pending. After saving, a sheet asks "You also had {session} today" → [Move it to {next free day}] [Count this instead] [Keep it for later today]. "Count this instead" marks the planned session `replaced` (neutral, like skipped). The band does not double-count: load comes only from what was actually logged.
- **Recurring activities** from onboarding appear in the week view as fixed blocks (e.g. "Football · Thu"). Logging them is one tap (prefilled type, minutes, effort → RPE).
- **Missed session:** never stacked onto the next day. The week view offers "Move to {next free day}" or "Skip"; skipping is neutral.

### 6.2 Daily band adjustment (applied to today's session)

| Band   | Confidence     | Session shown                                                                                     |
| ------ | -------------- | ------------------------------------------------------------------------------------------------- |
| Green  | medium / high  | As planned; progression allowed (try the planned rep or load increase)                            |
| Green  | low            | As planned, no top-set attempts; invite to log missing data                                       |
| Yellow | any            | Same loads, RIR +1 (no set below 2 RIR), ~1/3 fewer sets (last set of each exercise or last accessory removed), no failure, intervals → easy cardio |
| Red    | medium / high  | Recovery session: walk or easy cycling 20–40 min, mobility, or technique at ≤ 50 % volume and RIR ≥ 4 |
| Red    | low            | Light session or rest; the coach asks about sleep, soreness or pain before anything harder        |

- The band comes from `rulesets/` and is never recomputed by the plan or the coach.
- **Pain reported** in the check-in overrides the band for the affected area (§5.4).
- **Priority sessions** (test day, match) move to the next green day.
- The session screen shows the adjustment explicitly: "Adjusted for yellow: 2 sets removed, RIR 2–3" with a "Why?" link.

### 6.3 Session screen and logging

```mermaid
graph TD
    Open["Session screen: exercises, sets x reps, RIR, rest"] --> Choice{"How did it go?"}
    Choice --> Done["Done as planned"]
    Choice --> Adjusted["Adjusted (did part or changed things)"]
    Choice --> Skipped["Didn't do it"]
    Done --> Basics["Duration (prefilled from plan) + session RPE 1-10"]
    Adjusted --> Basics
    Skipped --> Neutral["Neutral confirmation, plan moves on"]
    Basics --> Detail{"Add exercise detail? (optional)"}
    Detail -- Yes --> PerExercise["Per exercise: load, reps per set, RIR of last set (prefilled from last time)"]
    Detail -- No --> Saved["Saved: load for tomorrow's index"]
    PerExercise --> Saved
```

- **Minimum log:** 3 taps (outcome → RPE → save). Duration is prefilled with the planned minutes.
- **Per-exercise detail** is prefilled with the last values for that exercise, so a repeat session is "confirm" taps. It unlocks double progression suggestions ("Last time 3×12 at 20 kg: try 22.5 kg").
- Without detail, progression is suggested from session RPE and outcome only, and the plan view says so ("Add your loads to get precise progression").
- Session load = RPE × duration (`Foster 2001`), same as the current `workout_logs`.

### 6.4 Plan lifecycle

| Moment                                 | What happens                                                                                                                                 |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Generation**                         | Deterministic template from: days/week → split ([programming.md §10](../.claude/skills/training-planning/references/programming.md)), experience → volume and RIR, equipment → exercise list, minutes → exercises per session, goal → rep zones and cardio, recurring activities → fixed blocks with no hard lower-body session the day before a hard activity and lifting volume starting at the low end. Starts at the low end of the volume range |
| **Weekly review** (every 1–2 weeks)    | Rules: progressing → keep · stalled ≥ 2 weeks with good recovery → coach proposal (+1–2 sets or variant) · ≥ 3 yellow/red days in a week or lifts down → reactive deload proposal |
| **Mesocycle end** (week 4 novice · 6 intermediate · 8 advanced) | Deload week (30–50 % fewer sets, RIR ≥ 3, moderate loads) → short review screen ("What went well, what to change") → next mesocycle generated |
| **Profile change** (goal, days, equipment, minutes) | Confirmation dialog: "This builds a new plan from next week. Your history is kept." |
| **Coach proposal**                     | Card with: what changes, why (user's own data), [Accept] [Not now]. Accept → new plan version from the next session. Not now → dismissed, can be revisited in Proposals |

### 6.5 Coach proposals

- The coach may propose; it never edits the plan directly.
- A proposal is a structured change to the plan (add/remove sets, swap exercise, deload, move a day), validated against the template rules before it is shown (§12.4).
- Max one pending proposal at a time, so the user is never asked to review a queue.
- Proposals need a network; accepting one offline is queued and applied on sync.

---

## 7. Food (Comida)

Owner: Nutrition Coach, paired with Training Coach. Source: [nutrition-planning output-contract §2](../.claude/skills/nutrition-planning/references/output-contract.md#2-client-mode-nutrition-reply) and `rulesets/nutrition/anchors.v1.json` (client-mode anchors; no calorie or macro counting in the app).

### 7.1 Main view

```mermaid
graph TD
    FoodTab["Food tab"] --> Adherence["How did you eat today? (3-point scale)"]
    FoodTab --> Anchors["Your anchors for {phase}"]
    FoodTab --> Weight["Body weight (optional)"]
    FoodTab --> Hydration["Hydration (optional, 1 tap)"]
    FoodTab --> Trend["Adherence this week"]
```

### 7.2 Anchors by goal

| Goal (v2)       | Phase           | Protein anchor                                                                 | Weekly weight-rate target          | Other anchor                                    |
| --------------- | --------------- | ------------------------------------------------------------------------------ | ---------------------------------- | ----------------------------------------------- |
| `build_muscle`  | Lean gain       | A protein source at each of 3–4 meals, about a palm (≈ 20–30 g)                | +0.25 to +0.5 % of body weight     | Protein-containing meal before and after training |
| `recomposition` | Recomposition   | Same                                                                           | Stable, ±0.25 %                    | Judge by waist and strength, not only the scale |
| `fat_loss`      | Fat-loss phase  | Same, every meal                                                               | −0.5 to −1.0 % (lean users toward −0.5 to −0.7 %) | Never framed as "eat less"; plateau → check adherence first |
| `health`        | Maintenance     | Same                                                                           | Stable                             | Regular meals, fruits and vegetables            |
| `performance`   | Maintenance / performance | Same                                                                 | Stable                             | Carbohydrate before long or hard sessions       |

- The **per-meal target in grams** (0.4–0.55 g/kg) is computed from a **reference weight**: current weight, or, when BMI ≥ 30, the weight at BMI 25 for the user's height (`25 × height_m²`) `[Heuristic]`. Weight-rate percentages always use current weight. The reference weight is internal and never shown. The target is shown once as context ("≈ 30 g per meal for you"), and then expressed as food examples available in LatAm: eggs, dairy, legumes, chicken, fish, tuna.
- **Adherence scale** stays 1–3 ("Off my plan / More or less / On my plan") and keeps feeding the index as today.
- **Plateau** (weight trend off target for 2–3 weeks): the coach proposes a habit change (e.g. +2,000 steps/day, one more protein meal), never a kcal number.

### 7.3 Body weight

- **Opt-in** from Food or the reveal screen ("Track my weight?"), never required beyond the onboarding weight.
- Suggest 3+ morning weigh-ins per week. Show the **weekly average**, never a single weigh-in as progress.
- Trend appears after 2 weeks of data, as a range with the target band of the phase.
- **Disabled automatically** (and weight-rate targets hidden) when: the goal is not compatible (pregnancy flag), or the coach detects eating-disorder signals; then Food shows only adherence and gentle anchors, plus referral copy ([safety-guardrails.md §4](../.claude/skills/training-planning/references/safety-guardrails.md#4-populations-needing-oversight)).
- **Language:** neutral about bodies; no "good/bad" foods; a weight increase in `build_muscle` is framed as on track.

---

## 8. Sleep (Sueño)

Unchanged from v1, with two links to the rest of the flow:

- **Log sleep:** hours + quality (1–5), "Same as yesterday" in one tap, editable the same day.
- **Trend:** last 7–14 days vs baseline.
- **Baseline:** set in onboarding, editable here and in Profile.
- **Reminder:** morning prompt time.
- **New:** after saving the morning log from the Today next action, the check-in sheet opens next (§5.1).
- **New:** chronic short sleep (7-day average ≥ 1 h under baseline) adds a line to the session card ("Short on sleep this week: we kept your volume steady") and is a review input for the plan (§6.4).

---

## 9. Coach and Profile

### 9.1 Coach

- Entry: Today (action row) and contextual entries (session screen, proposal card).
- **Grounding adds** the plan (current week, today's session, adjustment), the last session outcome and detail, food anchors and weight trend (if opted in), screening status.
- Client-mode reply contract unchanged ([output-contract.md §2](../.claude/skills/training-planning/references/output-contract.md#2-client-mode-reply-in-app-coach)): ≤ 3 short paragraphs, one recommendation, ≤ 1 question, referrals first.
- Daily message cap unchanged. Offline → unavailable; the index, plan and band adjustment remain.

### 9.2 Profile

| Section                 | Content                                                                                       |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| **About you**           | Birth year, sex, weight, height                                                               |
| **Health check**        | Current status (cleared / limited and why), "My doctor cleared me", "Redo health check"        |
| **Goal and training**   | Goal, experience, days, weekdays, minutes, equipment, other activity → regenerate plan (confirm) |
| **Sleep**               | Baseline hours                                                                                |
| **Food**                | Weight tracking on/off                                                                        |
| **Notifications**       | Morning check-in, session reminder on training days, evening food reminder, band alerts      |
| **Language and theme**  | es / en, light / dark / system                                                                |
| **Privacy and data**    | Policy, export, delete account                                                                |
| **Account**             | Email or phone, log out                                                                       |

---

## 10. Key flows end to end

### 10.1 First use

```mermaid
graph LR
    W[Welcome] --> I["Email or phone"] --> C[Code] --> K[Consent] --> O["6 question screens"] --> R["Plan reveal"] --> T[Today] --> S["Log sleep"] --> CK[Check-in] --> IX["First index + today's session"]
```

Target: first index and first session visible in < 3 minutes from opening the app.

### 10.2 Training day (< 30 s of logging)

```mermaid
graph LR
    N["Morning notification"] --> T[Today] --> S["Sleep: same as yesterday"] --> CK["Check-in 15 s"] --> SC["Session card adjusted to band"] --> G["Train"] --> L["Outcome + RPE (+ optional detail)"] --> F["Evening: how did you eat?"]
```

### 10.3 Rest day

Today → sleep + check-in → "Rest day: this is progress too" → evening food. No session prompt, no guilt copy.

### 10.4 Coach proposal

Weekly review rule fires → coach generates a proposal → validation → badge on Training + card in Today level 3 → Accept (new plan version from the next session) or Not now.

---

## 11. Offline behavior and notifications

| Capability                                     | Offline |
| ---------------------------------------------- | ------- |
| Onboarding steps                               | Yes, saved locally; **plan generation runs on device**; completion syncs on reconnect |
| Logs (sleep, check-in, session, food, weight)  | Yes     |
| Index and band adjustment                      | Yes     |
| Plan view, session screen, weekly review rules | Yes     |
| Coach chat and proposals                       | No (accepting is queued) |

The first verification (code) needs a network; everything after it can finish offline.

**Notifications:** morning check-in (configurable), session reminder on planned days only, evening food reminder (off by default), red-band alert and back-to-green alert, proposal ready. All can be turned off by type.

---

## 12. Architecture notes (Tech Architect, Agent 04)

Proposals for Agents 13/14/12. Nothing here is implemented.

### 12.1 Onboarding state on the server

- Add to `user_profiles`: `onboarding_step SMALLINT`, `onboarding_completed_at TIMESTAMPTZ`.
- `POST /auth/verify` (or the immediate `GET /profile` after it) returns them; the client routes **after** this response, not from a local flag or a "login vs register" choice. Removes the `purpose === "login"` branch in `ConsentScreen`.
- Local SQLite keeps a cache for offline launches; the server value wins on conflict.

### 12.2 Profile and screening data

- `user_profiles` additions: `weight_kg`, `height_cm`, `training_experience` (enum), `session_minutes`, `equipment` (enum), `other_activities` (enum array), `training_weekdays` (smallint array), `weight_tracking_enabled`.
- `goal` enum migration: `recover_better | performance | health | fat_loss` → `build_muscle | recomposition | fat_loss | health | performance` (map `recover_better` → `health`). Check the coach prompt and any ruleset reference to `goal`.
- New table `health_screenings`: answers (7 booleans), `flags`, `answered_at`, `clearance_confirmed_at`. **Special-category health data**: encrypted at rest, minimal retention, excluded from analytics and from LLM grounding except as a status (`cleared` / `limited`). Requires Agent 17 review.

### 12.3 Plan model

- Formalize `training_plan.v0` ([output-contract.md §3](../.claude/skills/training-planning/references/output-contract.md#3-machine-readable-plan-draft-v0-not-implemented)) into: `training_plans` (version, status, mesocycle weeks, inputs snapshot), `plan_sessions` (day index, weekday, exercises JSON), `session_logs` (extends `workout_logs` with `plan_session_id`, `outcome` = done / adjusted / skipped / replaced, `band_applied`), `exercise_logs` (optional: exercise id, set index, load, reps, rir), `body_weight_logs`, `plan_proposals` (diff JSON, reason, status), `recurring_activities` (type, weekdays, minutes, effort), `pain_areas` (area, reported_at, cleared_at; health data, same protection as `health_screenings`).
- `mesocycle_weeks` is derived from training status (4 / 6 / 8) at generation and stored in the plan's inputs snapshot.
- Protein reference weight is computed on read from `weight_kg` and `height_cm`, not stored.
- Same sync skeleton as current logs (`client_id`, last-write-wins, tombstones).

### 12.4 Template and proposal validation

- **Templates live in `rulesets/`** as versioned JSON (`plan-templates.vN.json`: splits, exercise catalog with muscle tags and equipment, volume/RIR tables per training status), with parity fixtures in Python and TypeScript, the same governance as the recovery index.
- **Generation is a pure function** (inputs → plan) implemented in the client (offline) with a Python twin for validation; parity fixtures guarantee identical output.
- **LLM proposals** are returned as a structured diff, never free text applied to the plan. The backend validates the diff against the template constraints (weekly fractional sets per muscle within range, RIR ≥ 0, no exercise excluded by equipment or by a reported pain area, session duration within the user's minutes) and rejects anything outside them. Only validated proposals reach the client.

### 12.5 Reversibility

`lean/lean-canvas.md` is still assumed. The architect recommended an experiment-grade build; the PO chose the **full flow** as specified (October 2026). Consequence: the experiment card (Agent 24) must cover the whole flow and define which slice gets rolled back if the threshold is missed. Build in vertical slices (onboarding → plan → Today → Food → proposals) so each one can be measured and reverted on its own.

---

## 13. Gates before build

| Step | Owner | Output |
| ---- | ----- | ------ |
| 1. PRD update: guided plan, mandatory onboarding, anchors, weight tracking, scope conflicts in §1.3 | Agent 03 (Product Manager) | `planing/PRD.md` v2 |
| 2. Learning gate: pre-registered experiment covering the guided plan (e.g. "users with a plan complete ≥ 4 check-in days/week more often than users without"), with threshold and kill criteria | Agent 24 (Lean Strategist) | `experiment-card.md` |
| 3. Tech spec update from §12 | Agent 04 | `planing/TRD.md` |
| 4. Data layer and API | Agents 13, 14 | Migrations, endpoints, sync |
| 5. Screens | Agent 12 (with 09 for components: next-action card, session screen, proposal card, health-check list) | `front/` |
| 6. Security review (health screening data, LLM proposal validation, onboarding state) | Agents 16 and 17 | No open Critical/High |
| 7. Accessibility review (band + icon + text, session dots, steppers) | Agent 15 | AA |
| 8. Coach content: es/en copy, coach system prompt with plan grounding, eval cases for proposals | Training Coach | Proposals, applied through the gate |

---

## 14. Resolved decisions (Training Coach as PO, October 2026)

| # | Decision | Resolution | Applied in |
| - | -------- | ---------- | ---------- |
| 1 | Onboarding length vs drop-off | Keep all ~6 question screens mandatory. Onboarding completion is a metric in the experiment card; if it falls below the threshold, move "Body" and "Your sleep" to the first week (asked from Today). Safety screens never move | §4.1, §13 |
| 2 | Pain area from the check-in | Persists until the user clears it, with a daily "Still bothering you?" in the check-in | §5.4, §12.3 |
| 3 | Mesocycle length | By training status: novice 4 weeks, intermediate 6, advanced 8 (within the 4–8 week heuristic) | §4.4, §6.4, §12.3 |
| 4 | Protein for higher body weight | Reference weight = weight at BMI 25 for the user's height when BMI ≥ 30; current weight otherwise. Weight-rate targets use current weight | §7.2, §12.3 |
| 5 | Recurring sports | Pre-scheduled as fixed blocks in the plan; the generator keeps hard lower-body work away from the day before, and they count toward load | §4.1, §6.1, §6.4 |
| 6 | Free log on a planned day | Counts toward tomorrow's load. The planned session stays pending and the user picks: move it, count the free log instead (`replaced`), or keep it for later today | §6.1, §12.3 |

**Build scope:** full flow (§12.5).

**Next step:** PRD update (Agent 03), then the learning gate (Agent 24), then the TRD (Agent 04).
