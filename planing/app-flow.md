# App Flow — Not_name_fit_app

**User flow (MVP)**

| Field             | Value                                                                                                                                                 |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Product**       | Not_name_fit_app — Recovery and body composition coach for LatAm                                                                                      |
| **Date**          | July 22, 2026                                                                                                                                         |
| **Author / role** | Digital Project CEO (product methodology) + UI/UX                                                                                                     |
| **Based on**      | `planing/PRD.md`, `planing/TRD.md`, `investigation/01_reporte_investigacion.md`, `investigation/02_plan_de_negocios.md`, `.claude/agents/05-ui-ux.md` |
| **Roadmap phase** | MVP (months 2–6), Android, closed beta 100–300 users in Colombia                                                                                      |

> **Document objective:** describe the app's **user flow**: states (unauthenticated / onboarding / authenticated), a **registration with the least possible friction**, and a navigation based on **3 main pillars for the logged-in user — Sleep, Exercise, and Nutrition —**, each with its own submenus, without losing sight of the fact that the product's **core value is the recovery index** (the daily decision "push hard today / rest today").

---

## 1. Flow design principles (inherited from the research)

Every flow decision is anchored to these principles (research §4, §6; PRD §5; UI/UX):

1. **Minimum friction > completeness.** Log sleep + workout + check-in in **< 30 s/day**. Users who spend >10 min/day logging are 3× more likely to quit (research §4.3). Every screen justifies its existence.
2. **Ask for the minimum, defer the rest.** Registration asks only for the essentials to get started; additional data is requested **later in Profile**, progressively and optionally.
3. **Offline-first.** Logging, index, and history work without a network; only the AI coach requires a connection (TRD §8).
4. **Proactive, not reactive, coaching.** The app **translates signals into a decision**, not just shows dashboards (business plan §2).
5. **Honesty about uncertainty.** If data is missing, the index is shown as a low-confidence estimate, never as an exact number (PRD §4.3.4).
6. **Spanish-first + well-being.** Non-aversive copy, healthy ranges, no reinforcement of extreme goals; es-CO and en from day 1 (PRD §5).
7. **Accessibility.** Touch targets ≥ 44×44, AA contrast, legible text (UI/UX §a11y).

---

## 2. Reconciliation with the PRD/TRD (named conflicts)

Your request introduces two changes relative to what is documented. They are resolved as follows:

| Topic          | What is documented (PRD/TRD)                    | Your request                                            | Resolution in this flow                                                                                                                                                                                                                                                    |
| -------------- | ----------------------------------------------- | ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Navigation** | Tabs `Today · Log · Coach · History · Settings` | **3 pillars**: Sleep, Exercise, Nutrition with submenus | The **3 pillars are the heart** of the navigation. **"Today"** is kept as the _home_ showing the **recovery index** (north star) and giving access to the **Coach**, plus **"Profile"**. Logging no longer lives in a separate "Log" tab: each pillar has its own logging. |
| **Nutrition**  | Food logging (photo/voice) is **Phase 2**       | Nutrition as a base pillar                              | Nutrition is included as a pillar from the MVP, but in a **lightweight version**: adherence check-in + hydration (no photo, no calorie counting). Photo/voice logging remains Phase 2. This respects the 3 pillars without breaking the MVP scope.                         |

> **Why "Today" still exists:** the PRD's north star is "days with a completed check-in + index viewed." If the 3 pillars were the only thing, the user would have no single place to see **the day's decision**. "Today" is that summary screen that closes the sleep→exercise→nutrition loop into a single actionable number.

---

## 3. Navigation map (high level)

```mermaid
graph TD
    Start([Open app]) --> Auth{Active session?}
    Auth -- No --> Welcome[Welcome]
    Welcome --> Login[Log in]
    Welcome --> Register[Minimal registration]
    Register --> Onboard[Essential onboarding<br/>2–3 steps]
    Login --> Home
    Onboard --> Home

    Auth -- Yes --> Home

    subgraph App["App (logged-in user)"]
        Home["🏠 Today<br/>(recovery index + Coach)"]
        Sleep["😴 Sleep"]
        Exercise["🏋️ Exercise"]
        Nutrition["🍎 Nutrition"]
        Profile["👤 Profile"]
    end

    Home --- Sleep
    Home --- Exercise
    Home --- Nutrition
    Home --- Profile
```

**Bottom navigation (tab bar):** `Today · Sleep · Exercise · Nutrition`, with access to **Profile** from the "Today" header (avatar, top right). The **Coach** opens as a highlighted action within "Today." This keeps the **3 pillars** always one tap away, with "Today" as the anchor of the core value.

---

## 4. User states

```mermaid
stateDiagram-v2
    [*] --> Unauthenticated
    Unauthenticated --> Registering: Create account
    Unauthenticated --> Authenticated: Log in
    Registering --> EssentialOnboarding: Account verified
    EssentialOnboarding --> Authenticated: Minimal baseline ready
    EssentialOnboarding --> Authenticated: "Skip" (default baseline)
    Authenticated --> ProgressiveProfiling: Asks for more data when it adds value
    ProgressiveProfiling --> Authenticated
    Authenticated --> Unauthenticated: Log out
```

- **Unauthenticated:** only welcome, registration, and login.
- **Essential onboarding:** 2–3 steps, with a **"Skip"** option (a default baseline is assumed and refined later).
- **Authenticated:** access to the 3 pillars + Today + Profile.
- **Progressive profiling:** the app requests extra data **only when it unlocks value** (e.g. biological sex to refine the index), always skippable.

---

## 5. Registration with minimum friction

**Goal:** make creating the account and reaching value take the fewest fields and taps possible. Everything non-essential is deferred to Profile.

### 5.1 Registration flow

```mermaid
graph TD
    W[Welcome] --> R[Registration]
    R --> Field["1 single field:<br/>email or phone"]
    Field --> Verify["Verification code<br/>(email-first due to SMS cost in LatAm)"]
    Verify --> Consent["Health data consent<br/>(1 screen, clear)"]
    Consent --> Onboard[Essential onboarding]
    Onboard --> Home[🏠 Today]
```

**Registration rules (minimum viable):**

1. **A single identifier:** email **or** phone. No first name, last name, complex password, or health data at this step.
2. **Simple verification:** one-time code. **Email-first** due to SMS cost in LatAm (TRD §11, open decision). Enables a persistent session (no constant re-login).
3. **No mandatory password in the MVP:** prefer _magic link_ / code (passwordless). If a password is required by policy, keep it as the only extra field.
4. **Health data consent:** a single screen, clear language, es/en (legal requirement PRD §5, TRD §11). It is the only non-skippable "formality."
5. **No card or paywall:** the beta is free (PRD §2). There are no payment screens in the MVP.

> **Data NOT requested at registration** (requested later in Profile, optionally): name, age, biological sex, weight/height, detailed goal, country (inferred), notification preferences.

### 5.2 Essential onboarding (2–3 steps, skippable)

Only what is needed for the **recovery index** to have a baseline to start with. Each step is a card with one question and a large button; there is always a **"Skip for now."**

| Step | Question                                                          | Why it's essential                             | If skipped                     |
| ---- | ----------------------------------------------------------------- | ---------------------------------------------- | ------------------------------ |
| 1    | **What is your goal?** (recover better / perform more / maintain) | Adjusts the coach's tone and the index's focus | Default goal: "recover better" |
| 2    | **How many days a week do you train?** (0–7, quick selector)      | Sets the load expectation                      | Default: 3                     |
| 3    | **How many hours do you usually sleep?** (quick selector)         | Sleep baseline for the index                   | Default: 7 h                   |

- **A maximum of 3 screens** (the PRD allows ≤6; here we tighten it to 3 to reduce friction).
- Upon finishing (or skipping), the user **lands directly on "Today"** and can do their first check-in.
- Everything chosen here is **editable later** from Profile.

---

## 6. Anchor screen: "Today" (recovery index + Coach)

It is the _home_ on login and the closing of the 3-pillar loop.

**Content:**

- **Recovery index 0–100** with its **color band** and **one-sentence recommendation**:
  - 🟢 Green — "you can push hard today"
  - 🟡 Yellow — "moderate load / listen to your body"
  - 🔴 Red — "rest today or light session"
- **One-sentence explanation** ("you've had 3 nights below your baseline sleep").
- **Confidence:** if data is missing, it is shown as a low-confidence estimate (not an exact number).
- **Daily check-in (~15 s):** 3 short scales (energy, mood, muscle soreness) accessible from here.
- **Quick shortcuts** to log in each pillar (Sleep / Exercise / Nutrition) based on what's missing today.
- **AI Coach** (highlighted action): chat in the user's language, with a **daily message cap**. If there is no network or it fails, the index and recommendation remain available (graceful degradation).

```mermaid
graph LR
    Today[🏠 Today] --> Index[Index 0–100 + band + sentence]
    Today --> Checkin[Check-in 15 s]
    Today --> Shortcuts[Quick shortcuts to the 3 pillars]
    Today --> Coach[💬 AI Coach with daily cap]
```

---

## 7. The 3 pillars (logged-in user)

Each pillar is a section with a **main view** (log today + status) and its own **submenus**. Common pattern: enter → see today's status → log in 1–2 taps → see trend.

### 7.1 😴 Sleep

**Main view:** today's sleep (hours + quality) and comparison with your baseline.

| Submenu               | What it does                                                           | Notes                           |
| --------------------- | ---------------------------------------------------------------------- | ------------------------------- |
| **Log sleep**         | Hours slept + quality (1–5). **"Same as yesterday"** button in one tap | Editable the same day; offline  |
| **Trend**             | Last 7–14 days of hours and quality                                    | Simple reading, no heavy charts |
| **My sleep baseline** | View/edit target hours defined in onboarding                           | Feeds the index                 |
| **Reminder**          | Time of the night/morning logging prompt                               | Configurable (optional)         |

```mermaid
graph TD
    S[😴 Sleep] --> S1[Log sleep]
    S --> S2[Trend 7–14 days]
    S --> S3[My sleep baseline]
    S --> S4[Reminder]
```

### 7.2 🏋️ Exercise

**Main view:** today's workout and recent load.

| Submenu               | What it does                                                       | Notes                                              |
| --------------------- | ------------------------------------------------------------------ | -------------------------------------------------- |
| **Log workout**       | Type (strength / cardio / sport / other) + duration + **RPE 1–10** | **"Didn't train today"** button; editable; offline |
| **Workout history**   | Recent workouts with type, duration, RPE                           | Basis of recent load (3–7 day window)              |
| **Load and recovery** | How your load (RPE × duration) influences the index                | Honest, non-diagnostic explanation                 |
| **Reminder**          | Post-workout logging prompt                                        | Configurable (optional)                            |

```mermaid
graph TD
    E[🏋️ Exercise] --> E1[Log workout<br/>type · duration · RPE]
    E --> E2[Workout history]
    E --> E3[Load and recovery]
    E --> E4[Reminder]
```

### 7.3 🍎 Nutrition (lightweight MVP)

**Main view:** the day's adherence check-in (no calorie counting or photo — that is Phase 2).

| Submenu                | What it does                                                                      | Notes                                                |
| ---------------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------- |
| **Nutrition check-in** | "How did you eat today?" on a short scale (e.g. poorly / okay / well) + key meals | Low friction; feeds the index as an adherence signal |
| **Hydration**          | Quick water logging (optional)                                                    | 1 tap                                                |
| **Trend**              | Adherence over the last few days                                                  | Simple                                               |
| **Coming soon**        | Notice that photo/voice logging arrives in Phase 2                                | Manages expectations                                 |

```mermaid
graph TD
    A[🍎 Nutrition] --> A1[Adherence check-in]
    A --> A2[Hydration]
    A --> A3[Trend]
    A --> A4["Photo/voice logging<br/>(Phase 2)"]:::future
    classDef future fill:#eee,stroke:#bbb,color:#888,stroke-dasharray: 4 4;
```

> **Scope note:** in the MVP, Nutrition contributes **an adherence signal** to the index, not a full nutrition diary. This respects the pillar without falling into the "bloated dashboard" the research warns about (research §8).

---

## 8. 👤 Profile (progressive profiling)

This is where **everything not requested at registration** lives. It is offered progressively: the app may suggest completing a data point when that data **improves the index or the coach**, always skippable.

| Section               | Content                                         | When it's requested                                      |
| --------------------- | ----------------------------------------------- | -------------------------------------------------------- |
| **Basic data**        | Name (optional), age, biological sex (optional) | Suggested after several days of use, to refine the index |
| **Goal and activity** | Edit goal, training days, sleep baseline        | Always editable (defined in onboarding)                  |
| **Notifications**     | Check-in reminder, band alerts (red/green)      | Configurable                                             |
| **Language**          | es / en, with automatic device detection        | Changeable at any time                                   |
| **Privacy and data**  | View policy, export/delete account and data     | User right (TRD §11)                                     |
| **Account**           | Email/phone, log out                            | —                                                        |

> **Principle:** no Profile data blocks daily use. If the user never completes their profile, the app **keeps working** with the default onboarding values.

---

## 9. Key user flows

### 9.1 First use (registration → first value)

```mermaid
graph TD
    A[Welcome] --> B[Registration: email/phone]
    B --> C[Code verification]
    C --> D[Data consent]
    D --> E[Onboarding: goal · days · sleep]
    E --> F[🏠 Today]
    F --> G[Check-in 15 s]
    G --> H[Recovery index visible]
    H --> I{Want to know more?}
    I -- Yes --> J[💬 AI Coach]
    I -- No --> K[End of first use]
```

**Goal:** from opening the app to **seeing their first index** in the least time possible (1-field registration + 3-step skippable onboarding).

### 9.2 Recurring daily use (< 30 s)

```mermaid
graph LR
    A[Notification / opens app] --> B[🏠 Today]
    B --> C[Log sleep<br/>'same as yesterday']
    C --> D[Log workout<br/>or 'didn't train today']
    D --> E[Check-in energy/mood/soreness]
    E --> F[Updated index + recommendation]
```

The "same as yesterday" and "didn't train today" shortcuts allow closing the day in a few taps. Nutrition is an optional additional check-in.

### 9.3 Coach query

```mermaid
graph TD
    A[🏠 Today] --> B[💬 Open Coach]
    B --> C{Messages left today?}
    C -- Yes --> D[Free-form question]
    D --> E[Answer grounded in your data<br/>index, sleep, workouts]
    C -- No --> F[Limit reached message<br/>basis for the future upsell]
    B --> G{Is there a network?}
    G -- No --> H[Coach unavailable,<br/>but index still visible]
```

---

## 10. Offline behavior and notifications

- **Offline:** logging in the 3 pillars, doing the check-in, and viewing the index/history work **without a connection**; they sync on reconnect without duplicates (TRD §8). Only the Coach requires a network.
- **Notifications (PRD §4.5):**
  - Daily check-in reminder (time configurable in Profile).
  - Proactive alert when the index enters **red** (suggests rest) or returns to **green** after days of load.
  - All can be disabled by type from Profile.

---

## 11. Mapping to the PRD slices

| Slice (PRD §8)                                | What of the flow it covers                                                                                |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| **1 — Logging + local index**                 | Minimal registration → 3-step onboarding → Sleep/Exercise pillars + check-in → "Today" with offline index |
| **2 — Persistence + history + notifications** | Trends in each pillar, sync, reminders, and band alerts                                                   |
| **3 — AI coach with cap**                     | Coach action in "Today", grounding with data, daily limit, degradation                                    |
| **4 — End-to-end beta**                       | Nutrition pillar (lightweight), progressive profiling, adherence/retention metrics                        |

---

## 12. Open decisions and next step

**Open decisions (resolve in implementation / beta):**

1. **Passwordless vs. password** at registration — preference for magic link/code; confirm with the verification provider (TRD §11, §18.3).
2. **Nutrition in the index:** how much weight the adherence signal carries relative to sleep and load — calibrate with beta data.
3. **"Today" as a tab vs. a landing screen without a tab** — validate in usability testing which one better reinforces the check-in habit.
4. **Which Profile data to suggest first** and at what moment, without creating friction.

**Next step:** handoff to **design/UI (agents 02–07)** to lay out the 5 views (Today, Sleep, Exercise, Nutrition, Profile) + the registration flow, and to **architecture/frontend** to reflect this 3-pillar navigation in the `front/app/` structure of the TRD (§4.3), adjusting the folders `today/`, `log/` → `sleep/`, `exercise/`, `nutrition/`, `profile/`.
