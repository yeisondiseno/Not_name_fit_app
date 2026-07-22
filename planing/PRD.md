# PRD — Not_name_fit_app

**Product Requirements Document (MVP)**

| Field | Value |
| ----- | ----- |
| **Product** | Not_name_fit_app — Recovery and body composition coach for Latin America |
| **Date** | July 22, 2026 |
| **Author / role** | Digital Project CEO (product methodology) |
| **Based on** | `investigation/01_reporte_investigacion.md`, `investigation/02_plan_de_negocios.md` |
| **Roadmap phase** | MVP (months 2–6) |
| **Repo status** | Greenfield (no code; research only) |

> **Agent scope note:** the `digital-project-ceo.md` agent is written for a different product (CotizaMe, a B2B quotations SaaS). Here we reuse only its **role, methodology, and output template**, applied to Not_name_fit_app.

---

## 1. Purpose and problem

- **Problem:** fatigue accumulates silently. People train, sleep poorly, and eat without adjusting; they don't notice the overload until they hit a plateau, an injury, or burnout. Almost no app **closes the loop** sleep → recovery → training → nutrition; they stop at data dashboards without translating them into a **clear decision**.
- **Primary user:** adults 25–45 in Colombia who train consistently (strength or recreational sport, neither absolute beginners nor elite), who have already experienced plateaus/overtraining, on a **mid-range Android phone** and without dependence on expensive wearables.
- **Usage moment:** daily, in under 30 seconds (morning/evening check-in + occasional coach query).
- **Why now:** a real gap in **Spanish / low bandwidth / LatAm**, an underserved market ignored by the giants (Noom, MyFitnessPal, Fitbod) optimized for the U.S., English, and premium wearables.
- **User ROI:** an actionable daily decision ("push hard today / rest today") that prevents injuries and plateaus.

---

## 2. Hypothesis and success

- **Product thesis:** *a Spanish-language coach that translates body signals (sleep + load + check-in) into a daily recovery index with a clear recommendation achieves above-industry retention for the Latin American user.*
- **Testable hypothesis (MVP):** if we deliver an actionable daily recovery index with low friction, ≥50% of beta users will remain active at 30 days (vs. the sector's typical 50–60% churn at 3 months).

### Success metrics (closed beta, 100–300 users)

| Metric | MVP target |
| ------ | ---------- |
| **North star** | Days with completed check-in + index viewed, per user/week ≥ 4 |
| D30 retention | ≥ 50% |
| D90 retention | ≥ 40% |
| Daily check-in adherence | ≥ 60% of active days |
| Perceived index accuracy (survey) | ≥ 4/5 |
| Beta NPS | > 40 |

- **Monetization:** **out of scope for the MVP.** The beta is free; the goal is to validate retention and value, not revenue. Paywall/freemium is designed in Phase 2.

---

## 3. Increment scope (MVP — NOW)

### 3.1 Includes

1. **Onboarding + baseline:** simple sign-up, basic data (age, biological sex optional, goal, activity level), capture of sleep baseline and availability to train.
2. **Sleep logging (manual):** hours slept and perceived quality.
3. **Workout logging (quick):** type, duration, and perceived intensity (RPE 1–10).
4. **Daily ~15 s check-in:** energy, mood, and muscle soreness (short scales).
5. **Daily recovery index (rules engine):** 0–100 number + actionable label + a one-sentence explanation, in natural language in the user's locale (Spanish or English).
6. **AI conversational coach (with message cap):** chat grounded in the user's data and answered in the user's language (Spanish or English), with a daily message limit (cost control and the basis for the future paywall).
7. **Simple history:** view of the last 7–14 days of index and adherence.
8. **Basic proactive notifications:** check-in reminder and alert when the index suggests rest or pushing harder.

### 3.2 Explicitly out of scope (MVP)

- Food logging by photo/voice and **body fat estimation by photo** → Phase 2.
- Integrations with **Google Fit / Health Connect / Apple Health** → Phase 2 (the MVP is **manual logging only**).
- **iOS** (the React Native architecture enables it, but it is not published in the MVP).
- **Paywall / subscriptions / payments** → Phase 2.
- Multi-country (the MVP launches in **Colombia** only), advanced analytics, long longitudinal trends, B2B, GLP-1 segment, wearable integration, community/challenges.

### 3.3 Dependency on prior phase

- **Phase 0 (validation):** Spanish landing page + waitlist + 30–50 interviews. Assumed started/in progress; the MVP recruits its beta from that list.

---

## 4. Functional requirements (minimum)

### 4.1 Onboarding and account

1. Sign-up with email or phone (simple verification) and persistent session.
2. Initial questionnaire (≤ 6 screens) that defines the **baseline** of target sleep, training days, and primary goal.
3. The user can edit their baseline data from settings.

### 4.2 Daily logging

1. **Sleep:** the user enters hours slept and quality (1–5). One tap for "same as yesterday."
2. **Workout:** selection of type (strength, cardio, sport, other), duration, and **RPE 1–10**. "Didn't train today" option.
3. **Check-in:** 3 short scales (energy, mood, muscle soreness) completable in ~15 s.
4. All logs are **editable** the same day and offline-first (they sync on reconnect).

### 4.3 Recovery index (rules engine)

1. A **0–100** value is computed by combining, with configurable weights:
   - Sleep (hours vs. baseline + quality).
   - Recent training load (RPE × duration, 3–7 day window).
   - Check-in (energy, mood, soreness).
2. It is translated into **one of three bands** with a clear recommendation:
   - **Green ("push hard today")**, **Yellow ("moderate load / listen to your body")**, **Red ("rest today or light session")**.
3. It shows **a one-sentence explanation** ("you've had 3 nights below your baseline sleep").
4. **Honesty about uncertainty:** if data is missing, the index is shown as a low-confidence estimate, not an exact number.
5. The weights and thresholds logic lives in configuration (to iterate without releases).

### 4.4 AI conversational coach (hybrid, capped)

1. Chat in the user's language (Spanish or English) that receives a free-form question and answers **grounded in the user's data** (today's index, sleep trend, latest workouts).
2. **Daily message cap** (configurable parameter, e.g. 5/day) — when reached, a message is shown explaining the limit (basis for the future upsell).
3. The index and base recommendations **do not depend on the LLM**: if the chat fails or there is no network, the user still receives their rules-based index.
4. **Safeguards:** the coach does not provide medical diagnosis; in the presence of acute pain/injury signals it recommends consulting a professional; non-aversive language; it does not reinforce extreme goals.

### 4.5 History and notifications

1. View of the **last 7–14 days**: daily index, check-in adherence, simple summary.
2. Daily check-in reminder notification (configurable time).
3. Proactive notification when the index crosses into red (rest suggestion) or into green after several days of load.

---

## 5. Non-functional requirements (relevant)

- **Platform:** Android (minimum target mid-range, Android 9+). Code in **React Native**, architecture ready for iOS without a rewrite.
- **Language:** Spanish (es-CO) **and English (en) from day 1** — both locales fully translated and shipped in the MVP, with device-language detection and an in-app language switch. i18n structure ready for more locales beyond these two.
- **Low bandwidth / offline-first:** logging and index work without a connection; deferred sync. The AI chat is the only feature requiring the network.
- **Performance:** cold start < 3 s on mid-range; index computation instantaneous (local).
- **Controlled AI cost:** message cap + compact prompts; bounded per-user budget.
- **Privacy:** health data handled with explicit consent; no body photos in the MVP (deferred with body fat estimation); clear data policy in both Spanish and English.
- **Well-being:** copy reviewed for non-aversive language; healthy ranges; no reinforcement of extreme goals.
- **Accessibility:** adequate touch sizes, AA contrast, legible text.

---

## 6. Dependencies and data

### 6.1 Frontend (`front/` proposed)

- **React Native** (Expo managed workflow, per the TRD), tab navigation: Today (index + check-in), Log, Coach, History, Settings.
- Local storage (offline-first) + sync layer.
- i18n with namespaces (`onboarding`, `daily`, `coach`, `history`, `settings`), with `es` and `en` locales bundled from launch.

### 6.2 Backend (`back/` proposed)

- API for: auth, profile/baseline, logs (sleep, workout, check-in), index computation/persistence, AI coach proxy (to hide the LLM key and enforce the message cap). Stack chosen in the TRD: **FastAPI (Python)**, hexagonal modular monolith.
- **Index logic** runnable both locally (for offline) and on the server (source of truth): a versioned declarative ruleset evaluated by thin interpreters (TS on the client, Python on the server), kept identical via parity tests.

### 6.3 Data model (minimum entities)

- `User` (auth, profile, baseline, goal, country).
- `SleepLog` (date, hours, quality).
- `WorkoutLog` (date, type, duration, RPE).
- `DailyCheckin` (date, energy, mood, soreness).
- `RecoveryScore` (date, value 0–100, band, factors, confidence level).
- `CoachMessage` (user, role, content, timestamp, daily count).

### 6.4 External integrations

- **LLM** (provider to be decided in architecture) via backend, with usage limits.
- **Push notifications** (Expo Notifications / FCM).
- Email/SMS for account verification.
- *(Deferred to Phase 2: Health Connect, Google Fit, Apple Health.)*

### 6.5 Content

- Onboarding copy, index band messages, notification templates, and the coach's **system prompt** (tone, safety limits, use of user data) — authored in natural Spanish and English, kept in sync across both locales. The coach replies in the user's active language.

---

## 7. Assumptions and risks

### Assumptions

- A waitlist / recruitable pilots exist from Phase 0.
- The user accepts manually logging sleep and workouts for ~2 minutes/day.
- The rules-based index is "good enough" to generate perceived value without sensors.

### Risks and mitigation

| Risk | Mitigation |
| ---- | ---------- |
| Low retention (kills 95% of apps) | Proactive coaching, minimal friction, actionable daily value (not just dashboards) |
| Manual logging friction | Check-in ≤ 15 s, "same as yesterday," shortcuts; measure real logging time |
| Index accuracy hard to validate | Robust signals (sleep+RPE+check-in), honesty about uncertainty, iterate weights with beta data |
| AI chat cost/latency | Message cap, compact prompts, graceful degradation (index works without AI) |
| Unsafe coach answers on health | System prompt with safeguards, disclaimers, refer to a professional on acute pain |
| Scope creep toward an "all-in-one app" | Anchor each increment to this phase; photo/nutrition/composition are Phase 2 |

### Deferred decisions (decide after the beta)

- Final LLM provider and per-user budget.
- Final index thresholds/weights (calibrate with real data).
- Paywall structure and tiers (Phase 2).

---

## 8. Recommended work order (vertical slices)

Each slice closes a value loop; don't build isolated screens.

1. **Slice 1 — Logging + local index.** Minimal onboarding → log sleep/workout/check-in → rules-based index visible in "Today." *Validates the core value without AI or a complex backend.*
2. **Slice 2 — Persistence + history + notifications.** Logs backend, offline-first sync, 7–14 day history view, daily reminder.
3. **Slice 3 — AI coach with cap.** LLM proxy on the backend, chat grounded in data, message limit, safeguards.
4. **Slice 4 — End-to-end beta.** Recruit 100–300 users in Colombia, measure retention/adherence, iterate index weights.

**Suggested handoff:** `architect` (API contracts, index engine, offline layer, AI proxy) → `frontend` (React Native, flows) → `01-brand-strategist`/design (naming, tone, UI) → content/copy in Spanish and English.

---

## 9. Acceptance criteria (testable)

- [ ] A new user completes onboarding in ≤ 6 screens and ends with a saved baseline.
- [ ] The user logs sleep, workout, and check-in for the day in < 30 s total.
- [ ] The recovery index is computed and shown (0–100 + band + sentence) **offline**.
- [ ] With insufficient data, the index is shown as "low confidence," not an exact number.
- [ ] The app is fully usable in both Spanish and English, following the device language with an in-app switch.
- [ ] The AI coach answers in the user's active language (Spanish or English) using the user's real data and respects the daily message cap.
- [ ] If the AI chat fails or there is no network, the index and base recommendations remain available.
- [ ] The history correctly shows the last 7–14 days of index and adherence.
- [ ] A daily check-in reminder is sent at the configured time.
- [ ] Logs created offline sync without duplicates on reconnect.
- [ ] There are no payment screens or body photo capture in the MVP.

---

## 10. Next step

**Handoff to architecture:** define the API contracts, the index engine (rules + versioned weights, runnable locally and on the server), and the offline-first layer, starting with **Slice 1**. In parallel, finalize the coach's **system prompt** and safeguards.
