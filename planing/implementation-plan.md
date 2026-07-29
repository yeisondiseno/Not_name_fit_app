# Implementation Plan — Not_name_fit_app

**Exact build sequence for the MVP (architect handoff)**

| Field             | Value                                                                                                      |
| ----------------- | ---------------------------------------------------------------------------------------------------------- |
| **Product**       | Not_name_fit_app — Recovery and accumulated-fatigue coach for LatAm                                        |
| **Date**          | July 28, 2026                                                                                              |
| **Author / role** | Architecture (`architect` agent)                                                                           |
| **Based on**      | `planing/TRD.md`, `planing/PRD.md`, `planing/back-schema.md`, `planing/ui-ux-brief.md`, `planing/app-flow.md` |
| **Roadmap phase** | MVP (months 2–6), Android-only closed beta 100–300 users in Colombia                                       |
| **Repo status**   | Greenfield (no code)                                                                                       |

> **Document objective:** dictate the **exact, dependency-ordered implementation sequence** for the MVP. Each step is numbered globally; do not start a step until its **Depends on** items are complete. Work is organized into four vertical slices (PRD §8) plus a shared foundation. The recovery-index ruleset + parity contract is the critical path — lock it before any interpreter or score persistence work.

---

## 1. Guiding constraints (non-negotiable)

| Constraint | Source | Implementation rule |
| ---------- | ------ | --------------------- |
| Offline-first core value | PRD §5, TRD §8 | Logging + index work without network; only Coach requires connectivity |
| Single ruleset, two interpreters | TRD §6 | One versioned JSON in `rulesets/`; thin TS (client) + Python (server); parity tests in CI |
| Hexagonal backend | TRD §5, `back-schema.md` §2 | `infrastructure → application → domain`; domain never imports SQLAlchemy/FastAPI |
| 3-pillar navigation + Today anchor | `app-flow.md` §3 | Bottom tabs: `Today · Sleep · Exercise · Nutrition`; Profile from Today header; Coach action in Today |
| Spanish + English day 1 | PRD §5, TRD §4.2 | i18n namespaces bundled for both locales before any screen ships |
| Server is source of truth for scores | TRD §8, `back-schema.md` §1 | Client computes optimistically; backend recomputes on sync; client reconciles on pull |
| No scope creep | PRD §3.2 | No photo nutrition, wearables, iOS publish, or payments in MVP |

---

## 2. Open decisions — resolve before or during the matching step

| # | Decision | Resolve by step | Default if deferred |
| - | -------- | --------------- | ------------------- |
| 1 | WatermelonDB vs expo-sqlite | Step 12 (prototype both if needed) | WatermelonDB (TRD §4.2) |
| 2 | Supabase vs custom backend + Neon | Step 28 (before DB wiring) | Custom FastAPI + Neon |
| 3 | Verification provider (email-first) | Step 29 | Email via Resend/SES stub in dev |
| 4 | LLM provider | Step 55 | `LlmProvider` fake adapter in dev/staging |
| 5 | Initial ruleset weights/thresholds | Step 4 (v1 draft) → recalibrate at Step 63 | Sensible defaults in fixtures; tune in beta |
| 6 | Final product name | Step 17 (placeholder OK for Slice 1) | `Not_name_fit_app` placeholder |
| 7 | UUIDv7 library (app-side) | Step 28 | `gen_random_uuid()` DB fallback |

---

## 3. Dependency overview

```mermaid
graph TD
    P0[Phase 0 — Foundation & ruleset contract]
    P1[Phase 1 / Slice 1 — Local logging + offline index]
    P2[Phase 2 / Slice 2 — Backend + sync + history + notifications]
    P3[Phase 3 / Slice 3 — AI coach]
    P4[Phase 4 / Slice 4 — Beta hardening]

    P0 --> P1
    P1 --> P2
    P2 --> P3
    P2 --> P4
    P3 --> P4
```

**Critical path:** Steps 1 → 4 → 7 → 8 → 9 → 10 → 22 → 23 → 24 → 25 → 39 → 40 → 41.

**Parallelizable tracks after Step 1:**
- **Track A (ruleset):** 2–10
- **Track B (design tokens):** 17–21 (can start after Step 1; logo/name can wait)
- **Track C (CI):** 11–13 (after Step 1)

---

## Phase 0 — Repository foundation & shared contracts

**Goal:** monorepo skeleton, tooling, and the recovery-index contract that both client and server must honor before feature work.

| Step | Task | Deliverable | Depends on |
| ---- | ---- | ----------- | ---------- |
| **1** | Initialize monorepo layout | `front/`, `back/`, `rulesets/`, root `.gitignore`, README with run instructions | — |
| **2** | Define ruleset JSON schema | `rulesets/schema/recovery_ruleset.schema.json` (weights, thresholds, band_texts `es`/`en`, expressions, version semver) | 1 |
| **3** | Author ruleset v1 draft | `rulesets/recovery_ruleset.json` (`version: "1.0.0"`, draft weights/thresholds, localized band texts) | 2 |
| **4** | Create parity fixtures | `rulesets/fixtures/*.json` — inputs + ruleset → expected `{ value, band, confidence, factors }` (incl. missing-data / low-confidence cases) | 3 |
| **5** | Scaffold backend project | `back/pyproject.toml` (uv/Poetry), FastAPI app factory stub (`back/app/main.py`), `shared/` kernel (errors, result, clock) | 1 |
| **6** | Scaffold frontend project | Expo managed app in `front/`, TypeScript strict, ESLint aligned with `.claude/rules/code-patterns.mdc` | 1 |
| **7** | Implement Python ruleset interpreter | `back/app/modules/recovery/domain/interpreter.py` — pure function `compute_score(inputs, ruleset)` | 3, 4, 5 |
| **8** | Python parity tests | `back/tests/recovery/test_parity.py` — all fixtures green | 7 |
| **9** | Implement TS ruleset interpreter | `front/src/recovery/computeScore.ts` + types mirroring schema | 3, 4, 6 |
| **10** | TS parity tests | `front/src/recovery/__tests__/parity.test.ts` — same fixtures, same outputs | 9 |
| **11** | CI — backend pipeline | GitHub Actions: Ruff + mypy + pytest (incl. parity) on PR | 5, 8 |
| **12** | CI — frontend pipeline | GitHub Actions: ESLint + `tsc` + Jest (incl. parity) on PR | 6, 10 |
| **13** | CI — parity gate | Single workflow job fails if TS and Python outputs diverge on any fixture | 11, 12 |
| **14** | Docker + local dev | `docker-compose.yml` (Postgres for later), `Makefile` or scripts for `dev:front`, `dev:back` | 5 |

**Phase 0 exit gate:** parity tests green in CI; both interpreters read the same `rulesets/recovery_ruleset.json`; no feature screens yet.

---

## Phase 1 / Slice 1 — Logging + local index (no backend required)

**Goal (PRD §8 Slice 1):** a new user completes minimal onboarding, logs daily signals across the 3 pillars, and sees an offline recovery index on Today — validating core value without AI or persistence.

### 1A — Design system foundation (parallel with 1B after Step 6)

| Step | Task | Deliverable | Depends on |
| ---- | ---- | ----------- | ---------- |
| **15** | i18n bootstrap | `front/src/i18n/` — i18next + react-i18next; namespaces: `onboarding`, `today`, `sleep`, `exercise`, `nutrition`, `coach`, `profile`; **both `es` and `en` files** for each namespace | 6 |
| **16** | Locale detection + switch stub | `expo-localization` detection; Zustand or context for override (Profile wiring later) | 15 |
| **17** | Color tokens | `front/src/ui/theme/colors.ts` — light + dark semantic maps per `ui-ux-brief.md` §4; `ThemeProvider.tsx` + `useTheme()` | 6 |
| **18** | Typography + fonts | `typography.ts`, `fonts.ts`, expo-font loading; `<Text>`, `<Num>` (tabular figures) | 17 |
| **19** | Spacing & layout tokens | `spacing.ts`, `elevation.ts`; layout recipes: `ScreenScroll`, `Stack`, `Row` | 17 |
| **20** | Shared UI primitives | `Button`, `TextField`, `Card`, `Sheet`, `SegmentedControl`, `Slider`, `Skeleton`, `EmptyState`, `Banner` (incl. offline banner stub) | 17–19 |
| **21** | Product UI components (logging) | `BandPill`, `CheckinScales`, `SleepLogForm`, `WorkoutLogForm`, `NutritionCheckin`, `RecoveryIndexCard`, `PillarShortcut`, `TrendMini` (static/empty states OK) | 20, 15 |

### 1B — Local data layer & navigation

| Step | Task | Deliverable | Depends on |
| ---- | ---- | ----------- | ---------- |
| **22** | WatermelonDB decision + schema | `front/src/db/schema.ts` — tables: `users`, `sleep_logs`, `workout_logs`, `daily_checkins`, `nutrition_checkins`, `recovery_scores` (local), sync metadata; migrations v1 | 6, 12 |
| **23** | Domain models (client) | `front/src/domain/` — typed models matching TRD §15 entities + `client_id`, `updated_at` | 22 |
| **24** | Repository layer (local) | CRUD for each log type; one row per `(user_id, date)` per type; same-day edit | 23 |
| **25** | Embed + cache ruleset locally | Ship `rulesets/recovery_ruleset.json` in app bundle; load into recovery module; structure for later remote refresh | 3, 9 |
| **26** | Index computation hook | `useRecoveryIndex(date)` — gathers inputs (sleep, 3–7d load window, check-in, nutrition), calls `computeScore`, persists local `recovery_scores` | 24, 25, 9 |
| **27** | Navigation shell | React Navigation bottom tabs: **Today · Sleep · Exercise · Nutrition**; Profile modal/stack from Today header; Coach placeholder action | 6, 21 |

### 1C — Onboarding & screens (local session)

| Step | Task | Deliverable | Depends on |
| ---- | ---- | ----------- | ---------- |
| **28** | Local auth/session stub | Device-local user record (UUID `client_id` for device); secure placeholder for tokens; **no backend yet** | 22 |
| **29** | Welcome + registration UI | Single identifier field (email or phone); verification UI mocked or skipped in Slice 1 | 27, 15, 21 |
| **30** | Health-data consent screen | Non-skippable consent (`es`/`en`); stored locally | 29 |
| **31** | Essential onboarding (≤3 skippable steps) | Goal → training days → target sleep; defaults on skip; persist to local profile | 30, 24 |
| **32** | Today screen | `RecoveryIndexCard` hero + confidence state + check-in entry + pillar shortcuts + Coach button (disabled/offline message) | 26, 21, 27 |
| **33** | Sleep pillar | Main view + bottom sheet `SleepLogForm`; "Same as yesterday"; 7–14d `TrendMini` from local data | 24, 21, 27 |
| **34** | Exercise pillar | `WorkoutLogForm`; "Didn't train today" (omit log); history list; load explanation copy | 24, 21, 27 |
| **35** | Nutrition pillar | Adherence check-in (1–3 scale) + optional hydration; "Coming soon" for Phase 2 photo/voice | 24, 21, 27 |
| **36** | Daily check-in flow | 3 scales (~15 s) from Today; triggers index recompute | 26, 21, 32 |
| **37** | Profile screen (basics) | Edit goal/training days/sleep baseline; language switch; dark mode override | 16, 24, 27 |
| **38** | Optimistic index updates | After any log/check-in save → recompute + calm UI update; offline banner when no network | 26, 32 |

**Slice 1 exit gate (PRD §9):**
- [ ] Onboarding ≤3 skippable steps with defaults
- [ ] 3 pillars + Today + Profile navigation matches `app-flow.md` §3
- [ ] All log types + check-in completable in <30 s with shortcuts
- [ ] Index 0–100 + band + sentence shown **offline**
- [ ] Low-confidence state when data insufficient
- [ ] Full `es` + `en` UI

---

## Phase 2 / Slice 2 — Persistence + history + notifications

**Goal (PRD §8 Slice 2):** hexagonal backend, Postgres schema, idempotent sync, server-side index recompute, 7–14 day history, push reminders.

### 2A — Backend scaffold & schema

| Step | Task | Deliverable | Depends on |
| ---- | ---- | ----------- | ---------- |
| **39** | Backend config + DB session | `back/app/config.py`, `db/session.py`, async SQLAlchemy 2.0 + asyncpg | 5, 14 |
| **40** | Alembic setup + migration 0001 | All enums + tables per `back-schema.md` §5–§7; naming convention §10 | 39 |
| **41** | Seed ruleset v1 | Insert `ruleset_versions` row `1.0.0` active, mirroring `rulesets/recovery_ruleset.json` | 40, 3 |
| **42** | `config` module | `GET /api/v1/config/ruleset` — active ruleset + checksum | 41 |
| **43** | `auth` module — domain + ports | Entities, `UserRepository`, `TokenService`, `VerificationSender` ports | 39 |
| **44** | `auth` module — infrastructure | SQLAlchemy models (`users`, `refresh_tokens`, `verification_codes`, `consents`); JWT service; HTTP router | 40, 43 |
| **45** | Auth use cases + endpoints | `POST /auth/register`, `/verify`, `/login`, `/refresh` per `back-schema.md` §13 | 44 |
| **46** | `profile` module | `user_profiles` + `GET/PUT /profile`; create profile + `notification_preferences` on verify | 45, 40 |
| **47** | `logs` module — domain + repos | Entities + `SleepLogRepository`, etc.; upsert-by-`client_id` port signatures §9 | 40 |
| **48** | `logs` module — sync push | `POST /api/v1/sync/push` — LWW upsert, tombstones, per-table handlers | 47 |
| **49** | `recovery` module — recompute | On push: Python interpreter recomputes affected dates; upsert `recovery_scores` | 7, 48, 41 |
| **50** | `logs` module — sync pull | `GET /api/v1/sync/pull?since=` — changes by `server_updated_at`, incl. tombstones + scores | 47, 49 |
| **51** | Recovery history API | `GET /api/v1/recovery/scores?from=&to=` | 49 |
| **52** | Account deletion | `DELETE /api/v1/account` — cascade per `back-schema.md` §12 | 46 |

### 2B — Client sync & auth wiring

| Step | Task | Deliverable | Depends on |
| ---- | ---- | ----------- | ---------- |
| **53** | HTTP client + auth | `front/src/api/` — axios/fetch wrapper, JWT in `expo-secure-store`, refresh rotation | 45, 28 |
| **54** | Wire registration flow to backend | Replace Slice 1 stub: register → verify → consent → session tokens | 53, 29–31 |
| **55** | Sync engine | `front/src/sync/` — push queue, pull by cursor, exponential backoff, idempotent retries | 22, 50, 53 |
| **56** | Sync integration hooks | On reconnect/foreground: push pending → pull → reconcile local scores with server | 55, 26 |
| **57** | Remote ruleset fetch | On launch/sync: `GET /config/ruleset`; update local cache if checksum differs | 42, 25, 55 |
| **58** | Profile sync | Baseline fields sync to/from `user_profiles` | 46, 53, 37 |
| **59** | History views | 7–14 day index + adherence on Today and pillar trends; `<TrendMini>` fed from local DB post-sync | 56, 33–35 |
| **60** | Sync status UX | Banner: offline / syncing / error; calm reconciliation when server score differs | 56, 20 |

### 2C — Notifications

| Step | Task | Deliverable | Depends on |
| ---- | ---- | ----------- | ---------- |
| **61** | `notifications` module (backend) | `notification_preferences`, `push_tokens`; `GET/PUT /notifications/preferences` | 46, 40 |
| **62** | Push token registration (client) | expo-notifications + FCM; register token on login | 61, 53 |
| **63** | Reminder scheduler (backend) | Cron/worker: daily check-in reminder at user-local time | 61 |
| **64** | Band alert scheduler | Cron/worker: red-band rest suggestion; green after load streak | 49, 61 |
| **65** | Notification prefs UI | Profile section: reminder time, enable/disable by type | 61, 37 |

**Slice 2 exit gate (PRD §9):**
- [ ] Passwordless auth E2E with persistent session
- [ ] Offline logs sync without duplicates on reconnect
- [ ] Server recomputes index; client reconciles on pull
- [ ] History shows 7–14 days correctly
- [ ] Daily check-in reminder delivers at configured time

---

## Phase 3 / Slice 3 — AI coach with cap

**Goal (PRD §8 Slice 3):** LLM proxy on backend, chat grounded in user data, daily message limit, wellbeing safeguards, graceful degradation.

| Step | Task | Deliverable | Depends on |
| ---- | ---- | ----------- | ---------- |
| **66** | `coach` module — domain | `CoachMessage`, `LlmProvider` port, cap policy, prompt builder interface | 39 |
| **67** | Grounding service | Assemble compact context: today's score, band, sleep trend, recent workouts, locale | 51, 66 |
| **68** | System prompt + safeguards | Bilingual safety rules: no diagnosis, acute pain → professional, non-aversive tone (`PRD` §4.4, `ui-ux-brief` §2.4) | 66, 15 |
| **69** | `coach` persistence | `coach_messages`, `coach_usage_daily` tables + repos (`back-schema.md` §7.5) | 40, 66 |
| **70** | Cap enforcement | Atomic daily counter vs `ruleset_versions.message_cap_per_day`; localized limit message | 69, 41 |
| **71** | `LlmProvider` adapter | Concrete provider (or fake for dev); backend-only API key | 66, 70 |
| **72** | Coach HTTP endpoints | `POST /api/v1/coach/messages`, `GET /api/v1/coach/messages` | 67–71 |
| **73** | Rate limiting | Global + per-user limits on coach + auth routes | 72, 45 |
| **74** | `<CoachChat />` UI | Chat bubbles, input, cap state, loading/error | 21, 72, 53 |
| **75** | Coach screen + Today entry | Open from Today; offline fallback copy; index remains visible | 74, 32 |
| **76** | Coach i18n | All cap/limit/error strings in `es` + `en` | 15, 74 |

**Slice 3 exit gate (PRD §9):**
- [ ] Coach answers in user's active language using real user data
- [ ] Daily cap enforced with clear localized message
- [ ] Index + base recommendations work when coach/network unavailable

---

## Phase 4 / Slice 4 — End-to-end beta

**Goal (PRD §8 Slice 4):** observability, CI/CD to Play Store, beta ops, ruleset recalibration loop.

| Step | Task | Deliverable | Depends on |
| ---- | ---- | ----------- | ---------- |
| **77** | Sentry (frontend + backend) | Error tracking; no PII/health values in breadcrumbs | 6, 5 |
| **78** | Structured logging | structlog with `request_id`, `user_id` (UUID only) | 39 |
| **79** | Product analytics | PostHog or equivalent: check-in completed, index viewed, D30 events | 32 |
| **80** | EAS Build + Submit | `eas.json`, internal/closed track; Android 9+ | 6 |
| **81** | OTA updates | expo-updates channel for JS/ruleset text tweaks | 80, 57 |
| **82** | Staging environment | Neon branch + PaaS deploy (Railway/Render/Fly); env separation | 14, 40 |
| **83** | Progressive profiling prompts | Suggest optional name/age/sex after N days; skippable (`app-flow.md` §8) | 37, 79 |
| **84** | Ruleset v1.1 workflow | Admin/script: publish new `ruleset_versions`, bump checksum, parity fixtures updated | 41, 13 |
| **85** | Beta feedback loop | In-app survey hook; index accuracy prompt; NPS collection | 79 |
| **86** | Play Store closed beta | 100–300 users Colombia; crash-free sessions target | 80, 82 |
| **87** | Retention dashboard | North star: days/week with check-in + index viewed ≥4 | 79 |
| **88** | Load + security pass | k6 smoke on sync/coach; OWASP baseline; auth rate limits verified | 73, 50 |

**Slice 4 exit gate (PRD §2 metrics):**
- [ ] D30 retention ≥50% measurable
- [ ] Check-in adherence ≥60% of active days
- [ ] Crash-free >99%; cold start <3 s on mid-range Android
- [ ] Ruleset recalibration deployable without store release

---

## 4. Module build order (backend)

Within Phase 2, modules must land in this order (each module: `domain → application → infrastructure/http`):

```
shared kernel → config (ruleset) → auth → profile → logs → recovery → notifications
```

Coach (`Phase 3`) depends on: auth, profile, logs, recovery, config.

Reference: `back-schema.md` §2 folder structure, §3 module→tables map.

---

## 5. Screen build order (frontend)

Within Phase 1, assemble screens only after Steps 17–21 (design system) and Step 27 (navigation):

```
Theme + i18n → Primitives → Product components → Navigation shell
  → Welcome/Consent/Onboarding → Today → Sleep → Exercise → Nutrition → Profile
  → Check-in integration → Optimistic index
```

Reference: `ui-ux-brief.md` §10, `app-flow.md` §5–§8.

---

## 6. API endpoints build order

| Order | Endpoint | Step |
| ----- | -------- | ---- |
| 1 | `GET /config/ruleset` | 42 |
| 2 | `POST /auth/register` | 45 |
| 3 | `POST /auth/verify` | 45 |
| 4 | `POST /auth/login` | 45 |
| 5 | `POST /auth/refresh` | 45 |
| 6 | `GET/PUT /profile` | 46 |
| 7 | `POST /sync/push` | 48 |
| 8 | `GET /sync/pull` | 50 |
| 9 | `GET /recovery/scores` | 51 |
| 10 | `GET/PUT /notifications/preferences` | 61 |
| 11 | `DELETE /account` | 52 |
| 12 | `POST/GET /coach/messages` | 72 |

Reference: `TRD.md` §16, `back-schema.md` §13.

---

## 7. Testing sequence

| When | What | Step ref |
| ---- | ---- | -------- |
| Phase 0 | Ruleset parity fixtures (TS + Python) | 8, 10, 13 |
| Phase 1 | Unit: `computeScore`, local repos, form validation (Zod) | 9, 24 |
| Phase 1 | Component: `RecoveryIndexCard` states (bands, low confidence) | 21, 32 |
| Phase 2 | Integration: sync push idempotency, LWW conflict, score recompute | 48–50 |
| Phase 2 | Integration: auth flow, token refresh | 45 |
| Phase 3 | Coach cap, grounding payload, safeguard refusals | 70–72 |
| Phase 4 | E2E (Detox/Maestro): onboarding → log → index → sync | 86 |

---

## 8. What not to build in MVP

Explicitly defer (PRD §3.2):

- Photo/voice food logging, calorie/macro tracking
- Body-fat photo estimation
- Google Fit / Health Connect / Apple Health
- iOS App Store publish
- Payments / paywall
- Multi-country rollout
- Wearables, community, B2B, GLP-1 features

---

## 9. Team handoff map

| Step range | Primary owner | Reference docs |
| ---------- | ------------- | -------------- |
| 1–14 | Architect / full-stack | TRD §6, §13; `back-schema.md` §10 |
| 15–21 | Design system (Agents 03–06) | `ui-ux-brief.md` §4–§8 |
| 22–38 | Frontend | TRD §4, `app-flow.md`, `code-patterns.mdc` |
| 39–52 | Backend | `back-schema.md` full |
| 53–65 | Full-stack (sync bridge) | TRD §8, `back-schema.md` §8 |
| 66–76 | Backend + frontend | TRD §9, PRD §4.4 |
| 77–88 | DevOps / full-stack | TRD §13–§14, PRD §2 metrics |

---

## 10. Definition of done (MVP)

The MVP is complete when all four slice exit gates (§Phase 1–4) pass and the acceptance criteria in `PRD.md` §9 are satisfied end-to-end on a mid-range Android device against the staging backend, with parity tests green in CI and the closed beta cohort onboarded per Phase 4 Step 86.

**Immediate next action:** execute **Steps 1–4** (monorepo + ruleset schema + v1 JSON + parity fixtures) before any screen or API work. Everything else depends on that contract.
