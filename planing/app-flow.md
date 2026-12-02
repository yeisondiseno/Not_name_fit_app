# App Flow — Not_name_fit_app

**User flow v4 (fat-loss, little time) on top of v3 (guided training plan, minimal onboarding, per-block setup)**

| Field             | Value                                                                                                                                                                                                                                                          |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Product**       | Not_name_fit_app — **v4: fat-loss coach for someone with little time** (minimum plan, practical food, adaptive training). v3: recovery and body composition coach for LatAm                                                                                                                                 |
| **Date**          | December 1, 2026 (v4) · November 11, 2026 (v3; supersedes v2 of October 29, 2026 and v1 of July 22, 2026). v4 changes are summarized in §1.6 and marked **[v4]**; v3 changes are summarized in §1.4 and marked **[v3]**                                                                                                       |
| **Owner (PO)**    | Training Coach ([.claude/agents/training-coach.md](../.claude/agents/training-coach.md))                                                                                                                                                                      |
| **Support**       | UI/UX — Agent 09 ([09-ui-ux.md](../.claude/agents/09-ui-ux.md)) · Tech Architect — Agent 04 ([04-tech-architect.md](../.claude/agents/04-tech-architect.md))                                                                                                 |
| **Based on**      | v4: `lean/value/v4-evaluation-2026-12-01.md` (part B), `planing/implementation-plan.md` v4 (steps 160–196, defaults V4-D1…D9). v3: `PRODUCT.md`, `planing/PRD.md`, `planing/TRD.md`, `planing/back-schema.md`, [training-planning skill](../.claude/skills/training-planning/SKILL.md) and its references                                                                                         |
| **Status**        | Specification. The v2 flow is already implemented (slices A–E, per the code audit of Nov 2026); **v3 slices 1–6 are the base**; **v4 is not built** and ships behind its flags (`implementation-plan.md`). **[v4]** Founder override 2026-12-01: build now, validate in production. Agents 15 / 16 / 17 are not overridden. v3 history stays in the status line of the revision log. |

> **Document objective:** define the complete user flow — entry, one-time minimal onboarding with per-block setup, **Today** (home, the daily routine), **Training** with a guided plan, **Food** with simple anchors, **Sleep**, **Coach** and **Profile** — so the app answers one question every day: _"what should I do today, and why?"_ **[v4]** The same flow now answers it with **Plan del día** for someone who wants to lose fat and has little time. New surfaces are **Progreso** (§15) and **"Tu ruta de 7 días"** (§16). The promise shown to the user is **"Tu ruta de 4 semanas"** (V4-D1).

### Revision log

| Date | Revision |
| ---- | -------- |
| 2026-07-22 | v1. Free logging, skippable onboarding, index as the home. Superseded. |
| 2026-10-29 | v2. Guided plan, mandatory onboarding, tabs `Today · Training · Food · Sleep`. Superseded by v3 where §1.4 says so. |
| 2026-11-11 | v3. Consent + 4 data points, per-block mini-onboardings, daily routine, guided session, walk, units. Marked **[v3]**. Still the behavior while a v4 flag is off. |
| 2026-12-01 | **v4.** Fat-loss pivot. Tabs `Hoy · Entreno · Comida · Progreso`; Plan del día; Energía de hoy; Día mínimo; Modo principiante; Progreso (waist, weekly review, Victorias pequeñas); guides; 7-day start route. Marked **[v4]**. Defaults V4-D1…D9 from `implementation-plan.md` stand. Founder override: build now, validate in production. |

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
| §3.1 / §4.1: onboarding ≤ 3 **skippable** steps                  | v2: mandatory, ~6 question screens. **v3: consent + 4 data points; the safety screening moves into the first block the user opens (Training §6.0 or Food §7.0) as one shared record, and gates strength** |
| §3.1: age and biological sex deferred to progressive profiling   | Asked in onboarding (age is a safety gate; sex has a "prefer not to say" option)                    |
| §4.2: workout = type + duration + RPE                            | Adds plan sessions and optional per-exercise logs                                                   |
| Out of MVP: calorie/macro counting                               | Still out. Anchors are habits, not numbers to count                                                 |
| No training-plan capability in MVP                               | Guided plan becomes a core capability                                                               |

### 1.4 Decisions taken for v3 (November 2026)

| Topic | v2 | v3 |
| ----- | -- | -- |
| **Onboarding** | Consent + 6 question screens + plan reveal, all mandatory | Consent + **4 data points**: biological sex, **date of birth**, weight, height. Everything else is asked in a **mini-onboarding inside the block it belongs to** (Training, Food, Sleep), the first time the user opens it |
| **Home (Today)** | One next action + index + session card | **Daily routine**: the list of what today holds (strength if it is a strength day, complementary work if it has any, walk or rest), each item opening its own component |
| **Training setup** | Equipment enum: full gym / home dumbbells / bodyweight | **Training place** (one place per plan, no mixed mode in the test) + **equipment inventory with exact weights** |
| **Strength** | One session screen, optional per-exercise detail | **Step-by-step guided session**, one screen per exercise, logging per set, session types that are not all equal (§6.2, §6.3) |
| **Mesocycle** | Fixed length by experience, review proposals | **Closed with a decision function** over the user's data; the plan is reformulated and the user accepts or rejects (§6.4). Test mesocycle: 4 weeks |
| **Walk** | Not modeled | A form that asks for **minutes or steps** (manual in the MVP; sensors and watches later) |
| **Units** | kg and cm | **Imperial (lb, ft/in) by default for US devices, metric elsewhere, editable** (§1.5) |
| **Experiments** | Experiment card required before build | **No A/B tests at the start.** Hypotheses are written later from observed user flows (§13) |

### 1.5 Units

- **Default by device region, not by GPS.** US region → lb and ft/in; anywhere else → kg and cm. No location permission is requested for this.
- **Always editable**, in the onboarding screen itself and in Profile → Units. Changing the unit never asks for the data again.
- **Store what the user typed, with its unit** (for example "12 lb"). Convert only for display and for comparisons, so the dumbbell set of an American home gym does not turn into rounded kg values.
- Applies to body weight, height, dumbbell and kettlebell weights, barbell, plates and logged loads. The barbell default is 45 lb (US) or 20 kg, editable.
- Walking is measured in minutes or steps, so it has no unit setting.

### 1.6 Decisions taken for v4 (December 2026)

Source: `lean/value/v4-evaluation-2026-12-01.md` part B and `implementation-plan.md` v4. Defaults V4-D1…D9 stand. v3 screens stay in this document; a **[v4]** note replaces one only where this table says so. Safety floors are not in the "replaced" column: no kcal and no macros anywhere, F3 / F4 eating-disorder and low-energy-availability branches, the PAR-Q limited track, regional emergency copy (Colombia **123**), and events-only analytics with no health values.

| Topic | v3 | v4 |
| ----- | -- | -- |
| **Who** | Trains ≥ 3×/week, not a beginner | Wants to lose fat, has little time, trains 0–2×/week or irregularly. **Beginners included** |
| **Promise** | A plan for the test mesocycle (4 weeks in the test, §6.4) | **"Tu ruta de 4 semanas"** (V4-D1). No 12–16-week claim until chained mesocycles ship. Those, and maintenance ("Anti-rebote"), are out of this cycle |
| **Tabs** | `Hoy · Entreno · Comida · Sueño` | **`Hoy · Entreno · Comida · Progreso`** (V4-D4). Sleep is a stack screen |
| **Today** | Daily routine list | **Plan del día**: ≤ 3 items, exactly one primary CTA. During the start route the header is **"Día N de 7"** |
| **Recovery index** | Level 2 card, number 0–100 visible | **"Energía de hoy"** (high / medium / low), level 2 (V4-D3). The words are the labels of the existing green / yellow / red bands. Same ruleset, never recomputed. The 0–100 number sits only behind **"¿Por qué?"**. It still picks the session version (§6.2) |
| **Hard day** | Yellow / red band adjustment; `minimal` session type defined, not generated | **Día mínimo**: **"¿Día complicado? Haz lo mínimo"** → 2 things. The day counts as complete |
| **Experience** | Novice / intermediate / advanced | Adds **"Estoy empezando"** (`beginner`) |
| **Progress** | Level-3 rows on Today; weight on Food | **Progreso** tab: weekly review, waist (cintura), weekly weight average, **Victorias pequeñas** (max 5, count up, no streaks) |
| **Food** | Anchors, optional weight on the tab | **"¿Dónde comes hoy?"** and versioned offline guides (es / en). Weight moves to Progreso. Still no kcal and no macros |
| **First week** | Training, Food and Sleep mini-onboardings, then the plan reveal | **"Tu ruta de 7 días"** replaces the plan reveal (§4.4). Sleep mini-onboarding is removed |
| **ActiveLimited exit** | "My doctor cleared me" in Profile | **Self-declared** (V4-D2). The limited track stays. No **"Mi médico me dio el visto bueno"** |
| **North star** (not a screen) | Check-in + index days | **"Weeks with the minimum met"**: % of the active weekly cohort with ≥ 75 % of planned sessions (done or partial) and ≥ 3 days with food logged, weeks 3–4. Inputs: D7 start-route completion; return after a missed week; measurement kept to week 4. Not computed on the eating-disorder or low-energy-availability branches |
| **Out of this cycle** | — | Chained mesocycles / maintenance ("Anti-rebote"), human coach console, payments, guarantee, shift / travel plans, progress photos, exercise video, A/B tests. "Delivery sin arruinar" stays content-only and has no macros (V4-D9, after release) |

**No doctor pathway** in plans or in new copy, beyond the safety floors already in §4.2, §4.3, §5.4, §6.3 and §7.0 (founder decision 2026-12-01). v4 does not add a clinician handoff, a clearance document, or a new referral.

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
    ServerCheck -- "No (or resume at saved step)" --> Onboarding["Minimal onboarding: sex, birth date, weight, height (§4)"]
    Onboarding --> Home
    HasSession -- Yes --> Home

    subgraph tabs [Bottom tabs]
        Home["Today"]
        Train["Training"]
        Food["Food"]
        Sleep["Sleep"]
    end

    Home --> Coach["Coach (action in Today)"]
    Home --> Profile["Profile (avatar in header)"]
    Profile -- "Change goal, days, place or equipment" --> Regen["Regenerate plan (confirm)"]
    Regen --> Train
    Train -- "First time" --> MiniT["Training mini-onboarding (§6.0)"]
    Food -- "First time" --> MiniF["Food mini-onboarding (§7.0)"]
    Sleep -- "First time" --> MiniS["Sleep mini-onboarding (§8)"]
```

**[v3]** Each block asks only what it needs, the first time the user opens it, and can be edited later from Profile.

- **Bottom tabs (4):** `Today · Training · Food · Sleep` (es: `Hoy · Entreno · Comida · Sueño`). Four items respects Hick's law and the 3–5 bottom-nav rule.
- **Coach:** highlighted action inside Today, plus a contextual entry from a plan proposal or from the session screen ("Ask the coach about this session").
- **Profile:** avatar, top right of Today. Holds everything the onboarding collected, editable.
- **Daily check-in:** a bottom sheet opened from the Today next action (not a tab).

**[v4] replaces the Sleep tab in the diagram above** (V4-D4). The other three tabs keep their names. Four tabs still.

```mermaid
graph TD
    Home["Hoy"]
    Train["Entreno"]
    Food["Comida"]
    Progress["Progreso"]
    Home --> Coach["Coach (action in Hoy)"]
    Home --> Profile["Profile (avatar)"]
    Progress --> SleepStack["Sueño (stack screen)"]
    Profile --> SleepStack
    Progress --> Review["Revisión semanal (§15)"]
    Food --> Guides["Guías (§7.4)"]
    Home --> MinSheet["Día mínimo (sheet, §5.5)"]
    Home --> Quick["Registro de 30 s (sheet, §5.5)"]
```

- **Bottom tabs (4):** `Hoy · Entreno · Comida · Progreso`. Labels come from i18n in es and en (the built `MainTabs` hard-codes English; that is not the v4 flow).
- **Sueño** is no longer a tab. It is a stack screen opened from **Progreso** and from **Profile**. Logging from Hoy uses **"Registro de 30 s"** (§5.5), including **"Igual que ayer"**. The Sleep log itself is unchanged (§8).
- **Notification deep links that pointed at the Sleep tab are redirected** to that stack screen. They do not open Progreso in the Sleep tab's place, and they do not land on a missing tab.
- **Coach** and **Profile** stay where v3 put them. Profile also edits beginner mode, weigh-in days and the review day (§9.2).
- **Daily check-in** is the **"Registro de 30 s"** sheet, not a tab.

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
    Onboarding --> Active: Finished (4 data points)
    Active --> ActiveLimited: Shared health check (asked in Training or Food, whichever opens first) has a Yes
    ActiveLimited --> Active: Self-declared exit (v4, §4.3)
    Active --> ActiveLimited: New flag reported (Profile or check-in)
    Active --> Unauthenticated: Log out
    ActiveLimited --> Unauthenticated: Log out
```

| State             | What the user can do                                                                                                                                       |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Unauthenticated** | Welcome, identify, verify. A single path: the server decides whether the person is new or returning (no "log in vs register" choice).                    |
| **Onboarding**    | Only the consent and the 4 data points. Progress is saved per step on the server and locally, so an interrupted onboarding resumes where it stopped.      |
| **Blocked**       | Under 18 (computed from the date of birth). Calm message, no data kept beyond what is legally required, account deletion offered.                          |
| **ActiveLimited** | Index, logging, coach and Food without deficit-oriented anchors. Training shows **light activity** (walking, mobility) instead of a plan. See §4.3. **[v4]** The limited track stays. Leaving it is a self-declaration in Profile (V4-D2), not "Mi médico me dio el visto bueno".        |
| **Active**        | Everything. **[v3]** Strength stays locked until the Training mini-onboarding is done and the shared health check exists (answered in Training or already answered in Food, §6.0). **[v4]** For a new account the health check is asked in §4.6, still with no skip, and the first week is the start route (§16) instead of the plan reveal.                                              |

**Rule:** onboarding is shown **once per account**, never per device. Completion and the current step live in the user profile on the server and are pulled right after verification, before routing.

---

## 4. Onboarding (one time, minimal) and per-block setup

Owner: Training Coach. Sources: Intake table of the [training-planning skill](../.claude/skills/training-planning/SKILL.md#1-intake), pre-participation screening (`Riebe 2015`; `Warburton 2011`), [programming.md §10](../.claude/skills/training-planning/references/programming.md).

### 4.1 Screens

**[v3]** One consent screen and **one data screen** (or two short ones) with the 4 data points. Target ≈ 30 s. Each screen: one header, large controls, Back always available, no "Skip".

| # | Screen                 | Questions                                                                                                  | Why it matters                                         | Control                                                      |
| - | ---------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------ |
| 0 | **Consent**            | Health-data consent (legal) · "I confirm I am 18 or older" (self-declared, no verification)                | Required before any health data; age eligibility       | Required checkbox + accept button + link to policy           |
| 1 | **About you**          | Biological sex (female / male) · **Date of birth** · Weight · Height · Units (preselected by device region, §1.5) | Age gate (≥ 18, computed once from the full date typed in the UI; the server keeps only the birth year and `age_confirmed_at`), protein anchor, weight-rate ranges, older-adult and sex-specific notes | Sex segmented · date picker · numeric steppers in lb or kg, ft/in or cm · unit toggle |

Notes:

- **Biological sex** is asked because it changes the safety and nutrition rules. "Prefer not to say" is not offered in v3; if it is needed for inclusion, resolve it with the Training Coach before build.
- **Date of birth under 18** → Blocked (§3), same as before. Age is derived, never asked separately. **[v3, PO decision 2026-11-11]** The full date is **asked in the UI but not stored**: it is used once to confirm 18+, and the server keeps only `birth_year` and `age_confirmed_at` (§12.2b).
- **Nothing else is asked here.** Health check, goal, experience, days, equipment and sleep baseline moved into the blocks (§4.5).
- Copy is in both locales and uses the referral phrasing of [safety-guardrails.md §8](../.claude/skills/training-planning/references/safety-guardrails.md#8-referral-phrasing-es--en).

### 4.2 Health check questions

Adapted from `Riebe 2015` and `Warburton 2011` (official forms: [eparmedx.com](https://eparmedx.com/)).

**[v3] One shared record.** The health check is a single record per user (`health_screenings`). **The first block the user opens asks it** (Training §6.0 or Food §7.0), with this exact wording and screen; the other block only reads it and never asks Q1–Q7 again. Q4 and Q6 are answered once here; Food's follow-ups (which condition, breastfeeding) are different questions, owned by §7.0.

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

- **Clearance** is self-reported in Profile ("My doctor cleared me for moderate to vigorous training"), stored with a timestamp and the original flag. It unlocks the plan generation step (end of the Training mini-onboarding, §6.0).
- **[v4] replaces that Profile control** (V4-D2). The user leaves ActiveLimited by a **self-declaration**. The button is not **"Mi médico me dio el visto bueno"**, and the screen does not ask for a document, a clinician's name, or a new referral. The limited track stays (light activity only, no deficit anchors). Emergency copy is unchanged (§6.3: Colombia **123**, and the regional key elsewhere). The exact self-declaration label is coach copy at Step 187; this flow does not invent it. Re-entering ActiveLimited when a new flag is reported (§3) is unchanged.
- **Re-screening** (from the skill): Profile prompts the health check again after the user reports illness or surgery, and once when a user over ~45 moves to a higher-intensity plan.

### 4.4 Plan reveal (moved)

**[v3]** The plan reveal is no longer the end of onboarding. It is the last step of the **Training mini-onboarding** (§6.0): the plan is generated only after the health check, goal, days, place and equipment are known. The card content is unchanged:

**[v4] replaces this reveal for a new account.** The last step of §4.6 is **"Tu ruta de 7 días"** (§16), not "Start my plan". The 4-week test mesocycle in §6.4 still exists inside the plan. The sentence the user sees is **"Tu ruta de 4 semanas"** (V4-D1). Do not show a 12–16-week claim. Chained mesocycles are out of this cycle (§1.6).

- Plan name, days per week, weeks in the mesocycle (test: 4, see §6.4), phase.
- Weekly structure (Day → session name → ~minutes).
- One line of *why* ("3 full-body days because each muscle grows best when trained at least twice a week").
- Assumptions stated ("Home training with dumbbells (10, 15 and 20 lb), no injuries reported").
- CTA: **"Start my plan"** → Today.

### 4.5 Where each removed onboarding question went

| Question (v2 onboarding)          | v3 location                                   |
| --------------------------------- | --------------------------------------------- |
| Health check (7 PAR-Q questions)  | **Shared record**: asked by whichever block opens first (Training §6.0 or Food §7.0), read by the other. Always before any plan or anchor |
| Goal                              | **Shared field**: asked by whichever block opens first (Training §6.0 or Food §7.0), read by the other |
| Training experience               | Training mini-onboarding (§6.0)               |
| Days per week, minutes per session | Training mini-onboarding (§6.0)              |
| Equipment                         | Training mini-onboarding: place + inventory (§6.0) |
| Other activity (sports, running)  | Training mini-onboarding (§6.0)               |
| Usual sleep hours                 | Sleep mini-onboarding (§8)                    |
| Food restrictions, meals per day  | Food mini-onboarding (§7.0)                   |

**[v4] replaces the "first block that opens" timing for a new account.** Goal, days, minutes, place and the shared health check are asked in §4.6, after the 4 data screens. They are still one shared record each: Training and Food read them and do not ask again. The Sleep row is removed (V4-D4).

| Question | v4 location |
| -------- | ----------- |
| Goal | §4.6, immediately after the 4 data screens. **"Bajar de peso"** is the first option. Nothing is preselected |
| Days and minutes | §4.6, **"¿Cuánto tiempo tienes?"** |
| Place | §4.6. Home defaults to body + a chair, with no inventory |
| Health check (Q1–Q7) | §4.6, no skip, same wording as §4.2 |
| Experience, including **"Estoy empezando"** | Training setup, spread across route days 1–2 (§6.9, §16) |
| Equipment | Not asked on the home default. **"Tengo pesas"** then asks approximate light / medium / heavy (§6.9) |
| Usual sleep | Removed. Baseline comes from the first logs (§8) |
| Food F3, F4 and F1 | §4.6, **before any weight target** |
| Food F5 (weight opt-in) | **"Registro de 30 s"** (§5.5). Not preselected |
| Plan reveal | Replaced by **"Tu ruta de 7 días"** (§16) |

### 4.6 Start sequence **[v4]**

**[v4] replaces** the v3 pattern "4 data screens, then Today, then whichever block the user opens first" for a new account. Consent and the 4 data screens (§4.1) stay, including the starting weight and height. Nothing below is skippable. Back is always available. One decision per screen.

```mermaid
graph TD
    Data["§4.1 done: consent + 4 data points"] --> Goal["Goal: Bajar de peso first, no preselection"]
    Goal --> Time["¿Cuánto tiempo tienes? 15 / 20–30 / 45 min · 2 / 3 / 4 days"]
    Time --> Place["¿Dónde? Casa: cuerpo + silla · Gym"]
    Place --> HC["Shared health check §4.2, no skip"]
    HC --> Food["Food F3 / F4 safety + F1 restrictions"]
    Food --> Route["Tu ruta de 7 días (§16)"]
```

| Step | Screen | What the user does | Rule |
| ---- | ------ | ------------------ | ---- |
| 1 | **Goal** | **"¿Qué quieres lograr?"** Options keep the v3 set. **"Bajar de peso"** (`fat_loss`) is listed first. No option is preselected | Shared `goal`. Food and Training read it |
| 2 | **Time** | **"¿Cuánto tiempo tienes?"** Session length **15 / 20–30 / 45 min**, and days **2 / 3 / 4** | Days are still strength days (§5.1, §6.0). **15 min** is the shortest session length. Día mínimo is a separate sheet (§5.5): a 15–20 min session or a 10-min walk. Beginner volume is in §6.9 |
| 3 | **Place** | **"¿Dónde?"** **Casa** or **Gym** | **Casa** stores "mi cuerpo + una silla" and asks no inventory. **Gym** keeps the full-gym package (§6.0). One place per plan (§6.6) |
| 4 | **Health check** | The §4.2 questions, same wording | No "Saltar". Any Yes → ActiveLimited (§4.3). The record is the same `health_screenings` row |
| 5 | **Food safety** | F3 and F4 (§7.0), then F1 restrictions | **Before any weight target**, any waist prompt, or the anchor reveal. F2 and F6 are not gates for the route; they stay in Food and still cannot show a target before this step |
| 6 | **Route** | **"Tu ruta de 7 días"** | Replaces §4.4. Day 1 is the next screen (§16) |

The onboarding weight stays the first data point. It is not a trend and it is not a target. A weight **target** (the weekly rate) is still hidden until F3 and F4 have a branch (§7.0). Waist is first asked on route day 1, not here.

---

## 5. Today (home)

Owner: UI/UX (Agent 09), rules from the Training Coach. **[v3]** Today is the **daily routine**: the list of what today holds. Three-level hierarchy:

| Level           | Content                                                                 | Visual weight                          |
| --------------- | ----------------------------------------------------------------------- | -------------------------------------- |
| **1. Primary**  | **Today's routine**: one row per item (strength, complementary work, walk or rest), each with its status; the primary CTA is the first pending item | The only primary CTA on screen (Von Restorff) |
| **2. Secondary**| Recovery index (0–100, band, one-sentence reason, confidence) · Sleep and Food rows (log shortcuts) | Cards, medium weight |
| **3. Tertiary** | Accumulated data: plan progress · weight trend · per-pillar summary     | Compact rows, muted text               |

### 5.1 Daily routine

Items are decided by the plan's **day kind** (stored per weekday, see "Week structure and day kinds" below) and by the day's band. The day starts at 04:00 local time. Every item opens its own component.

```mermaid
graph TD
    Home["Open Today"] --> Setup{"Training mini-onboarding done?"}
    Setup -- No --> S0["Set up your training (opens §6.0)"]
    Setup -- Yes --> Kind{"Day kind in the plan"}
    Kind -- "strength" --> F["Strength: guided session (§6.3); session type by band (§6.2), red = red session"]
    F --> Opt{"Band green or yellow, and walk days this week below the goal?"}
    Opt -- Yes --> SW["Optional row: short walk (not required)"]
    Kind -- "complementary" --> B1{"Band red?"}
    Kind -- "walk" --> B1
    B1 -- No --> CW["Complementary checklist (complementary days only) + full walk"]
    B1 -- Yes --> RB["Rest by band: Rest item, the planned rest day is not consumed"]
    Kind -- "rest" --> R["Rest: one-tap confirmation, nothing prescribed"]
    F --> Done["Item marked done, adjusted or skipped"]
    SW --> Done
    CW --> Done
    RB --> Done
    R --> Done
```

| Item | Appears when | Component | What is logged |
| ---- | ------------ | --------- | -------------- |
| **Strength** | Day kind `strength` and the Training mini-onboarding is done. On a red band it is the **red session** (§6.2), not a Rest item | Guided session, one screen per exercise (§6.3) | Per set: load, reps, state; RIR on the last effective set; session RPE |
| **Complementary** | Day kind `complementary` (2 per week with 2 or 3 strength days, 1 with 4), band green or yellow | Checklist of 10–15 min core and mobility exercises | Done or skipped per exercise. Does not count as a strength session |
| **Walk (full)** | Day kinds `complementary` and `walk`, band green or yellow. Prescribed, shown pending | **Form: minutes OR steps of this walk** (one field to choose, the other shown as an estimate, 1 min ≈ 100 steps; see "Walk form and levels" below). No kcal anywhere | Minutes or steps of this walk, entered by hand in the MVP |
| **Walk (short, optional)** | Day kind `strength`, band green or yellow, and only while the week's walk-day count is below the goal (the row disappears once the goal is reached). Never required, never the primary CTA | Same form, pre-filled with the short target | Same as above |
| **Rest** | Day kind `rest`, or band red on a `complementary` or `walk` day (rest by band) | One-tap confirmation | Rest done. Never framed as failure |

- **Check-in and sleep** still feed the recovery band. The check-in opens as an optional first step of the Strength item; without it the band has low confidence and the session says so. Whether the check-in stays inside Strength for the user test is an open decision (§14).
- **Sleep and Food** are blocks with their own mini-onboarding (§7.0, §8). They appear as secondary rows, not as routine items, in the user-test template.
- **ActiveLimited:** Strength is replaced by "Light activity today: {suggestion}" (walk or mobility only, no complementary core with load). ActiveLimited users have no day kinds, no walk levels and no weekly walk goal.
- **Order of items** on a day: Strength, Complementary, Walk, Rest. The primary CTA is the first pending **prescribed** item.
- **Day closed:** when every prescribed item is done, adjusted, skipped or rested, the header says "Day closed. See you tomorrow", with no CTA. The optional short walk never keeps a day open.
- **Legacy next-action rules (v2)** remain in the code (`src/today/nextAction.ts`) until the routine list replaces them.

#### Week structure and day kinds **[v3]**

Resolves the "rest day" vs "non-strength day" vs "4 days" ambiguities (PRD Q-V3-15).

**Vocabulary (use these words only, in docs, code and copy keys).**

| Term | Meaning | `day_kind` |
| ---- | ------- | ---------- |
| **Strength day** | The plan has a strength session | `strength` |
| **Complementary day** | No strength; 10–15 min core and mobility checklist **plus** a full walk | `complementary` |
| **Walk day** | No strength; a full walk only | `walk` |
| **Rest day** | Nothing prescribed. **Exactly 1 per week**, in every plan | `rest` |
| **Non-strength day** | An umbrella term for the three kinds that are not strength (`complementary`, `walk`, `rest`). It is **not** a synonym of rest day, and the UI never calls a walk or complementary day "rest" (suggested es/en label for the first two: "Easy day" / "Día suave") | n/a |

**"Days per week" asked in the mini-onboarding (§6.0) and capped at 4 in the test means STRENGTH days: 2, 3 or 4.** The total of active days is never asked. The plan adds complementary days, walks and one rest day on top, so the cap is 4 strength days, 5 active days at most (4 strength + 1 complementary), never 4 training days in total.

**Fixed 7-day formula** (S = strength days chosen by the user):

| S | Complementary | Walk | Rest | Total |
| - | ------------- | ---- | ---- | ----- |
| 2 | 2 | 2 | 1 | 7 |
| 3 | 2 | 1 | 1 | 7 |
| 4 | 1 | 1 | 1 | 7 |

Placement constraints (the generator and TRD fill in the algorithm; there is no swap UI in the test): the user picks only the strength weekdays; the rest day is a non-strength day, preferably the day after two consecutive strength days or the last non-strength day before the week's first strength day; complementary days are not consecutive with each other when avoidable; a recurring hard activity (§6.4) occupies a non-strength day and replaces that day's complementary or walk item (no compensation elsewhere). A missed strength session is moved only to a **walk or complementary day**, never to the rest day (§6.1 "next free day").

**Walk goal rule.** The weekly walk goal is **5 walk days per week, at every level**. A day counts as a **walk day** when the user logs a deliberate walk of **≥ 10 min** (or the steps equivalent, ≈ 1,000 steps of the walk) `[Heuristic]`, **on any day, including the rest day** (not prescribed there, but never penalized). The 5 days are reached like this:

- **Full walk** (the level's target) on every `complementary` and `walk` day: prescribed.
- **Short walk** (about half the level's target) on **strength days**: optional, offered on every strength day while the week's count is below 5, hidden once it reaches 5, never shown on a red band.
- Result: full-walk days are 4 / 3 / 2 for 2 / 3 / 4 strength days, so 1 / 2 / 3 short walks are needed, chosen by the user among the 2 / 3 / 4 strength days that offer one.

| S | Full-walk days (C + W) | Short walks needed to reach 5 | Strength days offering one | Planned minutes at level 2 (full 30, short 15) |
| - | ---------------------- | ----------------------------- | -------------------------- | ---------------------------------------------- |
| 2 | 4 | 1 | 2 | 4×30 + 1×15 = **135** |
| 3 | 3 | 2 | 3 | 3×30 + 2×15 = **120** |
| 4 | 2 | 3 | 4 | 2×30 + 3×15 = **105** |

The planned weekly minutes never exceed the nominal level target (level 2: 5 × 30 = 150), so the energy assumptions behind level 2 hold. **Short-walk target by level:** level 1 = 10 min (15 min once its ramp reaches 30); level 2 = 15 min; level 3 = 20 min. Full-walk target by level is in the Levels table below.

**Below the goal, with no guilt.**

- The weekly row (Today level 3, Training week view) shows a **count up**, never a countdown: "3 walk days this week" with a muted "Goal: up to 5 · every walk counts". No "2 left", no "behind", no red or amber, no streak, no "you broke…".
- **[v4]** The same rule is the copy contract. The string pattern **"{{count}} de {{goal}}"** reads as a countdown ("3 de 5") and is **not** used, in es or en. The row counts up: **"3 días de caminata esta semana"** / "3 walk days this week", with the goal in the muted line. This corrects the built `routine.weeklyWalkCount` key, which contradicts this section.
- No pass or fail state exists. At week's end there are two copy variants only: reached ("A full walk week") and not reached ("{n} walk days this week. Every walk counts."). Nothing is made up the next day, no walk is moved, and next week's target does not rise.
- A skipped walk, or a day turned into rest by the band, is neutral and is not re-scheduled.
- If the user logs < 2 walk days in 3 consecutive weeks, the next review window may offer **level 1** as an optional neutral card ("A lighter walking goal?"), accept or not now. Accepting changes steps, so the handoff to `nutrition-coach` fires (§6.4).
- `ed_signals`: no goal, no dots, no weekly count, no end-of-week copy (the C2 table below); day kinds still exist, the Walk item reads "Move if you feel like it".
- `low_ea_signals`: **no short walks on strength days** (nutrition branch table: "no extra cardio"); the goal equals the number of full-walk days (4 / 3 / 2 for S = 2 / 3 / 4), shown as "Goal: up to {n}". This is a conservative addition, not a change of the C2 table.

**How the band affects each day kind.**

| Day kind | Band green or yellow | Band red |
| -------- | -------------------- | -------- |
| `strength` | Strength item (session type by band, §6.2) + optional short walk | **Red session** (§6.2), no walk row. Never turned into a Rest item |
| `complementary` | Complementary + full walk | **Rest by band**: Rest item, no complementary, no walk |
| `walk` | Full walk | **Rest by band**: Rest item |
| `rest` | Rest item | Rest item (nothing changes) |

Rest by band does **not** use up the planned rest day and is not moved or recovered later. Yellow keeps every walk at its normal target, and the copy asks for an easy pace.

**Example weeks** (Monday start; S = strength, C = complementary checklist, W = full walk, w = optional short walk, R = rest). Level 2: full walk 30 min, short walk 15 min.

*2 strength days (Mon, Thu), e.g. full body A/B:*

| Day | Mon | Tue | Wed | Thu | Fri | Sat | Sun |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Kind | `strength` | `complementary` | `walk` | `strength` | `complementary` | `walk` | `rest` |
| Today shows | Strength + w | C + W | W | Strength + w | C + W | W | Rest |
| Full walks so far | optional | 1 | 2 | optional | 3 | 4 | counts if logged |

*3 strength days (Mon, Wed, Fri), e.g. full body A/B/C:*

| Day | Mon | Tue | Wed | Thu | Fri | Sat | Sun |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Kind | `strength` | `complementary` | `strength` | `complementary` | `strength` | `walk` | `rest` |
| Today shows | Strength + w | C + W | Strength + w | C + W | Strength + w | W | Rest |
| Full walks so far | optional | 1 | optional | 2 | optional | 3 | counts if logged |

*4 strength days (Mon, Tue, Thu, Fri), upper/lower:*

| Day | Mon | Tue | Wed | Thu | Fri | Sat | Sun |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Kind | `strength` | `strength` | `complementary` | `strength` | `strength` | `walk` | `rest` |
| Today shows | Upper + w | Lower + w | C + W | Upper + w | Lower + w | W | Rest |
| Full walks so far | optional | optional | 1 | optional | optional | 2 | counts if logged |

In each plan the user reaches 5 walk days by adding 1 (2 strength days), 2 (3) or 3 (4) short walks on strength days, and every one of those is optional.

#### Walk form and levels **[v3]**

**Steps of this walk vs steps of the day.** The Walk form logs a **deliberate walk** only.

- Label: "Steps of this walk" (not "steps today"). The equivalence **1 min ≈ 100 steps** applies only to a deliberate, brisk walk and only converts between the two fields of this form. `[Heuristic]`, not in the evidence library.
- It is **never** used to estimate or complete the **steps of the day** (all-day count, including incidental movement). Steps of the day, if ever shown, come from a sensor or a manual entry in a separate field, later; the 7,000+ steps/day health floor (`Ding 2025`, `Paluch 2022`) is not computed from walks.
- **No kcal, no "burned", no "earned"** in the form, the confirmation or the weekly summary, in either locale.
**Levels** (the full-walk target on complementary and walk days, and the short-walk target on strength days; same for minutes and steps-of-this-walk). **[v3]** "× 5 days/week" is the **walk-day goal** defined in "Week structure and day kinds" above (full walks on non-strength days plus optional short walks on strength days), not 5 full walks:

| Level | Full walk (complementary and walk days) | Short walk (strength days, optional) | Who gets it |
| ----- | --------------------------------------- | ------------------------------------ | ----------- |
| 1 | 20 min, +5 min per week until 30 min; goal 5 walk days/week | 10 min (15 once the ramp reaches 30) | The user's choice (a ramp for people starting from little walking) |
| 2 | **30 min; goal 5 walk days/week. Default for every goal, including `fat_loss`** | 15 min | Everyone, unless they or a review window change it |
| 3 | 40–45 min; goal 5 walk days/week | 20 min | See **C1** and **C2** below |

ActiveLimited users do not get levels: they see the light-activity card (§4.3). Walk is optional on strength days and never stacks onto a red day.

**C1 — Level 3 is not the default in `fat_loss`** **(pending PO decision; until the founder decides, level 2 is the default)**

- Level 3 appears only as (a) an explicit choice by the user, or (b) **the one change** of a review window (a plateau proposal, §6.4): no kcal change alongside it, and the handoff to `nutrition-coach` fires because steps change.
- Why (nutrition-coach, conflict C1): if it starts on day 1 the steps lever for plateaus is already spent, and with a 20 % deficit and 3–4 strength days, energy availability sits at its floor (~28–30 kcal/kg FFM) `[Heuristic]`.
- User choice: a short confirmation ("40–45 min, 5 days. You can go back to 30 any time."), neutral wording, no weight or fat-loss claim.

**C2 — Level 3 is blocked** **(pending PO decision; the conservative option applies until then)**

Level 3 is **not offered** (hidden, not shown as locked, so no copy hints at why) when any of these is true, read from the Food setup (§7.0, "What Food hands to Training"):

| Condition | Effect on walking |
| --------- | ----------------- |
| `food_setup_completed` is false | Level 3 stays out of the choices; the Walk settings show "Finish setting up Food (about 90 s) to see more options". The default is level 2 |
| `ed_signals` | **Also no steps or minutes targets and no weekly walk totals**, no compensation framing ("make up", "burn", "earn"). The Walk item reads "Move if you feel like it"; the form stays available as a plain log without a target |
| `low_ea_signals` | Level 3 blocked; levels 1–2 remain; lower session load per the Food branch table; **no short walks on strength days** and the goal equals the full-walk days (see "Week structure and day kinds") |
| `obstetric_or_lactation` | Level 3 blocked; light activity per §4.3 |
| `clinical_exclusion` (diabetes, kidney disease, GLP-1, bariatric surgery, cancer treatment, digestive or liver condition, prescribed diet) | Level 3 blocked; no steps change tied to food |

The most conservative rule wins when several apply. Re-screening (Profile → Food → "Redo these questions") reruns this table immediately.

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

### 5.5 Plan del día **[v4]**

**[v4] replaces the level table at the start of §5** when `v4_day_plan` is on. The day kinds, walk rules and band table in §5.1 still decide *what* the day contains. Today shows at most three of those things.

| Level | Content | Visual weight |
| ----- | ------- | ------------- |
| **1. Primary** | **Plan del día.** At most **3 items**. Exactly **one** primary CTA (the first pending prescribed item). During **"Tu ruta de 7 días"** the header reads **"Día N de 7"** (§16) | The only primary button (Von Restorff) |
| **2. Secondary** | **"Energía de hoy"** (high / medium / low). Icon + word + color, never color alone. **"Registro de 30 s"** entry. **"¿Día complicado? Haz lo mínimo"** always visible | Cards, medium weight. The 0–100 number is not on this card |
| **3. Tertiary** | Accumulated data (§5.2). Weight and waist leave Today for **Progreso** (§15) when `v4_progress` is on | Compact, muted |

`NextActionCard` and `TodaySessionCard` are retired once this list ships. The v2 `nextAction` rules stay only until then (§5.1).

**Energía de hoy** (V4-D3). Compact card. The three words are the existing bands: es-CO **"Alta" / "Media" / "Baja"** (en: high / medium / low) = green / yellow / red. Same `rulesets/` result, never recomputed by the plan or the coach. It picks the session version (§6.2). A **"¿Por qué?"** sheet holds the 0–100 number, the one-sentence reason and the confidence line. A quick check-in (§ below) lowers confidence; it does not create a second scale. Screen readers hear the word when the level changes.

**Registro de 30 s** **[v4] replaces the daily check-in sheet** (§5.4 stays the detail path). One sheet:

| Row | Control | Notes |
| --- | ------- | ----- |
| Sleep | **"Igual que ayer"** in one tap | Same sleep log as §8. Not a new baseline screen |
| Energy | One tap | Quick input to the recovery ruleset, **lower confidence** than the full §5.4 scales |
| Pain | Yes / No | **Yes** continues into the §5.4 area and triage. Stop symptoms still use the regional emergency number |
| Weight | Only if today is a weigh-in day and tracking is not locked | Opt-in stays F5, asked here, **not preselected**. Locked branches show no field (§7.0, §15) |

**Día mínimo** (flow C). The entry **"¿Día complicado? Haz lo mínimo"** is always on Today, not behind a menu.

```mermaid
graph TD
    Entry["¿Día complicado? Haz lo mínimo"] --> Why{"Reason"}
    Why -- "Poco tiempo" --> Move["Move: minimal session 15–20 min, or a 10-min walk"]
    Why -- "Sin energía" --> Easy["Rest, or an easy walk"]
    Why -- "Las dos" --> Easy
    Move --> Protein["Protein at the next meal"]
    Easy --> Protein
    Protein --> Done["Con esto, hoy cuenta"]
    Done --> Back["Volver al plan completo (always on screen)"]
```

- The sheet offers **[Poco tiempo] [Sin energía] [Las dos]**. **"Las dos"** uses the low-energy version (rest or an easy walk).
- The day shrinks to **2 things**: move, and protein at the next meal. Low energy replaces the `minimal` session with rest or an easy walk. The `minimal` session is 3 exercises × 2 sets, **15–20 min** (this **replaces** the 20–25 min figure in §6.2 for v4).
- Closing copy: **"Con esto, hoy cuenta"**. The day is **complete**. It is never partial and never failed.
- **"Volver al plan completo"** stays on the sheet. It is not a toast and it does not disappear on a timer. Choosing it is reversible (`day_mode` returns to the full plan).
- If the user takes a minimum day **≥ 2 times a week for 2 weeks**, the next review proposes fewer days or fewer minutes (§6.2). Missed full sessions are not stacked onto the next day (§6.1).

---

## 6. Training (Entreno)

Owner: Training Coach. Sources: [programming.md](../.claude/skills/training-planning/references/programming.md), [recovery-autoregulation.md](../.claude/skills/training-planning/references/recovery-autoregulation.md), [output-contract.md §3](../.claude/skills/training-planning/references/output-contract.md#3-machine-readable-plan-draft-v0-not-implemented).

### 6.0 Training mini-onboarding **[v3]**

Shown the first time the user opens Training or taps a Strength, Complementary or Walk item. Strength stays locked until it ends.

**[v4] replaces this wizard for a new account.** Goal, days, minutes, place and the health check are asked in §4.6. Experience (**"Estoy empezando"**) and the optional approximate equipment question are spread across route days 1–2 (§6.9, §16). The diagram below remains the path while `v4_start_route` is off, and the path for someone who still owes a setup. Home no longer starts with the exact-weight inventory: the default is **"mi cuerpo + una silla"**. Exact weights (§6.0.1) are not the default. They are asked only after **"Tengo pesas"**, and then as approximate classes (light / medium / heavy), not a plate list.

**[v3] The "days" question counts strength days only.** Copy: "How many days a week can you do strength training?" with options **2 · 3 · 4** (max 4 in the test; es: "¿Cuántos días a la semana puedes hacer entrenamiento de fuerza?"). Helper line: "We add short core and mobility days, walks and one full rest day on top." Once an option is picked, a one-line preview shows the whole week, for example "3 strength · 2 core and mobility + walk · 1 walk · 1 rest" (formula table in §5.1, "Week structure and day kinds"). The user is never asked for total active days, and the minutes question applies to strength sessions only (complementary is fixed at 10–15 min, walks follow the level). Sources: [programming.md](../.claude/skills/training-planning/references/programming.md), [safety-guardrails.md](../.claude/skills/training-planning/references/safety-guardrails.md).

**[v3] Shared health check and goal (no double questions with Food, §7.0).** `health_screenings` is one record per user, asked by **whichever block the user opens first**.

- If Food was opened first, Training **reads** Q1–Q7 and skips that step; the same for the goal. Q4 and Q6 come from where they were first answered, and Training never re-asks them or any of Food's follow-ups (which condition, breastfeeding, F4 eating and period screens).
- If Training is opened first, it asks the §4.2 screen and the goal screen, saves them once, and Food reads them (its own §7.0 flow already does this).
- A "Yes" found by Food puts the user in ActiveLimited before Training opens; Training then shows the limited path directly, with no further health questions.
- Training reads Food's outputs (`ed_signals`, `low_ea_signals`, `obstetric_or_lactation`, `clinical_exclusion`, `food_setup_completed`) only to apply walk levels, steps and session load (§5.1); it never asks the user about them.
- Not shared: experience, days, minutes, pain, place and equipment stay Training-only questions. Food reads none of them.

```mermaid
graph TD
    Start["First time in Training"] --> HC{"Shared health check already answered (by Food)?"}
    HC -- "Yes: read it, do not ask" --> Parq
    HC -- No --> Ask["Health check: 7 questions (§4.2), saved once"] --> Parq{"Any Yes?"}
    Parq -- "Any Yes" --> Lim["ActiveLimited: walk and mobility only, ask for medical clearance"]
    Parq -- "All No" --> GoalQ{"Goal already set (by Food)?"}
    GoalQ -- "Yes: read it" --> Goal
    GoalQ -- No --> GoalAsk["Goal screen, saved once"] --> Goal["Experience, strength days per week (2, 3 or 4 in the test), minutes per strength session, other activity"]
    Goal --> Pain{"Pain or injury?"}
    Pain -- Yes --> Phy["Mark the area, avoid movements that hurt, physio-recovery review before the first plan"]
    Pain -- No --> Place
    Phy --> Place{"Where do you train? One place per plan"}
    Place -- Gym --> Gym["Full gym package"]
    Place -- Home --> Inv["Equipment inventory with exact weights (§6.0.1)"]
    Inv --> Pull{"At least one pulling tool?"}
    Pull -- No --> Low["Only a 2-day plan, marked low stimulus"]
    Pull -- Yes --> Days{"Does the equipment cover the days asked?"}
    Days -- No --> Fewer["Offer fewer strength days; for 4: 3 strength days (the plan then adds its usual 2 complementary days, §5.1)"]
    Days -- Yes --> Gen
    Gym --> Gen
    Low --> Gen
    Fewer --> Gen
    Gen["Generate plan from the inventory"] --> Reveal["Plan reveal (§4.4)"]
```

#### 6.0.1 Equipment inventory

Replaces the 3-value equipment enum. Weights use the unit chosen in §1.5.

| Item | What is asked |
| ---- | ------------- |
| Bodyweight | Always available |
| Bands | Level: light, medium, heavy |
| Dumbbells | Exact weights available, and whether they are pairs or single |
| Kettlebell | Exact weights |
| Barbell and plates | Bar weight (45 lb or 20 kg default) and the plates available |
| Bench | Yes / no |
| Pull-up bar | Yes / no |
| Chair or step | Yes / no |
| Sturdy table | Yes / no (inverted row) |
| `full_gym` | Package that implies all of the above plus machines |

Minimum equipment per **strength** days: **2 days**: bodyweight, chair or step, and at least one pulling tool; **3 days**: the above plus progressive load (bands of at least 2 levels, or at least 2 dumbbell weights, or a kettlebell); **4 days** (upper/lower): dumbbells with at least 3 weights (or adjustable), or barbell with plates, or gym, plus bench or chair and a vertical pulling tool. Otherwise offer 3 strength days; the complementary count then follows the standard rule for 3 strength days (2 per week, §5.1), so the user still has 5 active days and keeps one rest day. Asking for 4 and getting 3 is always confirmed by the user, and the final days go into the `coaching_brief` read by `nutrition-coach`.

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

- **[v3] Session types.** Not all sessions are equal; each type changes the guided flow (§6.3): **normal** (full body A/B, A/B/C or upper/lower by days), **deload** (last week: same loads, −40 % sets, RIR ≥ 3), **yellow** (same loads, −33 % sets, RIR +1, no progression), **red** (≤ 50 % volume, RIR ≥ 4; with low confidence light or rest), **minimal** (user is short on time: 3 exercises × 2 sets, 20–25 min, supersets; if used ≥ 2 times a week for 2 weeks, propose fewer days or minutes), **limited** (PAR-Q Yes: walk and mobility only). In the test, 5–6 day splits are not offered. **[v4] replaces the minimal duration:** 15–20 min (§5.5). The "≥ 2 times a week for 2 weeks → propose fewer days or minutes" rule stays. **Energía de hoy** still selects among these types; low is the red / light path.
- The band comes from `rulesets/` and is never recomputed by the plan or the coach.
- **[v3] Band and day kinds.** The band changes the *session type* on a strength day (red = red session, never a Rest item) and turns a complementary or walk day into **rest by band** (Rest item, no complementary, no walk). The planned rest day (exactly 1 per week) is not touched by the band and is not consumed by rest by band; nothing is rescheduled. Full table in §5.1, "Week structure and day kinds".
- **Pain reported** in the check-in overrides the band for the affected area (§5.4).
- **Priority sessions** (test day, match) move to the next green day.
- The session screen shows the adjustment explicitly: "Adjusted for yellow: 2 sets removed, RIR 2–3" with a "Why?" link.

### 6.3 Guided session, step by step **[v3]**

Replaces the single session screen. One screen per exercise; the user never has to decide what comes next.

```mermaid
graph TD
    Open["Session overview: type, exercises, ~minutes, band adjustment"] --> Ex["Exercise screen: technique (3 cues), sets x reps, suggested load, RIR target, tempo"]
    Ex --> Warm{"First loaded exercise?"}
    Warm -- Yes --> Appr["2 approach sets at 50% and 75%"]
    Warm -- No --> Known
    Appr --> Known{"Load known?"}
    Known -- No --> Probe["Probe sets: up to 3, one step up each until about 3 reps in reserve"]
    Known -- Yes --> Set
    Probe --> Set["Log the set: load, reps, state; RIR on the last effective set"]
    Set --> How{"How did it go?"}
    How -- "Done" --> Rest["Rest timer by exercise type"]
    How -- "I can't" --> Reg["Step down in load or in the exercise ladder"]
    How -- "Pain" --> Pain["Stop the exercise, mark the area, substitute"]
    How -- "Equipment taken or missing" --> Eq["Substitute, same pattern, filtered by inventory"]
    Reg -- "Still impossible" --> Sub
    Pain --> Sub
    Eq --> Sub["Substitute with 1-2 probe sets; if none exists, say so and offer an alternative, never drop silently"]
    Sub --> Set
    Reg -- "Possible" --> Set
    Rest --> More{"More sets?"}
    More -- Yes --> Set
    More -- No --> Next{"More exercises?"}
    Next -- Yes --> Ex
    Next -- No --> End["Finish: session RPE, real duration, place"]
    Pain -- "Pain in 2 different exercises, or a stop symptom" --> Stop["End the session, safety message with the emergency number of the user's region"]
```

- **Emergency and crisis numbers are by region, never fixed to one country** **[v3]**. The target design includes US clients (the first user test stays in Colombia, §14.1): US **911** for emergencies and **988** for a mental-health crisis (call or text), **both to verify before the copy ships**. Colombia: 123. Elsewhere: "your local emergency number". The region is the device region (same rule as units, §1.5, no GPS); each number is a copy key per region, not text inside the message. Source: [safety-guardrails.md §2](../.claude/skills/training-planning/references/safety-guardrails.md#2-stop-now-symptoms).

- **Per set (required):** load, reps, state (done, skipped, "couldn't"). **RIR** is required on the last effective set of each exercise, and on any set below the minimum reps. Optional per set: pain flag with area, real rest.
- **[v4] replaces any per-set RIR field, for every user.** The question is on the **last set only**. The built `GuidedSetLogCard` asks for RIR on every working set; that contradicts this section and is not the v4 flow. Beginner mode uses the worded question in §6.9 and does not show the string "RIR". Non-beginner sessions keep a last-set RIR control and do not show one on earlier sets.
- **Per session:** outcome (`done`, `adjusted`, `skipped`, **`partial`** new), RPE, duration, band applied, place, substitution reason.
- **Outcome rule:** `done` or `adjusted` with ≥ 60 % of the effective sets done (compounds first); below 60 % it is `partial` and counts as half a session for adherence.
- **Skipped sets or exercises** are never recovered on another day. "Skip for now" moves the exercise to the end of the session instead of deleting it.
- **Rest timer** starts when the set is logged, with skip, +15 s and vibration. Rest: heavy compound 150 s, light compound or bands or bodyweight 120 s, isolation 75 s, core or timed 45–60 s, unilateral 90 s after both sides.
- **Substitute criteria:** same pattern and main muscle, available equipment, no load on an active pain area, not repeated in the session. Planned sets, reps and RIR are kept; the substitute does not earn progression for the original exercise. "Today only" by default; if it happens in 2 sessions, offer making it permanent for the mesocycle.
- **Session load** = RPE × duration (`Foster 2001`), same as the current `workout_logs`.

### 6.4 Plan lifecycle

| Moment                                 | What happens                                                                                                                                 |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Generation**                         | Deterministic template from: days/week → split ([programming.md §10](../.claude/skills/training-planning/references/programming.md)), experience → volume and RIR, **place and inventory → exercises and loads available**, minutes → exercises per session, goal → rep zones and cardio, recurring activities → fixed blocks with no hard lower-body session the day before a hard activity. Starts at the low end of the volume range |
| **Mesocycle length**                   | Test: **4 weeks for everyone** (3 of load + 1 of deload). After the test: novice 4 · intermediate 6 · advanced 8, last week always a deload |
| **Week 2 review** (test)               | Real mini-review with the same decision function as the closing, limited to: keep, reactive deload, swap exercise for pain, reduce days or minutes |
| **Mesocycle closing**                  | The decision function below runs on the user's data and produces a **proposal card** with the user's own numbers: [Accept] [Not now]. Accept → next mesocycle generated. Not now → the previous mesocycle repeats unchanged |
| **Profile change** (goal, days, place, equipment, minutes) | Confirmation dialog: "This builds a new plan from next week. Your history is kept."                                      |
| **Coach proposal**                     | Same card: what changes, why, [Accept] [Not now]. Accept → new plan version from the next session                                          |

**Mesocycle closing: decision function** (owner: Training Coach; every row needs the user's confirmation):

| Condition | Decision |
| --------- | -------- |
| Fewer than 4 sessions with per-set logs in load weeks | Keep and repeat, saying there was not enough data |
| Adherence ≥ 80 %, progress in ≥ 60 % of main lifts, RIR drift within ±1, ≤ 1 yellow or red day per week, no pain | Keep; next mesocycle with 0 to +1 set per muscle, only where it progressed least |
| Stalled ≥ 2 weeks in a muscle with good recovery | +1 to +2 sets to that muscle, or change variant or rep range |
| RIR reported ≥ target + 1.5 for ≥ 2 weeks | Raise load or effort first, not volume |
| Lifts down in ≥ 2 sessions at the same RIR, ≥ 3 yellow or red days in a week, or average RPE ≥ 9 | Cut volume 30 % (range 30–50 %) or reactive deload |
| Same exercise swapped ≥ 2 times for pain or dislike | Replace that exercise with another of the same pattern |
| Adherence < 60 % | Reduce days or minutes; never raise volume |
| Adherence ≥ 90 % for 4 weeks, ≤ 1 yellow or red day per week, and the user asks | +1 day at most |

- **Inputs:** sessions done, skipped and partial; adherence (load weeks only); main-lift trend; RIR drift; pain events by area; yellow and red days; session RPE; substitutions by reason; optional 👍/👎 per exercise; real vs planned minutes; place or equipment changes.
- **Rotation:** accessories rotate every mesocycle; main compounds stay unless pain, missing equipment, a stall ≥ 3 weeks or rejection.
- **Limits:** +2 sets per muscle per week and absolute caps per level (novice 20, intermediate 24, advanced 28), as in `proposal_validation`.
- **Needs confirmation always:** days, minutes, place or equipment, volume up or down, a change of main compound, any change of phase or goal. **No confirmation, with notice:** the day's load suggestion and the substitution for active pain.
- **Handoff to `nutrition-coach`** is mandatory when a proposal changes days per week, minutes per session, steps or cardio, or adds a sport. Changes of sets or exercises only do not trigger it.
- **`physio-recovery`** before the first plan for any declared pain or injury or a PAR-Q question 5 "Yes"; during use for the same area in pain in ≥ 2 sessions within 14 days, persistent pain over 1–2 weeks, tingling or numbness, night pain, swelling or instability.
- **In the user test:** whoever reaches only 2–3 weeks sees the closing proposal built from their real data and accepts or rejects it, but does not live the next mesocycle.

### 6.5 Coach proposals

- The coach may propose; it never edits the plan directly.
- A proposal is a structured change to the plan (add/remove sets, swap exercise, deload, move a day), validated against the template rules before it is shown (§12.4).
- Max one pending proposal at a time, so the user is never asked to review a queue.
- Proposals need a network; accepting one offline is queued and applied on sync.

### 6.6 Place or equipment change in the middle of a cycle **[v3]**

| Case | Rule |
| ---- | ---- |
| One-off ("I train at home today", up to 2 times a week) | The plan is not touched. Per-session substitution filtered by inventory. Probe sets for loads. No progression credit to the original exercise |
| Persistent change (≥ 3 sessions, or the user confirms) | The rest of the mesocycle is rebuilt with a one-tap proposal. Structure kept (split, days, minutes, deload week, sets per muscle, RIR target). Each exercise is replaced by pattern and main muscle with the best available. No load conversion between equipment: replaced exercises start with probe sets; unchanged ones keep their load if the weight exists, otherwise the closest lower weight |
| Less than 2 weeks to the closing | No rebuild: only substitutions until the closing |
| Equipment not enough for the days the user had | Propose fewer days, with confirmation and a handoff to `nutrition-coach` |

First session after a persistent change: RIR target +1 while it recalibrates; replaced exercises are left out of stall and regression metrics for 2 weeks. Mixed gym and home mode (a location per session) is **not** in the test.

### 6.7 Loads, progression and units **[v3]**

- **First load without a 1RM:** up to 3 probe sets (not counted as effective), starting with the lightest available weight at 8–10 reps, one step up each set until about 3 reps in reserve (novices underestimate, so 4+ also stops).
- **Double progression:** compounds 6–12 reps, isolations 8–12. When all sets reach the top of the range at the target RIR, move to the next available load and return to the bottom of the range. No progression in deload, yellow band or green band with low confidence. Cadence: novice every session, intermediate weekly, advanced every 2–4 weeks.
- **Load not available:** let `T` be the target, `A_low` the highest available ≤ `T` and `A_high` the lowest ≥ `T`. First load: `A_low`. Progression: `A_high` only if it is ≤ +10 % over the current one; otherwise keep the load and use the levers below. If `A_low` is more than 15 % under `T`, extend the rep range instead of changing the load.
- **Fixed dumbbells (large jumps `j`):** `j` ≤ 10 % normal double progression; 10–25 % move up at the top of the range and drop to the low end of the range; `j` > 25 % do not jump yet: (1) extend reps to 20 for compounds and 25 for isolations, (2) 3 s lowering and a 1 s stretch pause, (3) go unilateral, (4) a harder variant, (5) only then the heavier dumbbell. Do not shorten rest below 60 s as a lever. If the heaviest dumbbell is under 15 kg (about 33 lb), leg sessions are unilateral by default.
- **Units:** percentages above do not change with the unit, but the real jumps do (a 10 lb to 15 lb dumbbell is +50 %, so it uses the levers). The US typical increments (5 lb dumbbell steps, 45 lb bar, plates of 2.5, 5, 10, 25, 35 and 45 lb) are a market assumption, not yet validated by the Training Coach.

### 6.8 Rule changes needed before building v3

Existing and reusable: splits for 2–6 days, mesocycle by level with deload (−40 % sets, RIR ≥ 3), band adjustment, substitution by pain area, limited mode for PAR-Q. Missing:

- New blueprints for 2-day plans (today chest and back are trained once a week).
- Session types **minimal** (3 exercises × 2 sets, 20–25 min) and **return** (≥ 14 days without sessions; may stay out of the test).
- Exercise catalog fields: `equipment_required` (`all_of`/`any_of`), `load_type`, `unit`, `unilateral`, `ladder_id`/`ladder_step`, ordered `substitutes[]`, `rest_class`, `rep_range`, `tempo`, `cue_keys`, `media_ref`. Fix `pull_up`, `dip`, `inverted_row` (marked bodyweight but need a bar, parallel bars or a table).
- Data model: per-set logs, the `partial` outcome, the place of each session, pain flag per set, substitutions.
- **[v3] Week structure and walk-day count (§5.1, "Week structure and day kinds"):** `day_kind` per weekday (`strength`, `complementary`, `walk`, `rest`) stored in the plan; days asked = strength days (2–4); fixed 7-day formula (S=2 → 2 C + 2 W + 1 R; S=3 → 2 C + 1 W + 1 R; S=4 → 1 C + 1 W + 1 R); exactly one `rest` per week; walk-day count (a logged deliberate walk of ≥ 10 min on any day counts) against a goal of 5; short walk on strength days (level 1: 10 min, 15 once at 30; level 2: 15; level 3: 20) shown only while below goal and never on red; rest by band for complementary and walk days; `low_ea_signals` → no short walks, goal = full-walk days; `ed_signals` → no goal or count. Fixtures per S (2, 3, 4) × band (green, yellow, red) × flag (none, `low_ea_signals`, `ed_signals`), TS and Python parity, semver bump. Planned weekly minutes must never exceed the nominal level target (5 × full walk).
- **Walk levels and blocks (pending PO decision C1, C2, §5.1):** a new walk-level ruleset input. Default level 2 for every goal (including `fat_loss`); level 3 only by user choice or as the single change of a review window; level 3 **blocked** when `food_setup_completed` is false or any of `ed_signals`, `low_ea_signals`, `obstetric_or_lactation`, `clinical_exclusion` is true; with `ed_signals` also no steps or minutes targets and no compensation framing. These flags must be **inputs** to the function (as for `anchors.v1`), with parity fixtures in TS and Python, and a semver bump. The 1 min ≈ 100 steps conversion applies to the walk form only, never to steps of the day.
- Safety copy: emergency and crisis numbers by region (911 and 988 in the US, to verify; 123 in Colombia) as copy keys, not hard-coded in messages.
- Closing decision function, new proposal diff operations (change days, change equipment, new mesocycle) and the walk and complementary session kinds.
- Any change under `rulesets/` needs a semver bump, parity fixtures and a matching change in `back/app/modules/proposals/domain/safety.py`.
- Known gaps in the current code: `weeklyReview` has `liftsDown` fixed to `false`; `swapForPain` drops an exercise silently when there is no substitute.

### 6.9 Modo principiante **[v4]**

Experience option **"Estoy empezando"** (`beginner`), the lowest volume: **2–3 days × 20–30 min**. Editable later in Profile (`beginner_mode`). A beginner at home with no equipment reaches a plan in **≤ 3 equipment answers**. The time screen (§4.6) can still store **4 days** or **45 min**. Step 175's beginner shape does not say to clamp those answers; this flow does not invent that clamp. The default answer count is one: place = Casa, already given in §4.6, stored as **"mi cuerpo + una silla"**. **"Tengo pesas"** is the next answer; it asks **ligero / medio / pesado** (light / medium / heavy), not exact kilograms or pounds. No beginner screen shows the string **"RIR"**.

**Guided session (flow D).** One screen per exercise still (§6.3), with a simpler log. The stored outcome is the same session model (`done` / `adjusted` / `partial` / `skipped`).

```mermaid
graph TD
    Sum["Summary: 4 exercises · ~20 min · en casa"] --> Name["Common name + alias"]
    Name --> Tech["Técnica en 60 s: 3 cues, no video"]
    Tech --> Tap["Hice las 10 (one tap, planned reps)"]
    Tap --> Less["Hice menos → stepper"]
    Tap --> Cant["No pude → easier variant"]
    Tap --> Last{"Last set?"}
    Less --> Last
    Cant --> Last
    Last -- Yes --> RIR["¿Cuántas más podías hacer?"]
    Last -- No --> Rest["Rest timer"]
    RIR --> Rest
    Rest --> More{"More exercises?"}
    More -- Yes --> Name
    More -- No --> End["¿Qué tan duro fue? word anchors"]
```

| Moment | What the user sees | What is stored |
| ------ | ------------------ | -------------- |
| Overview | **"4 ejercicios · ~20 min · en casa"** (the count and minutes are the plan's) | — |
| Exercise | **Common name first**, then the alias. **"Técnica en 60 s"**: **3 cues**, text only. No video this cycle (`media_ref` stays empty; §1.6) | Catalog keys, offline |
| Each set | One tap **"Hice las {n}"** (example **"Hice las 10"**). Load is not asked. Reps are not asked unless the user taps **"Hice menos"**, which opens a stepper. **"No pude"** offers an easier variant (§6.3 substitute rules) | Same set row. Load and RIR null on non-last sets |
| Last set only | **"¿Cuántas más podías hacer?"** as a radiogroup: **"Ninguna"** / **"1 o 2"** / **"3 o más"** | **0 / 1 / 3** (V4-D5, conservative). Not the string "RIR" |
| Rest | The existing rest timer (§6.3) | — |
| Finish | **"¿Qué tan duro fue?"** with **word anchors**. The anchor words are coach copy (Step 164); this flow does not invent them | Session RPE on the existing scale |

Pain, stop symptoms and the regional emergency number stay §6.3. ActiveLimited users do not get this session; they stay on light activity (§4.3).

---

## 7. Food (Comida)

Owner: Nutrition Coach, paired with Training Coach. Source: [nutrition-planning output-contract §2](../.claude/skills/nutrition-planning/references/output-contract.md#2-client-mode-nutrition-reply) and `rulesets/nutrition/anchors.v1.json` (client-mode anchors; no calorie or macro counting in the app).

### 7.0 Food mini-onboarding **[v3]**

Owner: `nutrition-coach`. Shown the first time the user opens Food or taps a Food row in Today. Anchors, the weight-rate target and weight tracking stay hidden until it ends (same lock logic as Strength). Target ≈ 90 s: **6 screens** on the common path (F1–F6), plus up to 2 conditional screens when the shared data is missing. MVP scope holds: no calories, no macros, no logging beyond habits. Sources: [populations-safety.md](../.claude/skills/nutrition-planning/references/populations-safety.md), [coach-handoff.md §2](../.claude/skills/nutrition-planning/references/coach-handoff.md#2-shared-intake), `rulesets/nutrition/anchors.v1.json`.

**[v4] replaces the first-open order for a new account.** F3, F4 and F1 run in §4.6, **before any weight target**. F5 (the weight opt-in) moves to **"Registro de 30 s"** (§5.5) and stays optional and not preselected. F2 and the F6 anchor reveal stay in Food; they are not gates for the start route, and they still cannot show a weight target before F3 and F4. The branch table below is unchanged. **No kcal and no macros** anywhere, including guides (§7.4) and delivery (V4-D9).

**Rules of the mini-onboarding**

1. **Ask only what changes a decision.** Restrictions and liked foods change the example foods; meals per day changes the anchor count; the medical, eating and period questions change the safety branch; the weight opt-in changes the trend UI. Everything else is deferred (below).
2. **Never ask twice.** Food reads what onboarding, Training and the shared health check already hold (table below).
3. **Safety screens are never skipped.** They have no "Skip", Back is always available, and no anchor, target or weight prompt appears before they are answered. Optional screens say "Skip" in plain words.
4. **Order = easy first, sensitive after rapport**, with every sensitive screen before anything is shown. If the user leaves midway, progress is saved per screen (server is the source of truth, §12.2b) and Food stays locked until F4 is done.
5. **Not asked in the test (deferred):** budget, who cooks, eating out, alcohol, caffeine, supplements, training fasted, waist, body fat, diet history, tracking willingness. They change no MVP rule; the coach may ask one conversationally when it matters (one question per reply).
6. **Neutral language:** no "good" or "bad" foods, no body or food shaming, no "burn it off" or "earn your food" framing, in both locales.

**What Food reads and what it asks (no double questions with the Training health check)**

| Data | Where it lives | What Food does |
| ---- | -------------- | -------------- |
| Sex, date of birth (age), weight, height, units | Onboarding (§4.1, §1.5) | Reads. BMI is computed internally, never shown |
| **Health check Q1–Q7** | **One shared record** (`health_screenings`), asked by whichever block the user opens first | Reads. If it does not exist (user opened Food first), Food shows the **same §4.2 screen, same wording**, saves it once, and Training then skips it |
| Q6 pregnancy or postpartum | Health check | Reads → obstetric flag. **Never asked again.** Only one Food addition: a breastfeeding option on F3 (shown if sex is female and Q6 is not Yes) |
| Q4 chronic condition or medication | Health check | Reads. If Q4 is Yes, F3 asks only **which one** (a follow-up, not the same question) |
| Goal (`build_muscle`, `recomposition`, `fat_loss`, `health`, `performance`) | Training mini-onboarding (§6.0) | Reads. If missing, Food shows the **same goal screen** and saves it once; Training then reuses it |
| Pain, days, minutes, equipment | Training | Not used |

**Flow**

```mermaid
graph TD
    Start["First time in Food"] --> HC{"Health check done?"}
    HC -- No --> H["Shared health check (§4.2)"] --> Goal
    HC -- Yes --> Goal{"Goal set?"}
    Goal -- No --> GS["Goal screen (same as Training)"] --> F1
    Goal -- Yes --> F1["F1 Foods you do not eat"]
    F1 --> F2["F2 Meals per day, liked proteins"]
    F2 --> F3["F3 Health and medication"]
    F3 --> F4["F4 How food feels (+ periods if it applies)"]
    F4 --> Branch{"Any safety branch?"}
    Branch -- None --> F5["F5 Track your weight? (opt-in)"] --> F6["F6 Your anchors"]
    Branch -- Yes --> Card["One referral card + restricted anchors (branch table)"]
    Card --> F5b["F5 only where weight tracking is allowed"] --> F6r["F6 restricted reveal"]
```

**Screens**

| # | Screen | Required | Exact questions and options | Control | Feeds |
| - | ------ | -------- | --------------------------- | ------- | ----- |
| F1 | **Foods you do not eat** | Yes (choose "None" to continue) | "Is there anything you don't eat or can't eat?" Options: *None* (exclusive) · Vegetarian (eggs and dairy are fine) · Vegan · No dairy (lactose or allergy) · Gluten-free · Peanut or tree-nut allergy · Fish or shellfish allergy · Egg allergy · Soy allergy · Halal · Kosher · Other (free text, 40 characters). Helper: "We only use this to choose example foods. With a serious allergy, follow your doctor's advice." | Multi-select chips | Filters every example food and swap; never prescribes around an allergy |
| F2 | **Your day of eating** | Meals: yes. Liked proteins: **optional** | "How many meals do you usually eat on a normal day? Snacks don't count." *2 · 3 (preselected) · 4 · 5 or more*. Then, optional: "Which protein foods do you like?" Eggs · Chicken · Turkey · Beef · Pork · Fish · Canned tuna · Greek yogurt · Cottage cheese · Milk · Tofu or tempeh · Beans or lentils · Protein shake · Other (options already excluded by F1 are hidden) | Segmented control + chips | Anchor count (anchors.v1 uses 3–4 protein meals; with 2 meals the card suggests a third protein serving, and with 5+ it still shows 3–4); the 3 example foods shown. Skipped liked proteins → default examples |
| F3 | **Health and medication** | Yes | **Only if Q4 is Yes:** "Which of these applies to you?" Diabetes · Kidney disease · Heart or blood pressure · Lung condition · Digestive or liver condition · Cancer treatment · Other. **Always:** "Do any of these apply?" I take a weight-loss medication (for example GLP-1 shots or pills such as Ozempic, Wegovy, Mounjaro or Zepbound) · I have had weight-loss (bariatric) surgery · A doctor or dietitian gave me a specific diet to follow · I'm breastfeeding or pumping (shown only if sex is female and Q6 is not Yes) · *None of these* (exclusive) | Multi-select list | Clinical-exclusion branches below. No "Prefer not to say" here: "None of these" is the neutral answer |
| F4 | **How food feels** | Yes (every row answered) | Intro: "A few quick questions so we never give advice that could hurt. Your answers are private." Each row *Yes / No / Prefer not to say*: **E1** "Do you often feel guilty or anxious about what or how much you eat?" · **E2** "Do you skip meals or eat very little on purpose to control your weight?" · **E3** "Have you made yourself throw up, used laxatives, or exercised extra hard to make up for eating?" · **E4** "Have you ever had an eating disorder, or do you worry you might have one now?" **P1, only if sex is female, age 18–50 and Q6 is not Yes:** "In the last 3 months, have your periods stopped or become much less regular?" *Yes / No / Doesn't apply* (helper: choose "Doesn't apply" if you are on birth control that stops periods, or it doesn't apply) | One screen, list of rows | ED branch (any E-row Yes or Prefer not to say) and low-energy-availability branch (P1 Yes). Detection criteria answer PRD Q4 for the test |
| F5 | **Track your weight?** | Optional, **not preselected** | "Do you want to track your weight?" *Yes, I'll log it / Not now*. Helper: "Optional. We show a weekly average, never a single day. You can turn it off any time in Profile." | Two buttons | `weight_tracking_enabled` (§7.3). The onboarding weight is the first data point. Not shown where tracking is locked (branch table) |
| F6 | **Your anchors** | — | The reveal (below). CTA "Got it" → Food tab | Card | Nothing is asked |

**Safety branches** (the most conservative rule wins; several can apply at once, but **one referral card** is shown at a time by priority: eating signals > low energy availability > clinical exclusions > obstetric or lactation > limited screening. The rest are kept and listed in Profile → Health check):

| Trigger | Food shows | Hidden or disabled | Weight tracking | Referral copy | Training is told |
| ------- | ---------- | ------------------ | --------------- | ------------- | ---------------- |
| Under 18 | Nothing | Everything | — | Blocked (§3) | — |
| Any health-check Yes (ActiveLimited) | Maintenance (`health`) anchors | Deficit, any negative weight-rate target (anchors.v1 `limited_screening_effective_goal`) | Allowed, stable band only | `nutrition.referral.limitedScreening` | Light activity only (§4.3) |
| Pregnancy, postpartum (Q6) or breastfeeding (F3) | Regular meals, produce, a protein food at each meal (no numbers) | Deficit, weight-rate target, gram numbers | **Locked** | `nutrition.referral.obstetric` (obstetric care) | Light activity until clearance (§4.3) |
| Diabetes (any type or medication unknown) | Habit anchors only: regular meals, produce | Deficit, weight-rate target, gram numbers | Allowed, average only, no target band | Physician or dietitian first (hypoglycemia risk with insulin or sulfonylureas) | No deficit-driven cardio; no change to steps |
| Kidney disease | Regular meals, produce | **All protein amounts and "more protein" copy**, deficit, weight-rate target | Allowed, average only | Nephrologist or dietitian sets protein | No steps or cardio targets tied to food |
| Weight-loss medication (GLP-1) | `health` anchors **with the protein-at-each-meal anchor kept** (protect muscle) | Deficit, weight-rate target, any dosing or tapering advice | Allowed, average only | Prescriber owns dosing; "protect your muscle: strength training and protein at every meal" | Keep strength training central; no extra cardio as a weight tool |
| Bariatric surgery, cancer treatment, digestive or liver condition, doctor-prescribed diet | General healthy-eating guidance only | All targets, protein amounts, deficit | Allowed, average only | Physician or dietitian; the diet they were given wins | No food-driven changes |
| **Eating signals** (any E1–E4 Yes **or** Prefer not to say) | Habit anchors in examples only ("a protein food at each meal"), effective goal `health`, coach tone "feel strong" | Weight-rate target, **gram numbers**, weight UI, any "burn", "make up" or "earn" wording | **Locked** (`weight_tracking_locked_at`) | `nutrition.referral.disorderedEating`; for E3 Yes: see a doctor soon, plus the local crisis resource if there is any sign of crisis (US numbers pending, see below) | No steps targets, **walk level 3 not offered**, no compensation framing; focus on strength and feeling strong |
| **Low energy availability** (P1 Yes) | Maintenance anchors | Deficit, weight-rate target, gram numbers | **Locked** | Physician check-up ([populations-safety.md §11](../.claude/skills/nutrition-planning/references/populations-safety.md#11-referral-phrasing-es--en) low-energy-availability phrasing) | Lower load, no extra cardio, **walk level 3 not offered** |
| BMI under 18.5 (computed) with goal `fat_loss` or `recomposition` | Maintenance anchors | Deficit, negative weight-rate target | Allowed, average only | Physician check-up | No steps or cardio target for weight |
| Vegetarian or vegan (F1) | Plant-based example foods, same per-meal band | — | Per phase | — | — |

- **Prefer not to say** is gated like a Yes but the copy is neutral ("We'll keep Food simple for now"); it never asks the user to justify the answer.
- **Where the answers live:** the ED and low-energy-availability result reuses the existing encrypted `guardrail_reason_ciphertext` (store the trigger code, never the free text) and `weight_tracking_locked_at`. Medical answers follow the `health_screenings` protection (special-category data, minimal retention, excluded from analytics and from LLM grounding except as a status). Both need an Agent 17 review. The consent in §4.1 covers them; F4 adds one privacy line.
- **Re-screening:** Profile → Food → "Redo these questions" reruns F3 and F4. The coach re-asks only if the user's own words show new signals. A changed answer reruns the branch table immediately.

**What Food hands to Training** (read from the Food setup, no new question for the user):

| Output | Used by Training for |
| ------ | -------------------- |
| `food_setup_completed` | Walk level 3 stays locked until it is true (the conservative default while the ED and period screens are unanswered) |
| `ed_signals`, `low_ea_signals`, `obstetric_or_lactation`, `clinical_exclusion` | Walk levels, steps and cardio targets, session load (see the branch table) |
| `goal` (shared) | Phase naming only; Training keeps owning days, minutes, steps and cardio |

**What Training changes trigger a Food energy re-check** (FR-B29 / TRD T20; resolved by `nutrition-coach` 2026-11-11):

| Training change | Food / anchors effect | Runtime |
| --------------- | --------------------- | ------- |
| Days/week, session minutes, walk level (steps), cardio, or a new sport | **No change** to per-meal protein grams or weight-rate % bands. Re-run `walk_levels.v1` + `anchors.v2` (branch flags only). Level ↑ is **the one change** of that review window (no concurrent energy cut — N/A as kcal in MVP) | Server `nutrition_handoff_check` (deterministic; no LLM). **Allow** proposal if flags permit the proposed load; **refuse** (409 `handoff_unresolved`) if flags block an increase or level 3 |
| Sets or exercises only | None | No handoff |
| Complementary checklist content (10–15 min) alone | Negligible EE; none | No handoff |
| Equipment / place alone (no days/minutes/steps/sport) | None for energy | **No nutrition handoff** (FR-B29). Confirmation UX may still use `needs_confirmation` |

**F6 — the reveal (what the user sees)**

1. **Phase line** from the goal ("Your focus: build muscle steadily").
2. **Protein context, once:** "About {g} g of protein per meal for you" (per-meal grams from `anchors.v1`, §7.2). Then, **in this order**: the hand portion ("a palm"), the cooked weight in oz, the household measure, and the grams in small text. Example: "A palm of chicken, fish or lean beef (3–4 oz cooked) ≈ 25–30 g". At most **3 examples**, filtered by F1 and F2 and taken from the US set when the device region is US (§7.2). Always say *cooked*. Units for food follow the same toggle as the body (§1.5): **oz and cups with imperial, g and ml with metric**; grams of protein are shown in both because US Nutrition Facts labels use grams.
3. **Weight-rate target**, only if enabled by the branch table: the percentage first, then the amount in the user's unit (§7.3), for example "−0.5 to −1.0 % a week, about 0.8 to 1.6 lb for you". The weight shown is the user's own, in the unit they typed (§1.5); the reference weight used for protein is never shown.
4. **One extra anchor** for the goal (§7.2).
5. **Assumptions line:** "Based on 3 meals a day and no food restrictions."
6. **No calories, no macros, no daily protein total** anywhere in the screen or in the copy of any branch.

**Dependencies before build** (proposals, none are applied by this section):

- `anchors.v1` today still returns gram numbers in `limited` and obstetric states and has no inputs for kidney, diabetes, eating signals, low energy availability or BMI under 18.5. A ruleset proposal (semver bump, parity fixtures in TS and Python) must add: hidden grams for those states, the BMI override, and the ED and low-energy-availability flags as **inputs** instead of profile state outside the function.
- The imperial path needs parity fixtures: weights typed in lb convert with the exact factor 0.45359237 and round half-up only at the end, in both twins.
- Training's safety guardrails now list emergency numbers by region (US 911 and 988, to verify; Colombia 123); verify them before the F4 crisis copy ships.

### 7.1 Main view

```mermaid
graph TD
    FoodTab["Food tab"] --> Adherence["How did you eat today? (3-point scale)"]
    FoodTab --> Anchors["Your anchors for {phase}"]
    FoodTab --> Weight["Body weight (optional)"]
    FoodTab --> Hydration["Hydration (optional, 1 tap)"]
    FoodTab --> Trend["Adherence this week"]
```

**[v4] replaces the weight node** when `v4_progress` is on: body weight is logged and read in **Progreso** (§15), not on this tab. **[v4] adds** the situation selector and guides (§7.4) when `v4_guides` is on. Adherence, anchors and hydration stay. The screen still shows **no kcal and no macros**.

### 7.2 Anchors by goal

| Goal (v2)       | Phase           | Protein anchor                                                                 | Weekly weight-rate target          | Other anchor                                    |
| --------------- | --------------- | ------------------------------------------------------------------------------ | ---------------------------------- | ----------------------------------------------- |
| `build_muscle`  | Lean gain       | A protein source at each of 3–4 meals, about a palm (≈ 20–30 g)                | +0.25 to +0.5 % of body weight     | Protein-containing meal before and after training |
| `recomposition` | Recomposition   | Same                                                                           | Stable, ±0.25 %                    | Judge by waist and strength, not only the scale |
| `fat_loss`      | Fat-loss phase  | Same, every meal                                                               | −0.5 to −1.0 % (lean users toward −0.5 to −0.7 %) | Never framed as "eat less"; plateau → check adherence first |
| `health`        | Maintenance     | Same                                                                           | Stable                             | Regular meals, fruits and vegetables            |
| `performance`   | Maintenance / performance | Same                                                                 | Stable                             | Carbohydrate before long or hard sessions       |

- The **per-meal target in grams** (0.4–0.55 g/kg) is computed from a **reference weight**: current weight, or, when BMI ≥ 30, the weight at BMI 25 for the user's height (`25 × height_m²`) `[Heuristic]`. Weight-rate percentages always use current weight. The reference weight is internal and never shown. The target is shown once as context ("≈ 30 g per meal for you"), and then expressed as food examples available in LatAm: eggs, dairy, legumes, chicken, fish, tuna.
- **[v3] Example set by device region, language by locale.** US region → the US set below; elsewhere → the LatAm set. Grams are the source of truth for the target; the palm and oz are visual helpers (a palm of cooked meat or fish ≈ 3–4 oz ≈ 25–30 g `[Heuristic]`). Oz are always **cooked** weight (meat loses about a quarter of its weight when cooked).

| US example (⚠ approximate) | Household portion | Protein (≈ g) |
| -------------------------- | ----------------- | ------------- |
| Chicken or turkey breast, cooked | 1 palm (3–4 oz) | 25–35 |
| Lean ground beef (90 %), cooked | 1 palm (3–4 oz) | 22–30 |
| Salmon or white fish, cooked | 1 palm (3–4 oz) | 20–28 |
| Canned tuna in water, drained | 1 can | 20–25 |
| Eggs, large | 1 egg · 3 eggs | 6 · 18 |
| Greek yogurt, plain | ¾ cup | 15–18 |
| Cottage cheese | ½ cup | 12–14 |
| Milk | 1 cup | 8 |
| Tofu, firm | ½ cup | 10–20 (check the label) |
| Lentils, cooked · black beans, cooked | 1 cup | ~18 · ~15 |
| Peanut butter | 2 tbsp | 7–8 |
| Protein powder | 1 scoop | 20–25 (check the label) |

  Example plates for about 30–35 g: a palm of chicken or fish · 3 eggs and ¾ cup Greek yogurt · 1 cup of lentils and 2 eggs. **Values are international reference figures, not yet checked against USDA FoodData Central**; replace them with verified values before any numeric copy ships, as with the Colombian table. Labels win for branded products.
- **Adherence scale** stays 1–3 ("Off my plan / More or less / On my plan") and keeps feeding the index as today.
- **Plateau** (weight trend off target for 2–3 weeks): the coach proposes a habit change (e.g. +2,000 steps/day, one more protein meal), never a kcal number.

### 7.3 Body weight

- **Opt-in** from Food or the reveal screen ("Track my weight?"), never required beyond the onboarding weight.
- Suggest 3+ morning weigh-ins per week. Show the **weekly average**, never a single weigh-in as progress.
- Trend appears after 2 weeks of data, as a range with the target band of the phase.
- **Disabled automatically** (and weight-rate targets hidden) when: the goal is not compatible (pregnancy flag), or the coach detects eating-disorder signals; then Food shows only adherence and gentle anchors, plus referral copy ([safety-guardrails.md §4](../.claude/skills/training-planning/references/safety-guardrails.md#4-populations-needing-oversight)).
- **[v3] Units (§1.5).** Entries are stored as typed, with their unit, and converted only for display and for the weekly average, so switching lb ↔ kg never asks for data again and never rounds history. Numeric entry in lb or kg, to 0.1. The percentage target stays the source of truth; the amount is shown in the user's unit, rounded to 0.1, as a range (160 lb at −0.5 to −1.0 % → "about 0.8 to 1.6 lb a week"; at ±0.25 % → "within about ±0.4 lb"). Day-to-day swings of a couple of pounds (about 1 kg) are normal and the copy says so. Where the branch table (§7.0) says "average only", the weekly average shows without a target band.
- **Language:** neutral about bodies; no "good/bad" foods; a weight increase in `build_muscle` is framed as on track.
- **[v4]** These rules still apply after the logging surface moves to Progreso (§15). Waist uses the same lock and the same "weekly average, never one day" rule (V4-D6).

### 7.4 Where you eat, and guides **[v4]**

**[v4]** Food asks **"¿Dónde comes hoy?"** and opens a guide. This does not replace anchors (§7.2). It filters today's options.

```mermaid
graph TD
    Ask["¿Dónde comes hoy?"] --> Casa["Casa"]
    Ask --> Fuera["Fuera"]
    Ask --> NoCook["Sin cocinar"]
    Ask --> Delivery["Domicilio"]
    Casa --> List["Filtered meal options"]
    Fuera --> List
    NoCook --> List
    Delivery --> List
    List --> Guide["Guía del comedor"]
    Guide --> Rules["3 rules + what to order by place"]
    Rules --> Log["Lo pedí (one tap)"]
```

| Control | Behavior |
| ------- | -------- |
| Selector | **Casa · Fuera · Sin cocinar · Domicilio**. One choice filters the meal options. Tags: Casa → `home`, Fuera → `eating_out`, Sin cocinar → `no_cook`, Domicilio → `delivery`. The default profile keeps **≥ 1 no-cook option per meal** |
| Guide card | **"Guía del comedor"** and the other bundled guides. Each guide is versioned JSON, **es and en**, offline, no CMS. Deep links from Hoy, Comida and Entreno open the same screen |
| Body | **3 rules**, then what to order by place type: **corrientazo**, **comida rápida**, **asadero**, **panadería**. The sentences are coach content (Step 164). This flow does not invent them |
| Log | **"Lo pedí"** records that option in one tap. No kcal, no macros, no "pecado", "cheat", "quemar" or "ganarte la comida" |
| Domicilio | Filters delivery options only. **"Delivery sin arruinar"** is out of this cycle if it needs approximate macros (V4-D9) |
| Safety | A guide tagged for the eating-disorder branch stays hidden on that branch. The F3 / F4 locks are unchanged |

---

## 8. Sleep (Sueño)

**[v4] replaces the tab and the mini-onboarding** (V4-D4). Sueño is a **stack screen** opened from Progreso and from Profile (§2). The first-open baseline screen is **removed**; the baseline is the first logs, and it stays editable here and in Profile. No gate depends on a sleep setup. The log, the trend, the reminder and the short-sleep line below are unchanged. Morning logging from Hoy is **"Igual que ayer"** inside **"Registro de 30 s"** (§5.5). A notification that used to open the Sleep tab opens this stack screen.

Unchanged from v1, with two links to the rest of the flow:

- **Log sleep:** hours + quality (1–5), "Same as yesterday" in one tap, editable the same day.
- **Trend:** last 7–14 days vs baseline.
- **Baseline:** **[v3]** set in a short Sleep mini-onboarding the first time the block is opened (usual bedtime and wake-up time, quality), editable here and in Profile. **[v4] replaces that mini-onboarding:** there is no setup screen; the first logs are the baseline.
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
| **About you**           | Birth year (the full date is not kept; editing it asks the full date again), biological sex, weight, height |
| **Units** **[v3]**      | Imperial or metric (default by device region); changes how weight, height and loads are shown |
| **Health check**        | Current status (cleared / limited and why), "My doctor cleared me", "Redo health check". **[v4] replaces "My doctor cleared me"** with a self-declared exit (V4-D2, §4.3). "Redo health check" stays |
| **Goal and training**   | Goal, experience, days, weekdays, minutes, place, equipment inventory with weights, other activity → regenerate plan (confirm). **[v4]** adds the **"Estoy empezando"** toggle (`beginner_mode`) |
| **Sleep**               | Baseline hours. **[v4]** this row opens the Sleep stack screen (§8). There is no mini-onboarding to redo |
| **Food**                | Weight tracking on/off. **[v4]** adds weigh-in days and the weekly review day. No default weekday is fixed in this flow |
| **Progress** **[v4]**   | Link to Progreso. Waist and weight stay out of Profile when the lock in §15 is on |
| **Notifications**       | Morning check-in, session reminder on training days, evening food reminder, band alerts      |
| **Language and theme**  | es / en, light / dark / system                                                                |
| **Privacy and data**    | Policy, export, delete account                                                                |
| **Account**             | Email or phone, log out                                                                       |

---

## 10. Key flows end to end

### 10.1 First use

```mermaid
graph LR
    W[Welcome] --> I["Email or phone"] --> C[Code] --> K[Consent] --> O["4 data points"] --> T[Today] --> M["Training mini-onboarding + plan reveal"] --> S["Today's routine"] --> L["First session or walk logged"]
```

Target: **[v3]** the 4 data points in ≈ 30 s; the plan and today's routine visible in < 3 minutes from opening the app, including the Training mini-onboarding.

### 10.2 Training day (< 30 s of logging for the minimum loop; the guided session itself takes as long as the workout)

```mermaid
graph LR
    N["Morning notification"] --> T[Today] --> S["Sleep: same as yesterday"] --> CK["Check-in 15 s"] --> SC["Session card adjusted to band"] --> G["Train"] --> L["Outcome + RPE (+ optional detail)"] --> F["Evening: how did you eat?"]
```

### 10.3 Rest day

Today → sleep + check-in → "Rest day: this is progress too" → evening food. No session prompt, no guilt copy.

### 10.4 Coach proposal

Weekly review rule fires → coach generates a proposal → validation → badge on Training + card in Today level 3 → Accept (new plan version from the next session) or Not now.

### 10.5 First use **[v4]**

**[v4] replaces §10.1** for a new account (flow A). Target: Day 1's task in ≤ 7 screens after consent (Slice 12 exit).

```mermaid
graph LR
    W[Welcome] --> I["Email or phone"] --> C[Code] --> K[Consent] --> O["4 data points"] --> G["Bajar de peso, no preselection"] --> Tm["Time: 15 / 20–30 / 45 · 2 / 3 / 4"] --> P["Casa or Gym"] --> H["Health check, no skip"] --> F["F3 / F4 + F1"] --> R["Tu ruta de 7 días"]
```

Route days, one primary CTA each day (§16): **D1** baseline weight + waist, 10-min walk, **"Arma tu plato"** · **D2** first short home session · **D3** **"Comer fuera / Cero cocina"** · **D4** session + **"¿Cuántas más podías hacer?"** (content piece "RIR sin calculadora"; the screen does not show "RIR") · **D5** Día mínimo intro · **D6** **"Protocolo viernes–domingo"** · **D7** first weekly review, then the week-2 plan.

### 10.6 Normal weekday **[v4]**

**[v4] replaces §10.2** when the day plan is on (flow B). The guided session still lasts as long as the workout. The logging around it stays under 30 s.

```mermaid
graph LR
    N["Tu plan de hoy está listo"] --> Q["Registro de 30 s"] --> P["Plan del día, version from Energía de hoy"] --> G["Guided session"] --> PR["Proteína en el almuerzo"] --> E["¿Cómo comiste hoy?"] --> L["Listo por hoy"]
```

**"Registro de 30 s"** here is sleep **"Igual que ayer"**, energy in one tap, and weight only if it is a weigh-in day and tracking is unlocked (§5.5).

### 10.7 Minimum day **[v4]**

Flow C. Full rules in §5.5. **"¿Día complicado? Haz lo mínimo"** → **[Poco tiempo] [Sin energía] [Las dos]** → 2 things → **"Con esto, hoy cuenta"** (complete day) → **"Volver al plan completo"** stays on screen.

### 10.8 Weekly review **[v4]**

**[v4] adds** this path beside §10.4 (flow E). The decision still goes through the existing proposal card and the coach handoff (§6.4, §6.5). Details in §15.

```mermaid
graph LR
    C["Tu semana está lista"] --> W["Victorias pequeñas, max 5"] --> CH["Optional chips"] --> M["Weekly weight average + waist, or Tendencia en 2 semanas"] --> D["One decision, Seguir igual by default"] --> N["Empezar semana N"]
```

With the eating-disorder, low-energy-availability or obstetric lock: the measures step is omitted; wins are still shown.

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

**[v4]** A notification whose deep link opened the Sleep tab now opens the Sleep **stack screen** (§2, §8). The morning check-in opens **"Registro de 30 s"** on Hoy. Copy for the day-plan push is **"Tu plan de hoy está listo"** (§10.6). The weekly card push is **"Tu semana está lista"** (§10.8). Payloads carry no health values.

---

## 12. Architecture notes (Tech Architect, Agent 04)

Proposals for Agents 13/14/12. Nothing here is implemented.

### 12.1 Onboarding state on the server

- Add to `user_profiles`: `onboarding_step SMALLINT`, `onboarding_completed_at TIMESTAMPTZ`.
- `POST /auth/verify` (or the immediate `GET /profile` after it) returns them; the client routes **after** this response, not from a local flag or a "login vs register" choice. Removes the `purpose === "login"` branch in `ConsentScreen`.
- Local SQLite keeps a cache for offline launches; the server value wins on conflict.

### 12.2 Profile and screening data

- `user_profiles` additions (**v3: see §12.2b for the weight, height and equipment changes**: weight and height are stored with their unit, and the `equipment` enum is replaced by the inventory): `weight`, `height`, `training_experience` (enum), `session_minutes`, `other_activities` (enum array), `training_weekdays` (smallint array), `weight_tracking_enabled`.
- `goal` enum migration: `recover_better | performance | health | fat_loss` → `build_muscle | recomposition | fat_loss | health | performance` (map `recover_better` → `health`). Check the coach prompt and any ruleset reference to `goal`.
- New table `health_screenings`: answers (7 booleans), `flags`, `answered_at`, `clearance_confirmed_at`. **Special-category health data**: encrypted at rest, minimal retention, excluded from analytics and from LLM grounding except as a status (`cleared` / `limited`). Requires Agent 17 review.

### 12.2b v3 data additions

- `user_profiles`: `birth_year` and `age_confirmed_at` (**[PO decision 2026-11-11]** the UI asks the full date of birth, uses it once to confirm 18+ and does **not** store it; age bands are derived from the birth year), `biological_sex`, `unit_system` (`imperial` | `metric`, default from device region), `training_place` (`gym` | `home`). Weight and height are stored with their unit.
- **Equipment inventory:** new table or JSON on the plan inputs (type, exact weights **with their unit**, pair or single, band levels, bar weight, plates). It replaces the 3-value `equipment` enum.
- **Shared screening (no double questions, §6.0 and §7.0):** `health_screenings` holds one current record per user (re-screening adds a new version, history kept); add `answered_in` (`training` | `food`) for audit only. `goal` is one field in `user_profiles`, written by whichever block asks it first. Training and Food both read them; neither writes the other's follow-ups (Food: F3, F4; Training: pain, days, place).
- **Per-block setup state:** `training_setup_completed_at`, `food_setup_completed_at`, `sleep_setup_completed_at` (the server stays the source of truth). `onboarding_step` now covers only consent and the 4 data points.
- **Logs:** per-set records (`exercise_logs` becomes required, with `set_type`, load and unit, reps or seconds, RIR, state, pain flag and area, real rest); session outcome adds `partial`; session adds `place`. New **walk log** (`minutes` or `steps`, which one was entered) and **complementary log** (done or skipped per exercise).
- **Plan:** mesocycle closing result and its proposal (diff operations: change days, change equipment, new mesocycle).
- Same protection as `health_screenings` for pain areas; units never change what was stored, only how it is shown.

### 12.3 Plan model

- Formalize `training_plan.v0` ([output-contract.md §3](../.claude/skills/training-planning/references/output-contract.md#3-machine-readable-plan-draft-v0-not-implemented)) into: `training_plans` (version, status, mesocycle weeks, inputs snapshot), `plan_sessions` (day index, weekday, exercises JSON), `session_logs` (extends `workout_logs` with `plan_session_id`, `outcome` = done / adjusted / skipped / replaced, `band_applied`), `exercise_logs` (optional: exercise id, set index, load, reps, rir), `body_weight_logs`, `plan_proposals` (diff JSON, reason, status), `recurring_activities` (type, weekdays, minutes, effort), `pain_areas` (area, reported_at, cleared_at; health data, same protection as `health_screenings`).
- `mesocycle_weeks` is derived from training status (4 / 6 / 8) at generation and stored in the plan's inputs snapshot.
- Protein reference weight is computed on read from the stored weight and height (converted if needed), not stored.
- Same sync skeleton as current logs (`client_id`, last-write-wins, tombstones).

### 12.4 Template and proposal validation

- **Templates live in `rulesets/`** as versioned JSON (`plan-templates.vN.json`: splits, exercise catalog with muscle tags and equipment, volume/RIR tables per training status), with parity fixtures in Python and TypeScript, the same governance as the recovery index.
- **Generation is a pure function** (inputs → plan) implemented in the client (offline) with a Python twin for validation; parity fixtures guarantee identical output.
- **LLM proposals** are returned as a structured diff, never free text applied to the plan. The backend validates the diff against the template constraints (weekly fractional sets per muscle within range, RIR ≥ 0, no exercise excluded by equipment or by a reported pain area, session duration within the user's minutes) and rejects anything outside them. Only validated proposals reach the client.

### 12.5 Reversibility

`lean/lean-canvas.md` is still assumed. The architect recommended an experiment-grade build; the PO chose the **full flow** as specified (October 2026). Consequence: the experiment card (Agent 24) must cover the whole flow and define which slice gets rolled back if the threshold is missed. Build in vertical slices (onboarding → plan → Today → Food → proposals) so each one can be measured and reverted on its own.

---

## 13. Gates before build

| Step | Owner | Output | Status (2026-11-11) |
| ---- | ----- | ------ | ------------------- |
| 1. PRD update: guided plan, **minimal onboarding with per-block setup**, daily routine home, equipment inventory, units, anchors, weight tracking, scope conflicts in §1.3 | Agent 03 (Product Manager) | `planing/PRD.md` **v3** | **Done** |
| 2. Learning gate. `lean/experiment-card.md` (Cycle 1, pre-registered 2026-10-29, immutable thresholds) covers PRD/app-flow **v3** under the 2026-10-29 override ("build slices A–E now; revisit G1/G2 once user personas validate in person"). **[v3]** No A/B at the start; hypotheses later from observed flows. Conditions in `lean/learning-log.md` (2026-11-11 + addendum + planning-chain entry); card **Covers** line updated; thresholds not edited | Agent 24 (Lean Strategist) | Entry in `learning-log.md` | **Done** (covered; no new experiment ID) |
| 3. Tech spec update from §12 / §12.2b | Agent 04 | `planing/TRD.md` **v3**, `planing/back-schema.md` **v3**, `implementation-plan.md` **v3**, `qa-mvp-checklist.md` **v3** | **Done** (paper). Header cohort wording still to align with A-022 (Agent 04) |
| 3b. UI/UX brief for v3 surfaces | Agent 09 | `planing/ui-ux-brief.md` **v3** | **Done** (paper). §1.1 cohort/platform risk still to align with PO A-022 (Agent 09) |
| 4. Data layer and API | Agents 13, 14 | Migrations, endpoints, sync | **Not started** (blocked by steps 9 and open PO items below) |
| 5. Screens | Agent 12 (with 09 for components: daily routine list, guided exercise screen, walk form, equipment inventory, proposal card, health-check list) | `front/` | **Not started** |
| 6. Security review (health screening data, LLM proposal validation, onboarding state, year-only birth storage) | Agents 16 and 17 | No open Critical/High | **Required on every v3 slice** (never overridden) |
| 7. Accessibility review (band + icon + text, session dots, steppers) | Agent 15 | AA | **Required on every new screen** (never overridden) |
| 8. Coach content: es/en copy, coach system prompt with plan grounding, eval cases for proposals | Training Coach | Proposals, applied through the gate | **Pending** with §6.8 content |
| 9. **[v3]** Rule changes in §6.8 (ruleset semver bump, parity fixtures, proposal validation) and the `nutrition-coach` handoff. Planning items (walk levels, complementary, minimal session, 4-day cap, trigger rule) **confirmed by nutrition-coach 2026-11-11**. **T20 runtime defined** (§7.0 table + paste block for TRD): deterministic `nutrition_handoff_check` (`walk_levels.v1` + `anchors.v2` flags); allow when flags permit, else 409. **T19 physio** still Training Coach. **C1 and C2 pending PO**; conservative option applies | Training Coach, Nutrition Coach | TRD T20 / D6 paste by PM; `rulesets/` still to ship | **T20 decided (nutrition); rulesets + T19 still open** |

---

## 14. Resolved decisions (Training Coach as PO, October 2026)

| # | Decision | Resolution | Applied in |
| - | -------- | ---------- | ---------- |
| 1 | Onboarding length vs drop-off | **Superseded by decision 7 (v3).** Keep all ~6 question screens mandatory. Onboarding completion is a metric in the experiment card; if it falls below the threshold, move "Body" and "Your sleep" to the first week (asked from Today). Safety screens never move | §4.1, §13 |
| 2 | Pain area from the check-in | Persists until the user clears it, with a daily "Still bothering you?" in the check-in | §5.4, §12.3 |
| 3 | Mesocycle length | By training status: novice 4 weeks, intermediate 6, advanced 8 (within the 4–8 week heuristic) | §4.4, §6.4, §12.3 |
| 4 | Protein for higher body weight | Reference weight = weight at BMI 25 for the user's height when BMI ≥ 30; current weight otherwise. Weight-rate targets use current weight | §7.2, §12.3 |
| 5 | Recurring sports | Pre-scheduled as fixed blocks in the plan; the generator keeps hard lower-body work away from the day before, and they count toward load | §4.1, §6.1, §6.4 |
| 6 | Free log on a planned day | Counts toward tomorrow's load. The planned session stays pending and the user picks: move it, count the free log instead (`replaced`), or keep it for later today | §6.1, §12.3 |

### 14.1 Decisions of November 2026 (v3)

| # | Decision | Resolution | Applied in |
| - | -------- | ---------- | ---------- |
| 7 | Onboarding | Only sex, date of birth, weight and height (plus consent). Everything else moves into a mini-onboarding per block. Supersedes decision 1: Body stays in onboarding, "Your sleep" moves to the Sleep block | §4, §6.0, §7.0, §8 |
| 8 | Home | Daily routine: strength, complementary work, walk or rest, each opening its own component | §5.1 |
| 9 | Training place and equipment | One place per plan (no mixed mode in the test); home users enter an inventory with exact weights; plans only use what they have | §6.0.1, §6.6 |
| 10 | Strength | Guided step by step, per set; session types are not equal | §6.2, §6.3 |
| 11 | Mesocycle | 4 weeks for the test, closed with a decision function and a proposal the user accepts or rejects; week-2 mini-review is real | §6.4 |
| 12 | Walk | Form with minutes or steps **of this walk** (not steps of the day), entered by hand in the MVP; sensors and watches later. Levels: 1 = 20 min × 5, 2 = 30 min × 5 (default), 3 = 40–45 min × 5. **Level 3 rules C1 and C2 are pending PO decision** | §5.1, §6.8 |
| 13 | Units | Imperial by default for US devices, metric elsewhere, always editable; values stored as typed | §1.5, §12.2b |
| 14 | Experiments | No A/B tests at the start; hypotheses later from observed flows | §13 |
| 15 | Shared health check and goal | One record asked by the first block opened (Training or Food), read by the other; no double questions | §4.2, §4.5, §6.0, §7.0, §12.2b |
| 16 | Emergency numbers | By region, never fixed to Colombia: US 911 and 988 (to verify), Colombia 123, elsewhere local | §6.3, safety-guardrails.md §2 |
| 17 | Week structure and walk goal | **Proposed by Training Coach; confirmed by PO 2026-11-11** (including the split of the 5-day walk goal into full and optional short walks). Four day kinds (`strength`, `complementary`, `walk`, `rest`); a 7-day week with exactly 1 real rest day; "days" in the mini-onboarding = strength days only (2–4), the plan adds complementary days, walks and the rest day; walk goal of 5 walk days per week with optional short walks on strength days; rest by band on complementary and walk days; count-up copy with no guilt; fallback "3 strength + 2 complementary" when equipment cannot cover 4 strength days | §5.1, §6.0, §6.0.1, §6.2, §6.8 |
| 18 | Date of birth (PO, 2026-11-11, option B of Agent 17) | The UI asks the **full date of birth**, uses it **once** to confirm 18+ (under 18 → Blocked), and **does not store it**. The server keeps only `birth_year` and `age_confirmed_at`. Age bands are derived from the birth year | §4.1, §9.2, §12.2b |
| 19 | Test cohort and platform (PO, 2026-11-11) | The test with real clients **stays in Colombia** (A-022). The US cohort is **descriptive only**. Imperial units, US example foods and US emergency numbers are a **design target**, not the initial cohort. **No iOS platform decision now** | §1.5, §6.3, §7.2 |

**Pending PO decision (conflicts raised by `nutrition-coach`; the conservative option applies until the founder decides):**

- **C1.** Walk level 3 (40–45 min × 5 days) is **not the default** in `fat_loss`: default is level 2; level 3 is the user's choice or the single change of a review window (§5.1).
- **C2.** Walk level 3 is **blocked** when `food_setup_completed` is false or there are `ed_signals`, `low_ea_signals`, `obstetric_or_lactation` or `clinical_exclusion`; with `ed_signals` also no steps targets and no compensation framing (§5.1, §6.8).

**Open questions (only the PO or the users can answer):** video or animation for technique and who produces it; whether "medical clearance" is self-declared or a document; whether the app may suggest buying equipment; the success thresholds; whether the check-in stays inside Strength for the user test; whether "prefer not to say" returns for biological sex.

**[v4] closes three of those for this cycle.** Technique video is **out** (§1.6): **"Técnica en 60 s"** is 3 text cues. Medical clearance is **self-declared** (V4-D2); the document option and **"Mi médico me dio el visto bueno"** are out. The daily check-in is the **"Registro de 30 s"** sheet (§5.5), not a step buried only inside Strength.

**Build scope:** full flow (§12.5). **[v3]** v2 is built; v3 is built in slices: onboarding and units → Training mini-onboarding and inventory → daily routine home → guided session → mesocycle closing.

**Next step:** Planning docs (PRD / TRD / schema / brief / impl-plan / QA) and the learning gate are **done**. Before Agents 12/13/14 start v3 code: finish §6.8 `rulesets/` (Training Coach), decide nutrition handoff runtime **T20** (Training + Nutrition Coaches; server refuse stands until then), close or explicitly defer open PO items in this section (C1/C2, check-in placement, clearance, thresholds), then build behind flags with gates 15/16/17 on every slice.

**[v4]** The current build sequence is `implementation-plan.md` steps 160–196, not the v3 next-step paragraph above. The founder override of 2026-12-01 covers the learning gate for v4. Agents 15, 16 and 17 still apply to code.

### 14.2 Decisions of December 2026 (v4)

Defaults from `implementation-plan.md` V4-D1…D9. Applied where the flow would otherwise keep the v3 screen.

| # | Decision | Resolution | Applied in |
| - | -------- | ---------- | ---------- |
| 20 | Promise (V4-D1) | **"Tu ruta de 4 semanas"**. No 12–16-week claim until chained cycles ship | §1.6, §4.4, §16 |
| 21 | ActiveLimited exit (V4-D2) | Limited track stays. Exit is self-declared. Not "Mi médico me dio el visto bueno". Emergency copy unchanged | §3, §4.3, §9.2 |
| 22 | Index name (V4-D3) | **"Energía de hoy"** (high / medium / low). 0–100 only behind **"¿Por qué?"**. Same ruleset | §5.5 |
| 23 | Sleep (V4-D4) | Tab becomes Progreso. Sleep is a stack screen from Progreso and Profile. Mini-onboarding removed | §2, §8, §9.2 |
| 24 | RIR words (V4-D5) | **"Ninguna" / "1 o 2" / "3 o más"** → 0 / 1 / 3. Last set only, every user | §6.3, §6.9 |
| 25 | Waist lock (V4-D6) | Same sources as weight: `food_ed`, `food_lowea`, `screening_obstetric` | §15 |
| 26 | Local day state (V4-D7) | A skipped route day is never shown as failed. Día mínimo is reversible on the device. Sync is a TRD concern (Step 162), not a screen | §5.5, §16 |
| 27 | Food situation | **"¿Dónde comes hoy?"** Casa · Fuera · Sin cocinar · Domicilio. Guides offline, es / en. No macros on Domicilio (V4-D9) | §7.4 |
| 28 | Doctor pathway | None added. PAR-Q, pain triage, F3 / F4 and regional emergency copy stay | §1.6, §4.3 |

---

## 15. Progress (Progreso) **[v4]**

**[v4]** Fourth tab. **Replaces** the Sleep tab (§2) and **replaces** the weight block on Food (§7.1, §7.3) as the place the user reads and logs body measures. Today keeps Plan del día; it does not repeat the weekly numbers.

The tab holds: entry to the weekly review, **Victorias pequeñas**, the weekly weight average, waist, and a row that opens the Sleep stack screen. Profile links here (§9.2).

### 15.1 Weekly review (flow E)

Opened from the card **"Tu semana está lista"** (Progreso, and Hoy when the week is ready). One sitting, one decision.

| Step | Screen | Rule |
| ---- | ------ | ---- |
| 1 | **"Tu semana está lista"** | One primary CTA into the review |
| 2 | **Victorias pequeñas** | At most **5**. Count up. No streaks, no **"fallaste"**, no scale, no body shape (§15.3) |
| 3 | Optional chips | Chip labels are coach content (Step 164). Skipping them changes nothing |
| 4 | Measures | **Weekly weight average** and **waist** against the expected range for the phase. Never a single day. Thin data: **"Tendencia en 2 semanas"** plus what is missing (another weigh-in, or the waist) |
| 5 | One decision | **"Seguir igual"** is the default. Any change uses the existing proposal card (§6.5) and the coach handoff (§6.4). The user does not get a queue |
| 6 | Close | **"Empezar semana N"** |

Route day 7 **is** this review, and accepting it reveals the week-2 plan (§16).

### 15.2 Waist (cintura)

- Optional. Stored with the unit the user typed (**cm** or **in**, §1.5). Unique per logical day.
- Shown as a **weekly average**, next to the weekly weight average. Never as today's number alone.
- **[v4] same lock as weight** (V4-D6): `food_ed`, `food_lowea`, `screening_obstetric`. While any of those is set, Progreso shows **no weight and no waist**. The fields are absent, not masked with a lock icon that hints at a number.
- Copy stays on the trend: **"Mira tu promedio de la semana, no el peso de hoy."** Honest pace, when a rate is allowed: **"0,5–1 kg por semana es buen ritmo; algunas semanas no verás cambio y es normal."**

### 15.3 Victorias pequeñas

- At most **5** per review. Kinds (ruleset, not invented in the UI): sessions done, protein meals, reps or load up, walk days.
- **Count up.** A missed week is not a broken streak and the word **"fallaste"** is not used. The next week starts clean (§6.1: missed sessions are not stacked).
- Wins do not mention the scale or the body. Not **"abdomen plano"**, not **"flacidez"**.
- **The lock hides measures only.** With `food_ed`, `food_lowea` or `screening_obstetric`, wins are still shown. The event sequence does not change to mark the branch; analytics stay events without health values. Measurement-kept-to-week-4 is not computed on the eating-disorder or low-energy-availability branches (§1.6).

### 15.4 Empty states

| State | What Progreso shows |
| ----- | ------------------- |
| No wins yet | A calm empty line and the next small action. No guilt |
| Fewer than 2 weekly averages | **"Tendencia en 2 semanas"** and what is missing. No invented trend |
| Measures locked | Wins and the Sleep row only |
| Offline | The last snapshot. Logging waist and weight still works on device |

---

## 16. Seven-day start route ("Tu ruta de 7 días") **[v4]**

**[v4] replaces the plan reveal** (§4.4). For a new account it is also the first week in place of the Training wizard (§6.0), the first-open Food order (§7.0) and the Sleep mini-onboarding (§8). One path, resumable, offline. Header on Hoy: **"Día N de 7"** inside **"Tu ruta de 7 días"**. `RouteProgress` is one sentence for screen readers, for example **"Día 3 de 7, 2 completados"**. A skipped day is **never** shown as failed (V4-D7). Plan del día still has **≤ 3 items and exactly one primary CTA** (US-1). D1's three pieces fit that cap; the primary CTA is the first one not done.

| Day | Tasks (one primary CTA) | Notes |
| --- | ----------------------- | ----- |
| **D1** | Baseline weight + waist · 10-min walk · **"Arma tu plato"** | Weight and waist follow §15. If the lock is already on from F3 / F4, D1 does not ask for them. The 10-min walk is this day's task (the same length as the minimum-day walk, §5.5). It does not change the walk level (§5.1). **"Arma tu plato"** is a guide (§7.4) |
| **D2** | First short session at home | §6.9 if the user chose **"Estoy empezando"**. Place default from §4.6: body + chair |
| **D3** | **"Comer fuera / Cero cocina"** | Guide. Selector may already be **"Fuera"** or **"Sin cocinar"** |
| **D4** | Session + the worded effort question | Content piece **"RIR sin calculadora"** (Step 164). On screen the question is **"¿Cuántas más podías hacer?"** (§6.9). A beginner screen does not show the string "RIR" |
| **D5** | Introduce **Día mínimo** | The §5.5 sheet. Using it today counts as a complete day |
| **D6** | **"Protocolo viernes–domingo"** | Guide. Content, not a new plan type |
| **D7** | First weekly review → week-2 plan | §15.1. This is the D7 activation the north star reads (§1.6). The review does not compute a 12-week promise |

After D7 the header **"Día N de 7"** leaves Hoy. The promise line that remains is **"Tu ruta de 4 semanas"**. Week 2 uses Plan del día (§5.5) without the route chrome.

The route does not include a Sleep setup. It does not include an exact-weight inventory. It does not include a doctor step.
