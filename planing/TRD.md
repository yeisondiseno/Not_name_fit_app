# TRD — Not_name_fit_app

**Technical Requirements Document — v3 (minimal onboarding, per-block setup, guided per-set strength, daily-routine Today, units)**

| Field             | Value                                                                                                                                                                      |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Product**       | Not_name_fit_app — Recovery and body composition coach (LatAm positioning; real-client test stays in Colombia (es-CO); US clients are descriptive only / design target — imperial, English; no iOS decision; Q-V3-02 **closed**, PO 2026-11-11, A-022 deferred/descriptive) |
| **Version**       | **v3 — November 11, 2026** (supersedes v2, October 29, 2026, and v1, July 22, 2026), plus the **v4 delta — December 1, 2026 (§18)**. v2 sections stay in place as the description of what is **built**; every v3 change is in the sections marked **[v3]** and in §0.3; every v4 change is in §0.5 and §18, marked **[v4]** |
| **Author / role** | Agent 04 — Tech Architect                                                                                                                                                  |
| **Based on**      | v3: `planing/app-flow.md` **v3** (§1.4, §1.5, §4, §5.1, §6.0–§6.8, §7.0, §8, §12.2b, §13, §14.1), `planing/PRD.md` **v3** (FR-A19…A23, B17…B29, C12…C16, D09…D12, E10; NFR-12…14; superseded-ID map), `lean/learning-log.md` (entry 2026-11-11: events-only instrumentation). **[v4]** adds the v4 section of `planing/implementation-plan.md` (steps 160–196, defaults V4-D1…D9) and the 2026-12-01 founder override in `lean/learning-log.md`. Code checked for this delta: Alembic head `0014_sleep_schedule_times`, `FLAGS_VERSION = "2026-11-16.1"`, `front/src/db/schema.ts` `SCHEMA_VERSION = 14`, `rulesets/recovery_ruleset.json` `1.2.0` |
| **Authority**     | This TRD is authoritative for schema, API and client architecture. `planing/back-schema.md` is the backend data catalog and must match §6 of this document (v3: §6.8–§6.14). Where `app-flow.md` §12 / §12.2b and this TRD disagree, **this TRD wins**. `app-flow.md` §12.2b stays untouched as the **source** of the v3 data intent; §0.4 lists every place where this TRD refines or departs from it |
| **Build scope**   | Full flow A–E (PO decision). **v2 is built (slices A–E, migrations `0001`–`0006`); v3 is not built** and is delivered as seven vertical slices in `planing/implementation-plan.md` (onboarding + units → Training setup → Today routine → guided session + rules → mesocycle closing → Food and Sleep setup → hardening) |
| **Gate status**   | Learning gate **covered** by the 2026-10-29 override with six conditions (Agent 24, 2026-11-11; no new experiment ID, no A/B, thresholds untouched; instrumentation is **events only**, §10.5). **[v4]** The founder override of 2026-12-01 covers the v4 build: build now, validate in production. No pre-registered experiment card. Security gates (Agents 16, 17) and accessibility (Agent 15) are **not** overridden and apply to every v3 and v4 slice |
| **Planning-only note** | This document contains **no code, no migration scripts and no ruleset content**. Schema is given as tables of columns, types and constraints; migrations are named and ordered but not written (§6.8) |

---

## 0. Changelog

> Order of this section: the newest revision comes first (§0.5 v3 → v4, §0.3 v2 → v3, §0.4 departures from app-flow), then §0.1 (v1 → v2) and §0.2 (history). Section numbers were kept so existing references still resolve. **[v4]** Step 162 names this delta "§15". §15 is already Risks. The delta is **§18**.

### 0.5 v3 → v4 (this revision) **[v4]**

Source: `planing/implementation-plan.md` v4 (steps 160–196) and the defaults of V4-D1…D9. **Architecture call: evolve, do not rewrite.** Same stack (Expo + SQLite, `rulesets/` with twins where a rule decides a plan or a score, FastAPI monolith, PostgreSQL). v3 text stays. Where v4 changes a v3 rule, the subsection says what it replaces.

| Area | v3 | v4 | Section |
| ---- | -- | -- | ------- |
| Today hero | Daily routine list; `nextAction` / `NextActionCard` still in the tree until Step 153 | **Plan del día**: `DayPlan`, ≤ 3 items, one primary. Step 153 waits until Step 171 | §18.2 |
| Recovery index | 0–100 hero | **"Energía de hoy"** (high / medium / low) is a label over the same band. 0–100 stays behind "¿Por qué?". Not recomputed | §18.4 |
| Hard day | `minimal` session type specified, not generated (20–25 min in the v3 copy) | Generator produces `minimal`: 3 × 2 sets, 15–20 min, supersets. **Día mínimo** counts as a complete day | §18.3 |
| Check-in | Full sheet (energy, mood, soreness) feeds the ruleset at normal confidence | Quick check-in (energy + pain yes/no) is the same ruleset at lower confidence (`1.3.0`) | §18.4 |
| Experience | `novice` / `intermediate` / `advanced` | Adds `beginner`. RIR on the last set only; null RIR already accepted | §18.5 |
| Body measures | Weight, value + unit, lock on ED / low-EA / obstetric | Waist in `body_measurements`, same lock sources (V4-D6) | §18.7 |
| Navigation | Tabs include Sleep | Sleep becomes a stack screen when `v4_progress` is on (V4-D4) | §18.10 |
| Promise | Band-adjusted sessions | **"Tu ruta de 4 semanas"**. No 12–16-week claim (V4-D1) | §18.1 |
| Flags | `v3_*`, `FLAGS_VERSION` specified as `2026-11-11.1` (code is now `2026-11-16.1`) | Five `v4_*` flags, default `false`; bump to `2026-12-01.1` | §18.12 |

### 0.3 v2 → v3 (this revision) **[v3]**

| Area | v2 (built) | v3 (specified here) | Section |
| ---- | ---------- | ------------------- | ------- |
| Onboarding | Consent + 6 question screens + reveal; `onboarding_step` 0–7; variants `full` / `short` | Consent + **one data screen** (sex, **full date of birth (asked, not stored)**, weight, height, units). `onboarding_step` covers only consent and that screen; `onboarding_completed_at` is set when the data screen is saved. Variants are obsolete | §6.9, §7.13 |
| Per-block setup | None | `training_setup_completed_at`, `food_setup_completed_at`, `sleep_setup_completed_at` + one step pointer per block (server is source of truth); generic setup API and offline outbox ops | §6.9, §7.14, §9.8 |
| Age | `birth_year`; boundary-year age gate | Full date **asked** in the UI, **never stored**: exact 18+ gate on the server UTC date at input, then `birth_year` + `age_confirmed_at` only (**Option B, PO decision 2026-11-11**); approximate-age rules in §6.9.1 | §6.9.1 |
| Sex | `male / female / other / unspecified`; UI offered "prefer not to say" | UI and API accept `female` / `male` only; DB enum **unchanged** so a PO reversal needs no migration (**open, Q-V3-12**) | §6.9.1 |
| Units | kg and cm columns | `unit_system` per user (default from **device region**); weight, height, equipment weights, loads and body-weight logs stored **as typed (value + unit)**; ruleset functions take `{value, unit}` and convert with the exact factor at the end | §6.9.2, §9.9 |
| Equipment | `equipment_access` enum (3 values) | `training_place` + **equipment inventory** (one document per user, weights with their own unit); enum frozen and dropped in the contract migration | §6.10 |
| Health check | One current row, asked in onboarding | Same table, `answered_in` (`training` / `food` / legacy), asked by the first block opened; Food follow-ups live in a separate encrypted record | §6.10.2, §6.13 |
| Strength logs | `workout_logs` + optional `exercise_logs` (kg only) | **Per-set `exercise_logs` required** inside plan strength sessions: `set_type`, load + unit, reps **or** seconds, RIR, state, pain flag + area reference, real rest, substitution reason; outcome adds `partial`; place per session | §6.11 |
| Walk, complementary, rest | Not modeled | `walk_logs` (minutes **or** steps, which one was entered), `complementary_logs`, `rest_logs`; routine status derived on the client | §6.11 |
| Mesocycle | Review via `weeklyReview` + coach proposals | `plan_reviews` (week-2 and closing results, own series) + `plan_proposals.origin`; new diff ops `change_days`, `change_equipment`, `new_mesocycle`; place-change proposal | §6.12, §13.6 |
| Rulesets | recovery, screening, plan v1, anchors v1, diff v1 | New/bumped: `plan_templates.v2`, `closing.v1`, `walk_levels.v1`, `region_config.v1`, `anchors.v2` (inputs: branch flags, hidden grams), `diff.schema.v1` 1.1.0; validator in `proposals/domain/safety.py` extended | §5.1, §13.6 |
| Analytics | Onboarding funnel + 4 v1 events + `session_logged` | Allow-list extended, **events only, never values**; `region_bucket` tag; safety counts come from **server aggregates, never PostHog** | §10.5 |
| Flags | Six flags, `FLAGS_VERSION` 2026-10-29.4, all `true` in code | Seven `v3_*` flags, default **`false`**; legacy flags retired per slice | §11.3 |
| Emergency numbers | Fixed to Colombia | **Region copy keys** in `region_config.v1`; US 911 / 988 **blocked until verified**; the coach never writes a number itself | §13.7 |
| Client | SQLite v6 | SQLite v7–v11, setup stacks, guided-session stack with resumable drafts, routine list | §9.7–§9.9 |

### 0.4 Where this TRD refines or departs from `app-flow.md` §12.2b **[v3]**

TRD wins (authority row). Each item is also listed in the hand-off report.

| # | app-flow §12.2b says | This TRD | Why |
| - | -------------------- | -------- | --- |
| 1 | Per-block state = three `*_setup_completed_at` columns | Adds **three step pointers** (`training_setup_step`, `food_setup_step`, `sleep_setup_step`) | PRD FR-A20 (b) and app-flow §7.0 rule 4 require resume at the saved screen on any device |
| 2 | Full date of birth asked; only the birth year is stored (app-flow / PRD ask for a stored date) | **Departure, decided by the PO on 2026-11-11 (Option B, finding BSEC-V3-001).** The UI always asks for the **full** date; the server uses it **once** (server UTC date) to confirm 18+ and persists only **`birth_year` + `age_confirmed_at`**. **No `birth_date` column, no mirror, no backfill, no "Complete your data" screen** | Data minimization (NFR-03); `birth_year` and `age_confirmed_at` already exist from v2, so this is also the cheapest build |
| 3 | Equipment inventory "new table or JSON on the plan inputs" | **One table, one JSON document per user** (`equipment_inventories`), snapshot copied into each plan's inputs | Inventory is edited outside plan generation (Profile) and must be diffed for place changes |
| 4 | "Mesocycle closing result and its proposal" | Result in `plan_reviews`; proposal in the existing `plan_proposals` with `origin` (`coach`, `system_closing`, `system_review`, `system_place_change`); one-pending limit scoped to `origin = coach` | PRD FR-B28: closing card is a system card, not a coach proposal, and is its own metric series |
| 5 | Diff operations "change days, change equipment, new mesocycle" | Adds an optional `session_minutes` to `change_days`; reserves `set_walk_level` | The closing table can say "reduce days **or minutes**" and level 3 can be "the one change of a review window" (C1); neither has an operation in §6.8 |
| 6 | Food answers follow `health_screenings` protection | Separate `food_setups` record (encrypted); F4 stored as **trigger codes only** (no "No" rows) unless Agent 17 rules otherwise | Minimization; see §6.13 |
| 7 | Goal is "one field in `user_profiles`" | Same; written through the setup API by whichever block asks first, with the same endpoint | Single writer path |
| 8 | Walk target and week structure are plan inputs / outputs | The plan stores **`day_kinds`** (one of `strength`, `complementary`, `walk`, `rest` per ISO weekday, app-flow §12.2b) and `walk_level` (1–3). **The rules themselves (strength-days meaning of "days per week", the fixed 7-day formula, exactly one rest day, the goal of 5 walk days, short walks, rest by band, `low_ea_signals` / `ed_signals`) live only in app-flow §5.1 "Week structure and day kinds" and "Walk form and levels"** (clarified by the Training Coach on 2026-11-11); this TRD stores and wires them and does not restate their numbers (§13.5) | Avoids a second source of truth for the walk rule |

### 0.1 v1 → v2

| Area | v1 (July 2026) | v2 (this document) | Section |
| ---- | -------------- | ------------------ | ------- |
| Repo status | "Greenfield (no code)" | Describes the **actual** v1 code and the delta per slice | §2 |
| Client local DB | WatermelonDB recommended | **expo-sqlite with hand-written versioned migrations** (what the code uses). WatermelonDB dropped | §3.2, §9.4 |
| Client navigation | React Navigation, "Expo Router as alternative" | **React Navigation stays** (what the code uses). No expo-router migration in this cycle; route names are specified instead of file paths | §3.2, §9.1 |
| Backend structure | Full hexagonal (domain/application/infrastructure per module) | **Pragmatic modular monolith** as implemented: shared `db/models.py`, one router per module, pure domain functions where logic exists. Full hexagonal deferred | §3.3 |
| Auth | `register` / `login` / `verify` with `purpose` | **Single path**: `POST /auth/start` + `POST /auth/verify` (no purpose). Verify returns account state; client routes from server state only | §7.2 |
| Consent | Recorded inside `/auth/verify` before the user sees the screen | **Explicit `POST /onboarding/consent`** with policy version, locale and 18+ self-declaration | §7.3 |
| Onboarding | ≤ 3 skippable steps, local flag | **Mandatory, server-side state** (`onboarding_step`, `onboarding_completed_at`), resumable on any device, completable offline after verification | §6, §7, §9 |
| Health data | "DB-level encryption (managed provider)" | **Application-level AES-256-GCM** for health-screening answers (and later pain areas), key from settings, plus provider encryption | §8 |
| Goal enum | `recover_better / perform_more / maintain` (DB) mapped to `health / performance / fat_loss` (API) | `build_muscle / recomposition / fat_loss / health / performance` in DB and API | §6.2 |
| Analytics | "PostHog self-hosted or similar", stub no-op | **PostHog Cloud US via `posthog-react-native`**, autocapture and replay off, opaque `analytics_id`, typed allow-list | §10 |
| Revertibility | Not addressed | **Server-served feature flags per slice** with bundled defaults; safety features never behind a flag | §11 |
| Plan model, proposals, food anchors, pain areas | Not in scope | Outline data model and API for slices B–E, with ruleset layout and parity rules | §13 |
| Security | Generic | Special-category data handling, logging hygiene, authz rules, review checklist for Agents 16/17 | §14 |

### 0.2 History

| Date | Change |
| ---- | ------ |
| 2026-07-22 | v1 — MVP architecture (Slices 1–4) |
| 2026-10-29 | v2 — guided plan, mandatory onboarding, Slice A full spec, B–E outline |
| 2026-11-11 | **v3** — minimal onboarding, per-block setup, units, inventory, per-set logs, daily routine, mesocycle closing, region copy keys, analytics allow-list v3 (this document; §0.3, §0.4) |
| 2026-11-11 | **v3.1** — Agent 17 design review applied: Option B for the date of birth (PO), server-built system diffs, analytics without health state, no `DEFAULT 'CO'`, inward lb / in bounds, sync write guards, limits; findings map in §14.5 |
| 2026-12-01 | **v4** — weight-loss pivot delta (§0.5, §18): `DayPlan`, `minimal` generator, quick check-in, `beginner`, migrations `0015` / `0016`, rulesets, analytics allow-list, flags. Founder override: build now, validate in production |

> **Reading guide for v3.** Sections 1–17 keep their v2 numbering. v2 text that v3 replaces is **kept and marked `Superseded by §…`** (not deleted) so existing references from tests, security reviews and the QA checklist still resolve. New v3 material is added as subsections marked **[v3]** at the end of each parent section: rulesets §5.1, data §6.8–§6.14, API §7.13–§7.20, client §9.7–§9.10, analytics §10.5, flags §11.3, tests §12.4, slices §13.6–§13.8, security §14.4, risks T13–T24 (§15), next step §17.
>
> **[v4] Reading guide.** The weight-loss pivot is one section, **§18**, so §15 (risks) and §17 (next step) keep their numbers. Pointers at the end of §10.5, §11.3 and §17 name it. `planing/back-schema.md` §7.10 and §10.2 catalog the two migrations.

---

## 1. Technical objectives and constraints

| Requirement (PRD v2) | Technical implication |
| -------------------- | --------------------- |
| NFR-01 offline-first, incl. onboarding after code verification | Local SQLite cache + idempotent outbox for onboarding writes; plan generation, band adjustment, screening derivation and next-action rules are pure client functions |
| NFR-03 special-category health data | Explicit consent before collection; app-level encryption of answers; status-only exposure to LLM; never in analytics or logs; export and delete |
| NFR-04 analytics allow-list | Typed event union, property whitelist enforced at runtime, opaque id, no person properties |
| NFR-05 determinism and parity | Every rule used offline and on the server lives in `rulesets/` as versioned JSON with fixtures run by both Python and TS test suites |
| NFR-11 revertibility per slice | Flags served by the backend, cached on device, bundled defaults; additive migrations only; revert = flag change, no data loss |
| FR-A02 onboarding once per account | Server is source of truth; client cache is read-only between syncs, server wins |
| NFR-02 latency | Cold start < 3 s; index, band and screening derivation synchronous on device; **plan generation p95 < 150 ms** on a mid-range Android device (Slice B), reveal never shows a blocking spinner > 300 ms |
| NFR-10 Android 9+, iOS-ready | Expo managed + EAS; no Android-only native modules |

**Anti-objectives (unchanged):** microservices, wearables, payments, premature scale work. **Multi-country** stays out of scope beyond the three regions v3 defines (US, Colombia, "elsewhere" fallback, §13.7).

### 1.1 v3 requirements and their technical implication **[v3]**

| Requirement (PRD v3) | Technical implication |
| -------------------- | --------------------- |
| NFR-12 / FR-A19 units, stored as typed | Every quantity is `{value, unit}`; no kg/cm-only column is read by v3 code; conversion lives in one tested function pair (TS + Python) with the exact factor 0.45359237 and round-half-up **only at the final display or rule output** (§9.9) |
| NFR-13 / FR-A22 regional safety copy | Numbers are **copy keys** resolved from `region_config.v1`; the server never lets an LLM write a number (§13.7) |
| NFR-14 cohort tags | Super properties `app_locale`, `flow_version`, `region_bucket` (`US` / `CO` / `other`); no GPS, no health values (§10.5) |
| NFR-04 events only | Typed allow-list, enumerated values only; counts are bucketed; safety and branch counts are **backend aggregates**, not events (§10.5) |
| NFR-01 offline for every mini-onboarding, per-set logs, walk form and closing function | Generic setup outbox ops, session drafts in SQLite, closing and walk-level functions as pure client functions with Python twins (§9.8, §13.6) |
| NFR-05 parity (incl. imperial path) | New fixture directories and CI jobs per ruleset (§5.1, §12.4) |
| NFR-03 DOB stored in full | Handled as personal data with an explicit Agent 17 decision and a documented minimization alternative (§6.9.1) |
| FR-A20 server-side setup state | Step pointer and completion timestamp per block; `GET /setup` is the routing source for each block gate (§7.14) |
| FR-B22 per-set logging, resumable offline | Local `session_drafts`; logs written on finish **and** incrementally per set (§9.10) |
| FR-B28 closing as a system card | `plan_reviews` + `plan_proposals.origin`; excluded from the coach one-pending limit (§6.12) |

---

## 2. Architecture delta vs current code

> **[v3] Status note.** §2.1 and §2.2 describe the **v1 → v2** delta as it was planned. v2 is now **built** (Alembic `0001`–`0006`, SQLite schema 6, flags all `true` in code). The v3 delta against the built code is in §0.3 and in the per-slice tables of §13.6. Where §2.1 says "Replaced by v2", read "built".

### 2.1 What exists today (verified in code)

| Area | Current implementation | Notes for v2 |
| ---- | ---------------------- | ------------ |
| Backend app | FastAPI app factory `back/app/main.py`; single router `back/app/api/router.py` (all endpoints); models in `back/app/db/models.py`; services in `back/app/modules/{auth,logs,recovery,coach,notifications}` | Not hexagonal in practice. Keep the style; split routers per module (§3.3) |
| Migrations | Alembic `0001_initial` | **Dev startup also runs `Base.metadata.create_all`** in `main.py` lifespan → dev DBs without an Alembic stamp. Must be removed before `0002` (§6.1) |
| Auth | `/auth/register`, `/auth/login`, `/auth/verify` (with `purpose`), `/auth/refresh`; JWT HS256 access 30 min + hashed rotating refresh | `/auth/register` leaks existence ("Account already exists — use login"). Verify records a `health_data` consent **before** the user sees the consent screen |
| Profile | `GET/PUT /profile` with goal, training days, target sleep, locale, country; goal mapped `recover_better→health`, `perform_more→performance`, `maintain→fat_loss` | Replaced by v2 profile and onboarding endpoints |
| Logs and sync | `/sync/push`, `/sync/pull` with LWW + tombstones for 4 log tables; recompute of `recovery_scores` | Reused as-is in Slice A; extended in B–D |
| Recovery | Python interpreter + `rulesets/recovery_ruleset.json` v1.1.0 + 7 parity fixtures, TS twin in `front/src/recovery/` | Reused; band consumed by B/C, never recomputed |
| Coach | Proxy with fake LLM, cap, grounding from profile + logs | Add screening status only (Slice A), plan grounding (E) |
| Account | `DELETE /account` (hard delete, cascade) | Reused. **No export endpoint exists** → new in Slice A |
| Rate limiting | In-process sliding window (`coach/rate_limit.py`) | Adequate for one instance; note for scale |
| Front navigation | React Navigation: `RootNavigator` (Onboarding vs Main by local `onboardingComplete`), `OnboardingStack` (Welcome, Register, Verify, Consent, OnboardingSteps), `MainTabs` (Today, Sleep, Exercise, Nutrition) | Routing moves to server-derived `accountState` |
| Front local DB | expo-sqlite, `SCHEMA_VERSION = 1`, single migration batch; `users` table holds profile + `onboarding_complete` | Needs a versioned migration runner (current runner can only apply V1) |
| Front sync | `src/sync/engine.ts` push/pull + ruleset sync | Reused; onboarding uses a separate outbox (§9.4) |
| Analytics | `src/analytics/index.ts` no-op stub, `EXPO_PUBLIC_POSTHOG_KEY` read but unused | Replaced by PostHog wiring (§10) |
| CI | GitHub Actions: backend (ruff, mypy, pytest without DB), frontend, parity, Maestro | Backend CI needs a Postgres service for the new API tests (§12.1) |

### 2.2 Delta per slice

| Slice | Reused | Changed | New |
| ----- | ------ | ------- | --- |
| **A — Onboarding, screening, Profile** | JWT/refresh, verification codes, `users`, `user_profiles`, `consents`, `notification_preferences`, recovery index, sync engine, `DELETE /account`, design-system primitives, i18n | Auth (single path, no consent in verify, no enumeration); `user_profiles` (v2 columns, goal enum v2); `consents` (locale, idempotency index); `/profile` (v2 schema, PATCH); `current_user_id` (rejects deleted users); coach grounding (status only); front `RootNavigator`, `OnboardingStack`, `ConsentScreen`, `VerifyScreen`, `RegisterScreen`→`IdentifyScreen`, `ProfileScreen`, local SQLite schema v2, session store, `analytics/index.ts` | `health_screenings` (encrypted), `recurring_activities`, `users.analytics_id`; modules `onboarding`, `screening`, `profile`, `account`, `config/flags`; `shared/crypto.py`; `rulesets/screening/`; 8 onboarding screens + Blocked + Profile sub-screens; onboarding outbox; PostHog; flags |
| **B — Plan & Training** | `workout_logs` + sync skeleton, recovery band, recurring activities, profile inputs, flags | `workout_logs` gains plan columns; local per-day unique index on `workout_logs` removed; Exercise tab → Training tab | `training_plans`, `plan_sessions`, `exercise_logs`; `rulesets/plan/` templates + TS generator + Python twin; band adjustment function |
| **C — Today, check-in, Sleep** | Recovery index, check-in, sleep logs, notifications module | Today screen, check-in sheet (pain question), notification preferences (new types), tabs `Today · Training · Food · Sleep` | `pain_areas` (encrypted), next-action engine (pure TS) |
| **D — Food** | `nutrition_checkins`, profile weight/height, screening status | Nutrition tab → Food tab | `body_weight_logs`, `rulesets/nutrition/anchors` + TS/Python twins, guardrail state |
| **E — Coach proposals** | Coach proxy, cap, grounding, plan model | Grounding adds plan context; reply contract unchanged | `plan_proposals`, diff schema, server validator, decision endpoint |

### 2.3 Reversibility call (Phase 4)

`lean/lean-canvas.md` treats cycle-1 work as throwaway; the PO chose the full flow. The architect's call, per part:

| Part | Classification | Why |
| ---- | -------------- | --- |
| Consent, 18+ gate, health screening, encryption, server onboarding state, export/delete, analytics allow-list, flags | **Durable** | Compliance and safety bar for any version of the product, including segment or need pivots (experiment-card §0.2). Built to last |
| Onboarding question screens 3–7 (body, goal, week, sleep, reveal) | **Durable data, revertible UI** | Columns are additive and needed by B/D; the screens sit behind `onboarding_body_sleep` and the reveal content behind `slice_b_guided_plan` |
| Slices B–E | **Experiment-grade code paths, durable schema** | Behind per-slice flags, additive migrations, no destructive changes to v1 tables. If a slice reverts, its tables stay and stop being written |

---

## 3. Architecture overview

### 3.1 Components

```mermaid
graph TD
    subgraph Client["Mobile app (Expo / React Native)"]
        UI[Screens - React Navigation]
        Cache[(expo-sqlite: logs, profile cache, outbox)]
        Secure[(expo-secure-store: tokens, screening answers pending + cached status)]
        Rules[Pure rules: recovery index, screening, plan, next action]
        Outbox[Onboarding outbox]
        Sync[Log sync engine]
        Flags[Flags cache + bundled defaults]
        PH[PostHog SDK - allow-listed events]
        UI --> Cache
        UI --> Rules
        UI --> Outbox
        Outbox --> Secure
    end

    subgraph Backend["FastAPI modular monolith"]
        API[Routers per module + auth deps]
        Mods["auth · onboarding · screening · profile · account · logs · recovery · coach · notifications · config"]
        Crypto[shared/crypto AES-256-GCM]
        API --> Mods
        Mods --> Crypto
    end

    DB[(PostgreSQL managed)]
    LLM[(LLM provider)]
    PHC[(PostHog Cloud US)]
    Push[(Expo Push / FCM)]

    Outbox -->|HTTPS JSON| API
    Sync -->|HTTPS JSON| API
    Flags -->|GET /config/flags| API
    Mods --> DB
    Mods --> LLM
    PH --> PHC
    Mods --> Push
```

Trust boundaries: (1) device ↔ API over TLS with bearer JWT; (2) API ↔ DB inside the provider network; (3) API → LLM receives only the grounding text built server-side (status only for screening); (4) device → PostHog receives only allow-listed events with an opaque id. The backend never calls PostHog in Slice A.

### 3.2 Frontend stack (as built, v2 decisions)

| Layer | Choice | Change vs v1 TRD |
| ----- | ------ | ---------------- |
| Framework | Expo SDK 57 (managed + dev client), React Native 0.86, TypeScript strict | — |
| Navigation | `@react-navigation/native-stack` + `bottom-tabs` | v1 TRD listed Expo Router as an alternative; **not adopted**. Migrating is a separate decision with no product value in this cycle |
| UI state | Zustand | — |
| Server state | TanStack Query (profile, flags, screening status queries) | — |
| Local DB | **expo-sqlite** + versioned migration runner (§9.4) | WatermelonDB dropped |
| Secure storage | expo-secure-store (tokens; pending and cached screening data) | Adds screening data |
| Forms | React Hook Form + Zod; Zod schemas mirror server ranges (§7.10) | — |
| i18n | i18next, `es` + `en`, namespaces `onboarding`, `profile` extended | — |
| Analytics | `posthog-react-native` (§10) | New |
| File export | `expo-file-system` + `expo-sharing` for the data export file | New |

### 3.3 Backend structure (as built, v2 convention)

The code is a modular monolith with a shared model file, not the hexagonal layout drawn in TRD v1. Rewriting it to hexagonal is out of scope (cost, no user value). Convention for every new or touched module:

```
back/app/modules/<module>/
├── domain/            # pure functions and dataclasses, no SQLAlchemy/FastAPI imports (rules, derivations)
├── service.py         # use cases: take AsyncSession + validated input, return domain results
├── schemas.py         # Pydantic request/response DTOs
└── router.py          # APIRouter for the module, mounted by app/api/router.py
```

- ORM models stay in `back/app/db/models.py` (one metadata for Alembic).
- `back/app/api/router.py` keeps the existing endpoints and `include_router(...)`s the module routers. Existing `/profile` handlers move into `modules/profile/router.py`.
- Domain rules that run on both sides (screening, plan, anchors, band adjustment) live in `rulesets/` as data, with thin Python and TS evaluators and shared fixtures.

---

## 4. Recovery index engine (unchanged)

The v1 design stands: declarative ruleset `rulesets/recovery_ruleset.json` (v1.1.0), Python interpreter `back/app/modules/recovery/domain/interpreter.py`, TS interpreter `front/src/recovery/computeScore.ts`, fixtures in `rulesets/fixtures/`, CI parity job. v2 rules that touch the index:

- `target_sleep_hours` (existing column) **is** the sleep baseline set in onboarding screen 6 (5–10 h). No new column, no ruleset input change.
- The band is an **input** to plan adjustment (B), next action (C) and proposals (E). No module recomputes it.

---

## 5. Rulesets layout (all slices)

| Path | Slice | Content | Evaluators | Status |
| ---- | ----- | ------- | ---------- | ------ |
| `rulesets/recovery_ruleset.json`, `rulesets/fixtures/` | v1 | Recovery index | TS + Python | Exists. **Not moved** (both loaders reference these paths) |
| `rulesets/screening/parq7.v1.json` | A | 7 questions: ids, flag kind (`general` / `obstetric`), derivation rule | `front/src/screening/deriveStatus.ts`, `back/app/modules/screening/domain/rules.py` | New |
| `rulesets/screening/fixtures/*.json` | A | answers → `{status, flagged, requires_obstetric_clearance}` | both | New |
| `rulesets/plan/plan_templates.v1.json` | A (partial) → B | A: `mesocycle_weeks_by_status`, `split_by_days` (session name keys + minutes). B: exercise catalog, muscle tags, equipment, volume/RIR tables, band adjustment table | A: TS only (reveal summary). B: TS generator + Python twin | New |
| `rulesets/plan/fixtures/*.json` | B | inputs → plan; plan + band + pain → adjusted session; plan + diff → plan | both | B |
| `rulesets/nutrition/anchors.v1.json`, `fixtures/` | D | anchors by goal, protein g/kg, reference-weight rule, weight-rate bands | both | D |
| `rulesets/proposals/diff.schema.v1.json`, `fixtures/` | E | allowed ops, constraints | Python validator, TS `applyDiff` | E |

Governance (all files): semver `version` field; any change bumps the version and updates fixtures in the same PR; CI parity job runs every fixture directory through both evaluators. JSON content of screening and plan templates is owned by the Training Coach; schema is owned by Agent 04.

`rulesets/screening/parq7.v1.json` (normative shape):

```json
{
  "version": "parq7.v1",
  "questions": [
    { "id": "q1", "flag": "general" },
    { "id": "q2", "flag": "general" },
    { "id": "q3", "flag": "general" },
    { "id": "q4", "flag": "general" },
    { "id": "q5", "flag": "general" },
    { "id": "q6", "flag": "obstetric" },
    { "id": "q7", "flag": "general" }
  ],
  "rule": "any_true_is_limited"
}
```

Question text lives in i18n (`onboarding.json` es/en, keys `healthCheck.q1`…`q7`), never in the ruleset or the database.

### 5.1 v3 ruleset changes **[v3]**

Rulesets are **data + thin evaluators with shared fixtures** (governance above). Content is owned by the Training Coach (plan, closing, walk, region safety keys) and the Nutrition Coach (anchors, branch table); **schemas, function signatures and parity rules are owned by Agent 04** (this section). Nothing below is written yet. Every change needs: `version` bump, fixtures in the same PR, TS + Python evaluators, and a matching change in `back/app/modules/proposals/domain/safety.py` when it can affect a plan (app-flow §6.8).

| Path | Version | Change type | Evaluators | Owner of content | Slice |
| ---- | ------- | ----------- | ---------- | ---------------- | ----- |
| `rulesets/screening/parq7.v1.json` | unchanged | None. The question set and rule are identical; `answered_in` is data, not ruleset. The v2 "None of these apply" one-tap is UI only (Q-V3-13) | TS + Python | Training Coach | — |
| `rulesets/plan/plan_templates.v2.json` | `plan_templates.v2`, generator `2.0.0` | **New file** (v1 stays, because stored plans pin `template_version`; both loaders must accept both strings). Adds: 2-day blueprints (chest and back twice), `minimal` and `deload` session shapes, session-type table (normal, deload, yellow, red, minimal, limited), 4-week test mesocycle (3 load + 1 deload), exercise catalog v2 fields (below), `load_rules` (probe sets, `A_low` / `A_high`, ±10 % and 15 % thresholds, fixed-dumbbell lever ladder, unilateral default under 15 kg / ~33 lb), `rest_classes`, inventory minimums per days, pain-exclusion table | TS generator + Python twin (`generatePlan`, `adjustSession`) | Training Coach | 2, 4 |
| `rulesets/plan/closing.v1.json` | `closing.v1`, function `1.0.0` | **New.** Thresholds of the closing decision table (app-flow §6.4: 80 %, 60 %, ±1 RIR, 1.5 RIR, 30 % cut, 90 %, caps 20/24/28, +2 sets per muscle per week) and the outcome codes; evaluator `closeMesocycle(inputs) → {decision_code, params}` and `weekTwoReview(inputs)` (same function, four outcomes) | TS + Python | Training Coach | 5 |
| `rulesets/plan/walk_levels.v1.json` | `walk_levels.v1` | **New.** Inputs: chosen level, `food_setup_completed`, `ed_signals`, `low_ea_signals`, `obstetric_or_lactation`, `clinical_exclusion`, screening status, band. Output: `{offered_levels[], default_level, show_targets, show_weekly_total, weekly_goal_days, short_walks_enabled, full_walk_target, short_walk_target, counts_as_walk_day}`. **Level values, the weekly goal, short-walk targets and the "counts as a walk day" threshold are copied from app-flow §5.1 at the time of writing the file; this TRD does not restate them** (§13.5). The 7-day pattern (`day_kinds`) is produced by the generator, not by this ruleset. C1 and C2 pending PO decision: the file ships with the **conservative** option (level 2 default; level 3 hidden under every C2 condition) | TS + Python | Training Coach (+ Nutrition Coach flags) | 3 |
| `rulesets/safety/region_config.v1.json` | `region_config.v1` | **New.** Per device region: `unit_system_default`, `food_example_set` (`us` / `latam`), `emergency_key`, `crisis_key`, `copy_verified` (bool). Regions: `US`, `CO`, `default`. Keys only, never numbers (§13.7) | TS + Python | Training Coach (copy), Agent 04 (schema) | 1 |
| `rulesets/age/age_bounds.v1.json` | `age_bounds.v1` | **New (Option B).** Approximate age from `birth_year`: `age_min = Y − birth_year − 1`, `age_max = Y − birth_year`; thresholds `p1_show_if_age_min_lte: 50` and `over45_prompt_if_age_max_gte: 45`. Fixtures at 17/18, 44/45/46, 49/50/51 and the year-start edges. The 18+ gate is **not** here: it runs once on the full date at input (§6.9.1) | TS + Python | Nutrition Coach (P1 and ≥ 45 thresholds), Agent 04 (schema) | 1 |
| `rulesets/units/units.v1.json` | `units.v1` | **New.** Exact factors (`lb→kg` 0.45359237, `in→cm` 2.54, `oz→g`, `cup→ml` reference values from Nutrition Coach), rounding mode (half-up, only at the final output), accepted ranges per unit (§6.9.2), default barbell (45 lb / 20 kg), US increments **marked as an unvalidated market assumption** (Q-V3-14). Evaluators `convert(value, from, to)` and `inRange(quantity)` | TS + Python | Agent 04 (factors, ranges), Training Coach (increments) | 1 |
| `rulesets/nutrition/anchors.v2.json` | `anchors.v2` (nutrition-coach proposal, app-flow §7.0 dependencies) | `anchors.v1` stays for built Food until Slice 6. v2 adds as **inputs**: `ed_signals`, `low_ea_signals`, `bmi_under_18_5`, `clinical_exclusion` kind, `obstetric_or_lactation`, `breastfeeding`; hides grams in limited, obstetric, kidney and ED states; imperial path takes `{value, unit}` weights | TS + Python | Nutrition Coach | 6 |
| `rulesets/nutrition/food_branches.v1.json` | `food_branches.v1` | **New (proposal).** The branch table of app-flow §7.0 as data (trigger → shown / hidden / weight tracking / referral key / what Training is told) and the **referral priority** (eating signals > low EA > clinical > obstetric/lactation > limited screening) | TS + Python | Nutrition Coach | 6 |
| `rulesets/proposals/diff.schema.v1.json` | `schema_version` **1.1.0**, `validator_version` **2.0.0** | Additive ops (`change_days`, `change_equipment`, `new_mesocycle`; `set_walk_level` reserved) → minor bump; validator input changes from `equipment` enum to `inventory` + `place` → major bump of the validator | Python validator, TS `applyDiff` | Agent 04 (schema), Training Coach (limits) | 5 |
| `rulesets/schema/equipment_inventory.schema.json` | `1.0.0` | **New JSON Schema** for the inventory document (§6.10.1). Used by the backend (Pydantic mirror) and the client (Zod mirror) with literal-value tests like `limits` | TS + Python | Agent 04 | 2 |
| `rulesets/recovery_ruleset.json` | unchanged | `partial` outcome is included in the load window like `done` / `adjusted` (the load is what was actually done, `RPE × duration`); only `skipped` and `replaced` are excluded (§6.11) | TS + Python | — | 4 |

**Exercise catalog v2 fields** (app-flow §6.8; added to every entry of `plan_templates.v2` `exercise_catalog`): `equipment_required` as `{all_of: [], any_of: []}`, `load_type` (`weight` / `bodyweight` / `band`), `unit` (`kg` / `lb` / none), `unilateral`, `ladder_id` + `ladder_step`, ordered `substitutes[]`, `rest_class`, `rep_range`, `tempo`, `cue_keys` (three technique cues, i18n keys), `media_ref` (nullable; video question Q-V3-01 is open, so the field is reserved and unused). **Catalog fixes:** `pull_up` needs a bar, `dip` needs parallel bars or a bench variant, `inverted_row` needs a sturdy table or bar, so none of them is `bodyweight`-only.

**Parity fixture directories added** (each run by both evaluators in CI): `rulesets/plan/fixtures/` (new files named by `template_version`), `rulesets/plan/closing_fixtures/`, `rulesets/plan/walk_fixtures/`, `rulesets/plan/inventory_fixtures/` (feasibility per days), `rulesets/units/fixtures/` (conversion), `rulesets/safety/fixtures/` (region → keys), `rulesets/nutrition/fixtures/` (extended with branch and imperial cases), `rulesets/proposals/fixtures/` and `safety_fixtures/` (new ops).

---

## 6. Slice A — Data model (Agent 13)

### 6.1 Migration prerequisites

1. **Remove `Base.metadata.create_all` from the dev lifespan** in `back/app/main.py`. Dev, CI and prod all run `alembic upgrade head`. Existing dev DBs created by `create_all`: drop and recreate, or `alembic stamp 0001_initial` if the schema matches 0001 (it does as of this branch).
2. Keep `CREATE EXTENSION IF NOT EXISTS "pgcrypto"` (0001) — needed for `gen_random_uuid()` defaults below. pgcrypto is **not** used for encryption (§8.4).

### 6.2 Migration `0002_slice_a_onboarding` (single revision, transactional)

`revision = "0002_slice_a_onboarding"`, `down_revision = "0001_initial"`. Agent 13 translates the SQL below into Alembic ops (or `op.execute`) in this order. All statements are transactional (no `ALTER TYPE … ADD VALUE`).

```sql
-- 1. New enum types
CREATE TYPE training_experience AS ENUM ('novice', 'intermediate', 'advanced');
CREATE TYPE equipment_access    AS ENUM ('full_gym', 'home_dumbbells', 'bodyweight');
CREATE TYPE activity_kind       AS ENUM ('running', 'team_sport', 'crossfit', 'physical_job');
CREATE TYPE activity_effort     AS ENUM ('easy', 'moderate', 'hard');
CREATE TYPE screening_status    AS ENUM ('cleared', 'limited');
CREATE TYPE clearance_kind      AS ENUM ('general', 'obstetric');

-- 2. Goal enum v2 (rebuild type; mapping matches the current API mapping, so no user sees a change)
CREATE TYPE user_goal_v2 AS ENUM ('build_muscle', 'recomposition', 'fat_loss', 'health', 'performance');
ALTER TABLE user_profiles ALTER COLUMN goal DROP DEFAULT;
ALTER TABLE user_profiles ALTER COLUMN goal TYPE user_goal_v2 USING (
  CASE goal::text
    WHEN 'recover_better' THEN 'health'
    WHEN 'perform_more'   THEN 'performance'
    WHEN 'maintain'       THEN 'fat_loss'
  END
)::user_goal_v2;
DROP TYPE user_goal;
ALTER TYPE user_goal_v2 RENAME TO user_goal;
ALTER TABLE user_profiles ALTER COLUMN goal SET DEFAULT 'health';

-- 3. users: opaque analytics id (pseudonymous; unlinkable once the user row is deleted)
ALTER TABLE users ADD COLUMN analytics_id UUID NOT NULL DEFAULT gen_random_uuid();
CREATE UNIQUE INDEX uq_users_analytics_id ON users (analytics_id);

-- 4. user_profiles: v2 columns (NULL = not answered yet)
ALTER TABLE user_profiles
  ADD COLUMN onboarding_step          SMALLINT    NOT NULL DEFAULT 0,
  ADD COLUMN onboarding_completed_at  TIMESTAMPTZ,
  ADD COLUMN onboarding_variant       TEXT        NOT NULL DEFAULT 'full',
  ADD COLUMN age_confirmed_at         TIMESTAMPTZ,
  ADD COLUMN blocked_at               TIMESTAMPTZ,
  ADD COLUMN weight_kg                NUMERIC(4,1),
  ADD COLUMN height_cm                SMALLINT,
  ADD COLUMN training_experience      training_experience,
  ADD COLUMN session_minutes          SMALLINT,
  ADD COLUMN equipment                equipment_access,
  ADD COLUMN training_weekdays        SMALLINT[],
  ADD COLUMN weight_tracking_enabled  BOOLEAN     NOT NULL DEFAULT false,
  ADD CONSTRAINT ck_user_profiles_onboarding_step    CHECK (onboarding_step BETWEEN 0 AND 8),
  ADD CONSTRAINT ck_user_profiles_onboarding_variant CHECK (onboarding_variant IN ('full', 'short')),
  ADD CONSTRAINT ck_user_profiles_weight_kg          CHECK (weight_kg IS NULL OR weight_kg BETWEEN 30 AND 250),
  ADD CONSTRAINT ck_user_profiles_height_cm          CHECK (height_cm IS NULL OR height_cm BETWEEN 120 AND 230),
  ADD CONSTRAINT ck_user_profiles_session_minutes    CHECK (session_minutes IS NULL OR session_minutes IN (30, 45, 60, 75)),
  ADD CONSTRAINT ck_user_profiles_training_weekdays  CHECK (
        training_weekdays IS NULL
        OR (cardinality(training_weekdays) BETWEEN 1 AND 7
            AND training_weekdays <@ ARRAY[1,2,3,4,5,6,7]::SMALLINT[])),
  ADD CONSTRAINT ck_user_profiles_completed_needs_age CHECK (onboarding_completed_at IS NULL OR age_confirmed_at IS NOT NULL),
  ADD CONSTRAINT ck_user_profiles_blocked_not_completed CHECK (NOT (blocked_at IS NOT NULL AND onboarding_completed_at IS NOT NULL));

-- 5. consents: locale of the policy shown + idempotent insert per (user, type, version)
ALTER TABLE consents ADD COLUMN policy_locale locale_code;
CREATE UNIQUE INDEX uq_consents_user_type_version
  ON consents (user_id, type, version) WHERE revoked_at IS NULL;

-- 6. health_screenings (special-category; answers encrypted at application level, §8)
CREATE TABLE health_screenings (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                 UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  client_id               UUID NOT NULL,                 -- device-generated idempotency key
  questionnaire_version   TEXT NOT NULL,                 -- 'parq7.v1'
  status                  screening_status NOT NULL,     -- derived server-side, plaintext for gating
  answers_ciphertext      BYTEA NOT NULL,                -- AES-256-GCM envelope (§8.2)
  encryption_key_id       TEXT NOT NULL,
  answered_at             TIMESTAMPTZ NOT NULL,          -- client clock
  clearance_kind          clearance_kind,
  clearance_confirmed_at  TIMESTAMPTZ,
  superseded_at           TIMESTAMPTZ,                   -- set when a newer screening replaces this one
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT ck_health_screenings_clearance_pair
    CHECK ((clearance_kind IS NULL) = (clearance_confirmed_at IS NULL)),
  CONSTRAINT ck_health_screenings_clearance_only_limited
    CHECK (clearance_confirmed_at IS NULL OR status = 'limited')
);
CREATE UNIQUE INDEX uq_health_screenings_client  ON health_screenings (user_id, client_id);
CREATE UNIQUE INDEX uq_health_screenings_current ON health_screenings (user_id) WHERE superseded_at IS NULL;
CREATE INDEX ix_health_screenings_superseded     ON health_screenings (superseded_at) WHERE superseded_at IS NOT NULL;

-- 7. recurring_activities (sync skeleton so Slice B plan blocks can reference them)
CREATE TABLE recurring_activities (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id            UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  client_id          UUID NOT NULL,
  kind               activity_kind NOT NULL,
  weekdays           SMALLINT[] NOT NULL,
  minutes            SMALLINT NOT NULL,
  effort             activity_effort NOT NULL,
  updated_at         TIMESTAMPTZ NOT NULL,               -- client LWW
  server_updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at         TIMESTAMPTZ,
  CONSTRAINT ck_recurring_activities_weekdays CHECK (
    cardinality(weekdays) BETWEEN 1 AND 7 AND weekdays <@ ARRAY[1,2,3,4,5,6,7]::SMALLINT[]),
  CONSTRAINT ck_recurring_activities_minutes CHECK (minutes BETWEEN 10 AND 720)
);
CREATE UNIQUE INDEX uq_recurring_activities_client ON recurring_activities (user_id, client_id);
CREATE UNIQUE INDEX uq_recurring_activities_kind   ON recurring_activities (user_id, kind) WHERE deleted_at IS NULL;
CREATE INDEX ix_recurring_activities_pull          ON recurring_activities (user_id, server_updated_at);
```

**Downgrade** (reverse order): drop `recurring_activities`, `health_screenings`, the consents index and column, the profile columns/constraints, `uq_users_analytics_id` and `users.analytics_id`; rebuild `user_goal` as `('recover_better','perform_more','maintain')` with `health→recover_better`, `performance|build_muscle|recomposition→perform_more`, `fat_loss→maintain` (**lossy**, documented in the migration docstring); drop the six new enum types.

**Existing rows:** every existing profile gets `onboarding_step = 0`, `onboarding_completed_at = NULL`, so v1 users go through v2 onboarding once (the health screening is never skippable). Their goal, training days and sleep baseline pre-fill the screens.

### 6.3 Column decisions (why some requested columns are not new)

| Requested | Decision | Reason |
| --------- | -------- | ------ |
| `sex` | **Reuse `biological_sex`** (`male`, `female`, `other`, `unspecified`). API `prefer_not_to_say` ↔ DB `unspecified`. `other` is not offered in the UI | Avoids a second sex column; "answered or not" is known from `onboarding_step` |
| `days_per_week` | **Reuse `training_days_per_week`** (DB check 0–7 kept; API enforces 2–6) | Same semantics; recovery/coach code already reads it |
| `sleep_baseline_hours` | **Reuse `target_sleep_hours`** (DB check 3–14 kept; API enforces 5–10, step 0.5). API name is `sleep_baseline_hours` | It is already the ruleset baseline input; renaming would touch the recovery interpreter contract for no gain |
| `other_activities` | **Not stored as a column.** Derived from the non-deleted `recurring_activities` rows (empty set = "none") | A separate enum array would duplicate the source of truth and drift |
| Clearance | **Columns on `health_screenings`** (`clearance_kind`, `clearance_confirmed_at`) instead of a table | 1 clearance per screening; a redo creates a new screening row, so history is preserved |
| Consent record | **Existing `consents` table** + `policy_locale`; age self-declaration stored as `user_profiles.age_confirmed_at` | Append-only history already exists |
| `onboarding_variant` (added) | `'full'` or `'short'`, pinned at consent time from the `onboarding_body_sleep` flag | Lets Agent 26 split cohorts by variant when the §14 #1 fallback is used |
| `blocked_at` (added) | Set when the age gate fails | Server-side Blocked state (FR-A05) |

### 6.4 Derived values (computed on read, never stored)

```
account_state =
  'blocked'        if profile.blocked_at is not null
  'onboarding'     elif profile.onboarding_completed_at is null
  'active_limited' elif current_screening.status = 'limited' and current_screening.clearance_confirmed_at is null
  'active'         otherwise

effective_screening_status = 'cleared' if status = 'cleared' or clearance_confirmed_at is not null else 'limited'
training_status            = profile.training_experience        -- novice | intermediate | advanced
mesocycle_weeks            = {novice: 4, intermediate: 6, advanced: 8}[training_status]  -- from plan_templates
other_activities           = sorted distinct kind of recurring_activities where deleted_at is null
```

`current_screening` = the row with `superseded_at IS NULL` (unique index guarantees at most one).

### 6.5 Onboarding screen ids and step pointer

> **Superseded by §6.9 (v3) for new accounts.** v2 screens 2–7 (health check, body, goal, week, sleep, reveal) move into the block setups; v3 onboarding has only screens 0 and 1. The table below stays as the description of the built v2 flow and of the v2 path that remains reachable while `v3_onboarding_minimal` is off.

| Screen id | Screen | Written by | Required fields |
| --------- | ------ | ---------- | --------------- |
| 0 | Consent | `POST /onboarding/consent` | policy version, age self-declaration |
| 1 | About you | `PATCH /onboarding` | `birth_year`, `sex` |
| 2 | Health check | `POST /health-screenings` | 7 answers |
| 3 | Body | `PATCH /onboarding` | `weight_kg`, `height_cm` |
| 4 | Your goal | `PATCH /onboarding` | `goal`, `training_experience` |
| 5 | Your week | `PATCH /onboarding` | `days_per_week`, `session_minutes`, `equipment`, `recurring_activities` (may be empty) |
| 6 | Your sleep | `PATCH /onboarding` | `sleep_baseline_hours` |
| 7 | Your plan (reveal) | `POST /onboarding/complete` | `training_weekdays` (only when effective status is `cleared`) |

- `onboarding_step` = id of the **next screen to show** (0–7); `8` is never stored before completion (the check allows it for future use).
- The server sets `onboarding_step = max(current, next_enabled_screen_after(submitted))`; Back navigation and edits of earlier screens never lower it.
- Writes for screen `n` require `onboarding_step >= n` (no skipping ahead).
- **Variant `short`** (flag `onboarding_body_sleep = false` at consent time): screens 3 and 6 are not in `screens`; completion does not require their fields. Body and sleep are then asked from Today in week 1 (Slice C). Screens 0, 1, 2 are present in every variant.
- Progress UI "Step n of N": `N` = number of enabled question screens (6 in `full`, 4 in `short`), `n` = position of the current screen among them.

### 6.6 Retention

| Data | Retention |
| ---- | --------- |
| Current health screening | Until account deletion or redo |
| Superseded health screening | Purged **365 days** after `superseded_at` by `purge_superseded_screenings()` run from the existing `/internal/run-reminders` cron (default; Agent 17 may shorten) |
| Blocked accounts | Profile fields nulled and consents deleted at block time; the `users` row is kept only so the person can sign in and delete; **auto-purged 30 days** after `blocked_at` by the same cron |
| Export files | Never stored server-side; built per request |

### 6.7 ORM changes (`back/app/db/models.py`)

- `UserGoal` enum → `build_muscle, recomposition, fat_loss, health, performance`; default `health`.
- New `str` enums: `TrainingExperience`, `EquipmentAccess`, `ActivityKind`, `ActivityEffort`, `ScreeningStatus`, `ClearanceKind` (same PG type names as §6.2).
- `User.analytics_id: Mapped[uuid.UUID]` (server default `gen_random_uuid()`).
- `UserProfile` new columns as §6.2 (`ARRAY(SmallInteger)` for `training_weekdays`).
- New models `HealthScreening` (`answers_ciphertext: Mapped[bytes] = mapped_column(LargeBinary)`) and `RecurringActivity`.
- `Consent.policy_locale`.

### 6.8 v3 migration plan (ordered, additive, **not executed**) **[v3]**

Principles: **expand → backfill → (one release later) contract.** Every v3 revision is additive and transactional; nothing existing is dropped until the contract revision, so each slice flag can be reverted without data loss (NFR-11). Written by Agent 13 from this section; Agent 17 reviews each revision before merge. Revision names are proposals continuing the built chain (`0006_slice_e_proposals`).

| Revision | Slice | Content (details in the section shown) |
| -------- | ----- | -------------------------------------- |
| `0007_v3_profile_units_setup` | 1 | **All** new `user_profiles` columns (nullable or defaulted, so one touch of the table): `unit_system`, weight and height as value + unit, `training_place`, the three setup timestamps and step pointers, Sleep baseline columns, `country` made **nullable with no default** and `region_source` (BSEC-V3-018), derived mirrors for **weight, height and equipment only**; `body_weight_logs` value + unit (§6.9, §6.11.5). **No `birth_date` column** (Option B: `birth_year` and `age_confirmed_at` already exist). The v3 lb / in bounds are chosen to convert **inward** of the v2 CHECKs, and the mirror write is clamped, so the mirror cannot fail a save at the range edges (BSEC-V3-016, §6.9.1). Backfills of §6.8 that concern the profile |
| `0008_v3_training_setup_inventory` | 2 | `equipment_inventories`, `health_screenings.answered_in`, inventory backfill from `equipment` (§6.10) |
| `0009_v3_walk_complementary_rest` | 3 | `walk_logs`, `complementary_logs`, `rest_logs`; `plan_sessions.kind` gains `complementary`; `training_plans.walk_level` and `training_plans.day_kinds` (§6.11.3–§6.11.5, §6.12.3) |
| `0010a_v3_session_outcome_partial` | 4 | `ALTER TYPE session_outcome ADD VALUE 'partial'` **alone in its revision** (Postgres 16 allows it inside a transaction as long as the new value is not used in the same transaction; keeping it separate removes the risk) |
| `0010_v3_set_logs_session` | 4 | Per-set columns on `exercise_logs`; session columns on `workout_logs` (§6.11.1–§6.11.2) |
| `0011_v3_plan_reviews_origin` | 5 | `plan_reviews`, `plan_proposals.origin`, pending-limit index rebuilt, `training_plans.place` and `mesocycle_index` (§6.12) |
| `0012_v3_food_setup` | 6 | `food_setups` (§6.13). Sleep columns already exist from `0007` |
| `0013_v3_contract` | 7 (after one stable release) | Drops the derived mirrors and frozen v2 columns/types (`weight_kg`, `height_cm`, `equipment`, `equipment_access`, `onboarding_variant`, `exercise_logs.load_kg`, `body_weight_logs.weight_kg`); relaxes `onboarding_step` / variant checks. **Gate:** Agent 17 sign-off, no client older than the v3 build reported by `sync_metadata`, and the QA contract checklist (§12.4) |

**Downgrade policy.** Revisions `0007`–`0012` downgrade by dropping only what they added (all new columns are nullable or defaulted, so no data in v2 columns is lost). Two lossy points are documented in the docstrings: the dual-write mirrors keep v2 data usable after a downgrade, but anything entered **only** in v3 shapes (inventory weights, per-set loads in lb, walk logs, plan reviews, Food setup answers) is discarded by the downgrade. `0013` has **no downgrade** (contract); restore is from backup.

**Backfill rules (each one is a decision recorded in §15 or in the hand-off report):**

| Source (v2) | Target (v3) | Rule |
| ----------- | ----------- | ---- |
| `birth_year`, `age_confirmed_at` | (unchanged) | **Nothing to migrate (Option B).** v2 users already hold the only two age fields v3 keeps; there is no `birth_date`, no mirror, no backfill and **no "Complete your data" screen**. `birth_year` stops being a mirror and is the field |
| `country` | `country` (nullable, no default) + `region_source` | Existing rows keep their value and get `region_source = 'legacy_default'` (the v2 default was `'CO'`, not a measured region). The resolver treats a null or `legacy_default` value as **unknown** unless the live device region confirms it (BSEC-V3-018) |
| `weight_kg`, `height_cm` | `weight_value` + `weight_unit`, `height_value` + `height_unit` | `weight_unit = 'kg'`, `weight_value = weight_kg`; `height_unit = 'cm'`, `height_value = height_cm` (the users typed kg and cm, so nothing is converted) |
| (none) | `unit_system` | `metric` for every existing user (their values are in kg and cm); editable |
| `equipment` (`full_gym`) | `training_place = 'gym'`, inventory `package = 'full_gym'` | Direct |
| `equipment` (`home_dumbbells`) | `training_place = 'home'`, inventory with a dumbbell entry **with unknown weights** (`source = 'migrated_v2'`, `weights_known = false`) | **Weights cannot be invented.** The active v2 plan keeps running; the app asks for the exact weights in Profile and requires them before the next regeneration or mesocycle (**Training Coach decision**, §15 T16) |
| `equipment` (`bodyweight`) | `training_place = 'home'`, inventory with bodyweight only (`source = 'migrated_v2'`) | Chair, step, bar and table were never asked; the app asks once before the next regeneration |
| `onboarding_completed_at` (v2) | `training_setup_completed_at` | Set to the same instant **only** for users with an active plan **and** (`equipment = full_gym` **or** a complete inventory). Others stay NULL and meet the Training setup (the health check and goal already exist and are **not** re-asked) |
| `onboarding_completed_at` + variant `full` | `sleep_setup_completed_at` | Same instant (the v2 sleep baseline was asked). Variant `short` → NULL; `usual_bedtime` and `usual_wake_time` stay NULL and the baseline hours keep working |
| (none) | `food_setup_completed_at` | **NULL for everyone.** F3 and F4 were never asked; anchors, the weight-rate target and weight tracking stay hidden until F4 (FR-D02). This is a deliberate regression for current beta testers (§15 T17) |
| existing `health_screenings` row | `answered_in` | `'onboarding_v2'` (audit only; a fourth value besides `training` and `food`) |
| `onboarding_step` | unchanged for in-progress v2 onboardings | A user mid-v2-onboarding finishes on the v2 path if the flag was off at consent time, otherwise the server maps `step ≤ 1 → 1`, `step ≥ 2 → completed` **only if** all v2 required fields exist; else restart at screen 1 |
| `exercise_logs.load_kg` | `load_value` + `load_unit = 'kg'`, `load_kind = 'weight'` | Direct |
| `body_weight_logs.weight_kg` | `weight_value` + `weight_unit = 'kg'` | Direct |
| `plan_sessions`, `training_plans` | `place` | From the plan inputs snapshot (`equipment`): `gym` or `home` |
| `workout_logs.outcome` | unchanged | `partial` is new; no historical row changes |
| `goal`, `training_experience`, `recurring_activities`, `target_sleep_hours`, pain areas | unchanged | — |

**Dual-write (expand phase, reversibility).** While the contract revision is pending, the server writes the **derived** legacy mirrors from v3 inputs: `weight_kg` / `height_cm` converted with the exact factor **and clamped into the v2 range** (v3 never reads them, so a clamp never fails a save; BSEC-V3-016), and `equipment` from the inventory (`gym` → `full_gym`; home with at least one dumbbell → `home_dumbbells`; otherwise `bodyweight`). v3 code **never reads** a mirror (a lint test greps for it). Reason: a rollback of `v3_onboarding_minimal` or `v3_training_setup` must leave users whom v3 already onboarded usable by the v2 client. Cost: one extra write path and its tests. Alternative if the founder prefers no dual-write: **freeze** rollback after the first v3 account (revert = stop new v3 onboardings only).

### 6.9 v3 profile, units and setup state (migration `0007`) **[v3]**

#### 6.9.1 `user_profiles` changes

| Column | Type | Null / default | Constraint and notes |
| ------ | ---- | -------------- | -------------------- |
| ~~`birth_date`~~ | **does not exist** | — | **Not created (Option B, PO decision 2026-11-11).** The date is accepted as **API input only** on `PATCH /onboarding` and `PATCH /profile`, used once, and discarded; it is never a column, never in a log, a 422 echo, SQLite, SecureStore, navigation params, the outbox after ack, analytics, LLM grounding or export |
| `birth_year` | `SMALLINT` (exists) | NULL | **The age field.** Written from the full date at input (`year of the date`); range 1900 … current UTC year. Not a mirror, not dropped in `0013` |
| `age_confirmed_at` | `TIMESTAMPTZ` (exists) | NULL | Set to the server clock when the server confirms **18+ on the server UTC date**; the existing `ck_user_profiles_completed_needs_age` keeps requiring it for a completed onboarding |
| `biological_sex` | enum `biological_sex` (exists) | default `unspecified` | **Enum unchanged** (`male`, `female`, `other`, `unspecified`). v3 API and UI accept **only** `female` / `male`. If the PO re-adds "prefer not to say" (Q-V3-12) it is a flag (`sex_prefer_not_to_say`, default `false`) that re-opens `unspecified` in the API, with **no migration**. v2 users with `unspecified` get **no forced screen**: they edit sex in Profile, and rules that need it use the conservative treatment (P1 not shown without `female`; neutral estimate otherwise) until the Training / Nutrition Coach defines otherwise |
| `unit_system` | enum `unit_system` (`imperial`, `metric`) | NOT NULL, default `metric` | Default chosen **on the client** from `region_config.v1` for the device region and sent with the data screen. Editable any time; changing it never rewrites stored values |
| `weight_value` / `weight_unit` | `NUMERIC(6,1)` / enum `weight_unit` (`kg`, `lb`) | NULL; both or neither | `CHECK` per unit: kg 30.0–250.0, **lb 66.2–551.1** (the kg limits converted **inward**, so every accepted lb value maps inside the v2 mirror CHECK; BSEC-V3-016; Training Coach may widen later, with the mirror clamp as the safety net) |
| `height_value` / `height_unit` | `NUMERIC(5,1)` / enum `height_unit` (`cm`, `in`) | NULL; both or neither | cm 120–230, **in 48–90** (120 cm = 47.2 in and 230 cm = 90.6 in, converted inward; BSEC-V3-016). Imperial is stored as **total inches** (5 ft 10 in = 70 in): lossless for what the user types, and the ft/in split is display only |
| `weight_kg`, `height_cm` | exist | NULL | **Derived mirrors** in the expand phase; never read by v3 code; dropped in `0013` |
| `country` | `TEXT` (exists) | **Nullable, no `DEFAULT`** (the v2 `DEFAULT 'CO'` is dropped in `0007`; BSEC-V3-018) | **Semantics change:** it becomes the **device region** (ISO alpha-2 from the OS locale, **no GPS and no permission**), written by the client on first launch and updated when the device region changes; validated against the ISO 3166-1 alpha-2 list, anything else is discarded, not stored. Existing rows keep their value and get `region_source = 'legacy_default'` (new column `TEXT` check (`device`, `legacy_default`), NULL for new rows until written); a null or `legacy_default` value is **unknown** for emergency copy, units and the coach unless the live device region confirms it. It feeds export, cohort aggregates and the coach's region key. The client resolves units, example foods and emergency keys from the **live** device region, not from this column |
| `training_place` | enum `training_place` (`gym`, `home`) | NULL until Training setup | One place per plan (no mixed mode in the test, app-flow §6.6) |
| `training_setup_completed_at`, `food_setup_completed_at`, `sleep_setup_completed_at` | `TIMESTAMPTZ` | NULL | Server clock; **idempotent** (a second completion keeps the first instant). See completion rules in §6.9.3 |
| `training_setup_step`, `food_setup_step`, `sleep_setup_step` | `SMALLINT` | NOT NULL, default 0 | Id of the **next screen** to show in that block (screen ids in §7.14); never lowered by edits of earlier screens (same rule as `onboarding_step`); checked `BETWEEN 0 AND 12` |
| `onboarding_step` | `SMALLINT` (exists) | — | v3 meaning: 0 = consent, 1 = data screen, 2 = complete. The v2 check (0–8) stays until `0013` |
| `onboarding_completed_at` | exists | — | **v3: set when the data screen is saved** (FR-A02 d), not at the plan reveal |
| `onboarding_variant` | exists | — | Frozen; v3 writes `full`. Obsolete (body and sleep are no longer in onboarding). The flag `onboarding_body_sleep` is ignored once `v3_onboarding_minimal` is on |
| `goal` | enum `user_goal` (exists) | — | **Shared field**: written by whichever block asks first through the setup API (§7.14); same enum |
| `usual_bedtime`, `usual_wake_time` | `TIME` | NULL | Sleep setup (§6.13) |
| `sleep_quality_baseline` | `SMALLINT` | NULL | 1–5 |
| `weight_tracking_locked_at`, `guardrail_reason_ciphertext`, `guardrail_reason_encryption_key_id` | exist | — | **Reused** for the Food ED / low-EA / obstetric result: the trigger **code** goes into the encrypted envelope, never free text (app-flow §7.0) |

**Age-gate procedure (v3, Option B — decided).**

1. The UI **always asks for the full date of birth** (day, month, year). The client precomputes 18+ on the local date for immediate feedback; the **server wins**.
2. The server receives `birth_date` as **input only**, computes age on the **server UTC date**, and **evaluates the gate before any write** (BSEC-V3-020). Under 18: the only thing persisted is `blocked_at` (no weight, height, units, sex, `birth_year`; consent rows and `age_confirmed_at` are not written, or deleted if present); response `account_state = blocked`, HTTP 200 (as v2, §7.3). Because the gate runs before the write, a minor's data never reaches the database, its WAL or its backups.
3. 18 or older: persist **`birth_year`** (the year of the typed date) and **`age_confirmed_at = now()`**, **discard the date** (not stored, not logged, not echoed).
4. The offline outbox holds the data screen until acknowledged; the entry is **wiped on ack or on Blocked**. The date is never written to SecureStore or SQLite.
5. **Editing the date in Profile** requires typing the **full date again**; the gate re-runs; under 18 runs the block procedure after a client confirmation; otherwise `birth_year` is replaced.
6. **Exactness limits.** After the gate only the year remains. The server age bounds are, with `Y` the server UTC year and `by` the stored `birth_year`: **`age_min = Y − by − 1`** and **`age_max = Y − by`**. An adult is never wrongly blocked later (the gate already passed); a user whose year was typed in v2 keeps it.

**Approximate-age rules (conservative; implemented once in `rulesets/age/age_bounds.v1.json`, TS + Python, fixtures at the boundaries 17/18, 44/45/46, 49/50/51 and every year-start edge; §5.1):**

| Rule | Condition on the bounds | Why |
| ---- | ----------------------- | --- |
| Show the F4 **P1** (period) question | `age_min ≤ 50` (and `sex = female`, screening Q6 not Yes, app-flow §7.0) | Show when the user **might** be in range, never hide it by a ±1 year error |
| Show the **≥ 45 prompt** (re-screening, app-flow §4.3) | `age_max ≥ 45` | Same direction: when in doubt, prompt |
| Older-adult notes (if any are written) | `age_max ≥` the note's threshold | Same direction |
| The 18+ gate | Exact on the typed date at input only | Never re-evaluated from the year |

Any future rule that needs the **exact** age forces a re-ask (documented cost of Option B). The coach receives an age **band** at most, derived from the bounds, never the year.

**Minimization decision (closed).** Options A (full `birth_date`) and C (year + month) of the earlier draft are **rejected**; Option B was ruled by Agent 17 (finding BSEC-V3-001) and **decided by the PO on 2026-11-11**. Consequences applied in this TRD: no `birth_date` column, no `birth_year` mirror or backfill, no "Complete your data" screen, no `birth_date_required` error, no `birth_date` in export or grounding, T13 closed, T14 reduced to weight / height / equipment (§15).

#### 6.9.2 Quantities with units (shared rule for all tables)

- A stored quantity is **two columns** (`<name>_value` numeric, `<name>_unit` enum) or one JSON object `{"v": number, "u": "kg" | "lb" | "cm" | "in"}` inside a document. **Never a kg-only or cm-only column in v3 code.**
- Enums: `weight_unit` (`kg`, `lb`), `height_unit` (`cm`, `in`), `load_kind` (`weight`, `bodyweight`, `band`), `band_level` (`light`, `medium`, `heavy`).
- Conversion is never stored. Display and comparison call `convert()` from `units.v1` (§5.1). History is never rounded when the unit toggles: a 12 lb dumbbell stays `{12, lb}` and is shown as 5.4 kg only on screen (round half-up at the output).
- Rule functions (anchors, plan generation, walk, closing) receive quantities as `{value, unit}` and convert **inside** with the exact factor, so TS and Python agree bit for bit (fixtures, §12.4).
- The recovery index does not consume body weight or loads: **unchanged** (§4).

#### 6.9.3 Block-setup completion rules (what sets each timestamp)

| Block | Step ids (next screen) | Completion instant | Gate it controls |
| ----- | ---------------------- | ------------------ | ---------------- |
| Training | 0 health check (skipped if a current screening exists) · 1 goal (skipped if set) · 2 experience · 3 days + minutes · 4 pain or injury · 5 other activity / recurring · 6 place · 7 inventory (home only) · 8 plan reveal · 9 done | `POST /setup/training/complete` (the reveal's "Start my plan"); creates plan v1 in the same transaction when the screening is `cleared` or clearance confirmed; ActiveLimited completes without a plan (light-activity summary) | Strength is locked until set; Complementary and Walk first open it |
| Food | 0 health check (if missing) · 1 goal (if missing) · 2 F1 · 3 F2 · 4 F3 · 5 F4 · 6 F5 · 7 F6 · 8 done | **Set when F4 is saved** (the safety screens are done). F5 and F6 can follow. **Interpretation to confirm with the Nutrition Coach** (§15 T18): app-flow says "Food stays locked until F4" and "level 3 stays locked until `food_setup_completed`", which are the same moment only under this reading | Anchors, weight-rate target and weight tracking stay hidden until set; walk level 3 requires it (FR-D11) |
| Sleep | 0 baseline (bedtime, wake time, quality) · 1 done | When the baseline is saved | The index baseline; no Sleep prescription before the shared health check exists (FR-A23) |

A block's **completion never depends on another block's**, except the shared health check and goal, which are written once by whichever block asks first (`answered_in`, §6.10.2).

### 6.10 v3 Training setup data (migration `0008`) **[v3]**

#### 6.10.1 `equipment_inventories` (new, one row per user)

| Column | Type | Notes |
| ------ | ---- | ----- |
| `user_id` | `UUID` PK, FK → `users` (cascade) | One current inventory per user (history is preserved by the **snapshot** each plan stores in `inputs_snapshot`) |
| `client_id` | `UUID` | Idempotency key of the last write |
| `place` | enum `training_place` | Mirrors `user_profiles.training_place` (written together) |
| `package` | enum `equipment_package` (`full_gym`) NULL | Non-null means the gym package: implies every item below plus machines; `items` may be empty |
| `items` | `JSONB` NOT NULL | Strict document validated by `equipment_inventory.schema.json` (below). Weights each carry their **own unit** |
| `weights_known` | `BOOLEAN` default true | False only for `source = migrated_v2` rows (§6.8) |
| `source` | `TEXT` check (`user`, `migrated_v2`) | — |
| `revision` | `INTEGER` | Incremented on each write; a plan snapshot stores the revision and a content hash |
| `updated_at`, `server_updated_at`, `created_at` | `TIMESTAMPTZ` | `updated_at` is client-authored (LWW), as for profile edits |

Document shape (informative, authoritative copy is the JSON Schema):

```json
{
  "schema": "equipment_inventory.v1",
  "bodyweight": true,
  "bands": ["light", "medium"],
  "dumbbells": { "weights": [{"v": 10, "u": "lb"}, {"v": 15, "u": "lb"}], "pairs": true },
  "kettlebells": [{"v": 35, "u": "lb"}],
  "barbell": { "bar": {"v": 45, "u": "lb"}, "plates": [{"v": 2.5, "u": "lb"}, {"v": 10, "u": "lb"}] },
  "bench": true, "pull_up_bar": false, "chair_or_step": true, "sturdy_table": false
}
```

- `additionalProperties: false` everywhere; arrays bounded (≤ 20 dumbbell weights, ≤ 10 plates, ≤ 10 kettlebells); each weight 0.5–500 in its unit; each unit is `kg` or `lb`.
- The **minimum equipment per days** rule (app-flow §6.0.1) is **not** a column check: it is the pure function `inventoryFeasibility(inventory, days) → {offered_days[], low_stimulus, reason_keys[]}` in `plan_templates.v2` / `inventory_fixtures`, evaluated on both sides. The API stores any valid inventory; feasibility decides what the plan can offer.
- Inventory is **personal data, not special-category**: owner-only endpoints, no logs of its content, never in analytics (equipment weights are on the never-send list, learning-log condition 3), excluded from LLM grounding except a derived `place` and a boolean per capability (`can_pull`, `has_bench`, …) if the coach needs them.

#### 6.10.2 `health_screenings` changes

| Column | Change |
| ------ | ------ |
| `answered_in` | **New**, `TEXT` NOT NULL default `'onboarding_v2'`, check in (`training`, `food`, `onboarding_v2`). **Audit only**; no rule reads it |
| everything else | Unchanged: one current row per user (`superseded_at IS NULL`), 7 encrypted answers, plaintext `status`, clearance pair, 365-day purge of superseded rows |

Behavior: **whichever block opens first writes the screening**, with the same endpoint and wording; the other block calls `GET /health-screenings/current` (status only) and never asks Q1–Q7. Food's follow-ups (which condition, breastfeeding) and F4 are **not** part of this record (§6.13). A Yes written from Food sets ActiveLimited before Training opens (account-state derivation is unchanged, §6.4).

#### 6.10.3 Plan and recurring activities

- `recurring_activities`: unchanged (now written from the Training setup "other activity" screen via the existing `PUT /recurring-activities`).
- `training_plans.inputs_snapshot` additions: `unit_system`, `place`, `inventory` (the full document) and `inventory_revision` + `inventory_hash`, `days_per_week` (max 4 in the test), `session_minutes`, `training_experience`, `goal`, `pain_area_codes` (codes only, no free text), `walk_level`, `test_mode: true`. `inputs_hash` and `output_hash` keep the v2 canonicalization rule; `template_version = plan_templates.v2`, `generator_version = 2.0.0`.
- **Physio-recovery before the first plan (FR-B29).** The product has no human or agent reviewer at runtime. The runtime meaning is the **pain-exclusion table of `plan_templates.v2`**: with any declared pain area the generator applies the exclusions and the plan carries `pain_area_codes` and the professional-evaluation copy key; "review recorded" is that snapshot field plus the template version. **Needs the Training Coach to confirm this interpretation** (§15 T19).
- Days per week above 4 are **rejected** by the API in the test (limit constant, §7.17); 5–6 day blueprints stay in `plan_templates.v1` for built plans only.

### 6.11 v3 logs: per-set, session, walk, complementary, rest (migrations `0009`, `0010a`, `0010`) **[v3]**

All new tables carry the **sync skeleton** (`id`, `user_id` cascade, `client_id`, `updated_at` client LWW, `server_updated_at`, `created_at`, `deleted_at`; unique `(user_id, client_id)`; pull index `(user_id, server_updated_at)`).

#### 6.11.1 `exercise_logs` (exists; **one row per set**, now required for plan strength sessions)

| Column | Type | Notes |
| ------ | ---- | ----- |
| `workout_log_client_id` | `UUID` (exists) | Parent session |
| `exercise_id` | `TEXT` (exists) | Catalog id actually performed |
| `set_index` | `SMALLINT` (exists) | 0-based within the exercise instance |
| `exercise_order` | `SMALLINT` | Position of the exercise in the session (reordering by "Skip for now" is stored as the final order) |
| `set_type` | enum `set_type` (`approach`, `probe`, `working`) | Approach (50 % / 75 %) and probe sets are **not effective**; only `working` counts for the 60 % outcome rule, progression and the closing function |
| `load_kind` | enum `load_kind` | `weight`, `bodyweight`, `band` |
| `load_value`, `load_unit` | `NUMERIC(6,1)` / `weight_unit` | NULL unless `load_kind = weight`; unit as typed. Replaces `load_kg` (exists, frozen, dual-written when unit is kg) |
| `band_level` | enum `band_level` | NULL unless `load_kind = band` |
| `reps` | `SMALLINT` (exists) | NULL when `seconds` is used |
| `seconds` | `SMALLINT` | For timed exercises. **Check:** when `state = 'done'`, exactly one of `reps`, `seconds` is non-null |
| `rir` | `SMALLINT` (exists) | 0–6; required by the **client** on the last effective set of each exercise and on any set below minimum reps (the server validates the shape, not "last effective", which is a client flow rule re-checked by the session fixtures) |
| `state` | enum `set_state` (`done`, `skipped`, `couldnt`) | — |
| `pain_flag` | `BOOLEAN` default false | Plaintext **boolean** only (same class as `daily_checkins.pain_reported`) |
| `pain_area_client_id` | `UUID` NULL | Points to the `pain_areas` row (encrypted area, existing table and protection, §13.2 of v2). **The area is never duplicated on the set row.** Non-null requires `pain_flag = true` (DB `CHECK`), and a composite FK `(user_id, pain_area_client_id) → pain_areas (user_id, client_id)` guarantees it is the same user's. **The whole `exercise_logs` row is treated as special-category** (plaintext `(exercise_id, pain_flag)` can imply a body region): excluded from logs, analytics, cohort row-level output and LLM grounding, and no operator output aggregates `(exercise_id, pain_flag)` per user (BSEC-V3-006) |
| `rest_seconds` | `SMALLINT` NULL | Real rest taken, 0–1800 |
| `substituted_for_exercise_id` | `TEXT` NULL | Original catalog id when this exercise replaced another |
| `substitution_reason` | enum `substitution_reason` (`pain`, `equipment`, `cannot`, `dislike`) NULL | **Code only, never free text** (FR-B24). Required when `substituted_for_exercise_id` is set |

Indexes: existing `(user_id, workout_log_client_id)`; new `(user_id, exercise_id, server_updated_at)` for the closing function's per-lift trend. Volume estimate: ≈ 25 sets × 4 sessions × 4 weeks ≈ 400 rows per user per mesocycle.

#### 6.11.2 `workout_logs` (exists) additions

| Column | Type | Notes |
| ------ | ---- | ----- |
| `outcome` | enum `session_outcome` (exists) | Adds **`partial`** (`0010a`). `done` / `adjusted` need ≥ 60 % of effective sets; below it is `partial` (app-flow §6.3). **Server recomputes** the outcome from the set rows when they are present and flags `outcome_mismatch` (no payload logged) |
| `session_type` | enum `session_type` (`normal`, `deload`, `yellow`, `red`, `minimal`, `limited`) NULL | The type **applied** at run time; `limited` sessions are light activity and never produce set rows |
| `place` | enum `training_place` NULL | Place of **this session** (FR-B22 finish screen); drives place-change detection (§13.6) |
| `sets_done`, `sets_planned` | `SMALLINT` NULL | Effective (`working`) sets done and planned; audit for the outcome rule and adherence (partial = half a session) |
| `substitution_count` | `SMALLINT` default 0 | Convenience for the closing function |
| `band_applied`, `duration_min`, `rpe`, `plan_session_client_id`, `source` | exist | Unchanged. Session load stays `RPE × duration` and `partial` is **included** like `done` / `adjusted` (only `skipped` and `replaced` are excluded) |

**Server validation on push (batched with its set rows):** a `workout_logs` row with `source = 'plan'`, a strength or deload session and outcome in (`done`, `adjusted`, `partial`) must be accompanied, **in the same push or an earlier one**, by its set rows; otherwise it is accepted but marked `sets_incomplete` and the closing function counts only the rows that exist (the "fewer than 4 sessions with per-set logs" row of the decision table then says "not enough data" honestly). Set rows without a parent are rejected with `workout_log_missing`.

#### 6.11.3 `walk_logs` (new)

| Column | Type | Notes |
| ------ | ---- | ----- |
| `date` | `DATE` | Local day (04:00 boundary applied on the client) |
| `state` | `TEXT` check (`done`, `skipped`) | A skipped item is recorded so "Day closed" can be derived |
| `input_mode` | `TEXT` check (`minutes`, `steps`) NULL when skipped | **Which field the user entered** (FR-C13 a) |
| `minutes` | `SMALLINT` NULL | 1–600; set only when `input_mode = 'minutes'` |
| `steps` | `INTEGER` NULL | 1–60000; set only when `input_mode = 'steps'`. **The other value is never stored** (the 1 min ≈ 100 steps estimate is display only, form only; it must never feed "steps of the day") |
| `level_applied` | `SMALLINT` NOT NULL for `done` rows (1–3) | **Always the plan's `walk_level`** at that date, never NULL as a function of Food flags (a NULL exactly when `ed_signals` would leak the flag in a plaintext, high-volume table; BSEC-V3-005). Suppressing targets in the UI is a client rule, not a data shape |
| `plan_session_client_id` | `UUID` NULL | Planned walk item, if any |

Check: `state = 'done'` ⇒ exactly the column matching `input_mode` is non-null. **No kcal, "burned" or "earned" column or key exists anywhere** (copy and schema review item for Agent 16).

#### 6.11.4 `complementary_logs` and `rest_logs` (new)

- `complementary_logs`: `date`, `state` (`done` / `partial` / `skipped`), `items JSONB` (array ≤ 8 of `{exercise_id, state: done | skipped}`; no loads, no free text), `plan_session_client_id` NULL. Does **not** count as a strength session for adherence or the closing function (FR-C14).
- `rest_logs`: `date`, no payload. One-tap "Rest done" (FR-C15). Unique `(user_id, date)` among non-deleted rows.
- **Routine item status** (done / adjusted / partial / skipped / rested) is **derived on the client** from `workout_logs` (strength), `walk_logs`, `complementary_logs` and `rest_logs`; "Day closed" is derived too. No `routine_items` table (it would duplicate those sources).

#### 6.11.5 Other v3 log changes

- `body_weight_logs`: `weight_value` + `weight_unit` replace `weight_kg` (expand: dual-write, dropped in `0013`); same range checks per unit as §6.9.1; unique-day index unchanged.
- `plan_sessions.kind` (`session_kind` enum) gains `complementary` (planned 10–15 min core and mobility checklist). Walk and rest are **not** plan session rows: the routine function derives them from `training_plans.day_kinds` (§6.12.3), the band and `walk_levels` (§13.5). The **weekly walk-day count** is **derived** from `walk_logs` (never stored), per ISO week.
- `daily_checkins`: unchanged.

### 6.12 v3 plan lifecycle data (migration `0011`) **[v3]**

#### 6.12.1 `plan_reviews` (new)

| Column | Type | Notes |
| ------ | ---- | ----- |
| `id`, `user_id`, `client_id` | — | Idempotent by `client_id` |
| `plan_id` | `UUID` FK → `training_plans` (cascade) | — |
| `kind` | enum `review_kind` (`week2`, `closing`) | Same function, different outcome set (`week2` limited to keep, reactive deload, swap for pain, reduce days or minutes) |
| `function_version` | `TEXT` | `closing.v1` function version used |
| `decision_code` | enum `review_decision` | `keep_repeat_insufficient_data`, `keep_progress`, `add_sets_stalled`, `raise_load_or_effort`, `cut_volume_or_deload`, `replace_exercise`, `reduce_days_or_minutes`, `add_day`, `reactive_deload`, `swap_for_pain` (one per row of app-flow §6.4 and the week-2 subset) |
| `inputs_summary` | `JSONB` | Counts and rates the card shows (sessions done / skipped / partial, adherence %, per-lift first and last load **with unit**, RIR drift, yellow and red days, pain content **only** `{pain_events_total: int, pain_substitutions: int}` (**no area codes**), substitutions by reason code). Strict schema with `additionalProperties: false`, bounded size (BSEC-E-004 lesson); an area key → 422; **no free text, no health-check answers** (BSEC-V3-006) |
| `proposal_id` | `UUID` NULL FK → `plan_proposals` | The proposal card produced, if the decision needs the user |
| `handoff_required`, `handoff_reasons` | `BOOLEAN` / `TEXT[]` | True when the resulting diff changes days, minutes, steps, cardio or adds a sport (FR-B29). **See §15 T20 for the runtime meaning** |
| `created_at`, `server_verified_at`, `server_decision_code` | — | The server recomputes the decision with the Python twin from synced logs and stores its own result; **on mismatch the server wins** and logs `plan_review_parity_mismatch` (no payload), as for plan generation (§13.1) |

Unique `(user_id, plan_id, kind)` among non-superseded plans: a mesocycle has at most one week-2 review and one closing.

#### 6.12.2 `plan_proposals` (exists) changes

| Column | Change |
| ------ | ------ |
| `origin` | **New** enum `proposal_origin` (`coach`, `system_closing`, `system_review`, `system_place_change`), NOT NULL default `coach` |
| `uq_plan_proposals_pending` | Rebuilt as `(user_id) WHERE status = 'pending' AND origin = 'coach'` (FR-E07 stays exactly as pre-registered; created **before** the old one is dropped, same revision). A second partial unique `(user_id, origin) WHERE status = 'pending' AND origin <> 'coach'` allows one pending card per system origin |
| `review_id` | **New**, `UUID` NULL, composite FK `(user_id, review_id) → plan_reviews (user_id, id)`; required for `system_closing` / `system_review` (BSEC-V3-002). Also unique `(user_id, client_id)` on `plan_reviews` and `plan_proposals`, unique `(user_id, version)` on `training_plans` (V3-012) |
| `diff` | Validated against `diff.schema.v1` **1.1.0** (new ops, §13.6). **On system origins the server builds it** from the verified review (§7.19); the client never sends it |
| `reason_key`, `reason_params` | `reason_params` carries the user's own numbers (as `{v, u}` quantities where applicable) under a size cap |

Metrics: closing and review cards are **their own series** (`origin`), never pooled into EXP-005 (learning-gate condition 6). Whether the UI shows a system card and a coach proposal at the same time is a UI/UX and PO decision (open, hand-off report).

#### 6.12.3 `training_plans` and `plan_sessions` additions

`training_plans.place` (`training_place`), `training_plans.mesocycle_index` (`SMALLINT`, 1 for the first mesocycle of a chain), `training_plans.walk_level` (`SMALLINT` 1–3, default 2; mutable in place through the plan row sync, validated against `walk_levels.v1` `offered_levels` (an unoffered level is rejected and the server value returned), **excluded from `output_hash`**, so a level change creates no plan version), and **`training_plans.day_kinds`** (`JSONB`, object `{"1".."7": "strength" | "complementary" | "walk" | "rest"}`, **NULL for plans created before v3 and for ActiveLimited users**, who have no day kinds; **inside `output_hash`**; exactly one `rest`; the number of `strength` entries equals `days_per_week` (2–4); the pattern per S is the fixed formula of app-flow §5.1, validated by the Python twin). No weekly-frequency column: the goal, short walks and counting are ruleset outputs (§13.5). A NULL `day_kinds` plan keeps working with the v2 routine (strength + optional rest) until its next regeneration (§15 T22). A new mesocycle created by an accepted closing proposal is a **new plan version** (same mechanism as any plan change, FR-E06), with `mesocycle_index` + 1. `plan_sessions` gains nothing except the `complementary` kind (§6.11.5).

### 6.13 v3 Food and Sleep setup data (migration `0012`) **[v3]**

#### 6.13.1 `food_setups` (new, one current row per user)

| Column | Type | Notes |
| ------ | ---- | ----- |
| `user_id` | `UUID` PK, FK → `users` (cascade) | Current record only (see retention) |
| `client_id` | `UUID` | Idempotency key |
| `answers_ciphertext`, `encryption_key_id` | `BYTEA` / `TEXT` | AES-256-GCM envelope (§8), AAD `food_setups:<user_id>:<revision>` (`revision` = an integer incremented on every overwrite and stored in the row, so an older valid ciphertext cannot be restored; BSEC-V3-019). Contains F1 foods not eaten (codes), F2 meals per day and liked proteins, F3 selections (condition kind, GLP-1, bariatric, prescribed diet, breastfeeding), F4 **trigger codes only** (rows answered Yes or "Prefer not to say": `E1`…`E4`, `P1`; the value distinguishes the two; "No" rows are not stored), derived `branches[]` and the `branch_table_version` |
| `food_setup_version` | `TEXT` | `food_branches.v1` + the question-set version |
| `answered_at`, `updated_at`, `server_updated_at`, `created_at` | `TIMESTAMPTZ` | — |

- **Plaintext on the server:** only `user_profiles.food_setup_completed_at` and the existing `weight_tracking_locked_at`. The flags Training reads (`ed_signals`, `low_ea_signals`, `obstetric_or_lactation`, `clinical_exclusion`) are **derived from the envelope** by the API and cached on the device in SecureStore (`food.flags`), never stored as plaintext columns, now or later (health-derived; **decided with Agent 17, ruling D3**, closes §15 T21).
- **Lock sources (BSEC-V3-014).** The envelope also carries `lock_sources: ["food_ed", "food_lowea", "screening_obstetric", …]`. The plaintext `weight_tracking_locked_at` is **set when the union is non-empty and cleared only when it is empty**; a Food redo changes only the Food-owned sources (an "all No" redo never lifts an obstetric lock from the health check). BSEC-D-001 (sync must reject `body_weight_logs` while locked) is closed **first**. Whether an ED-source lock may be lifted by self-report in one step is a **Nutrition Coach product call** (open); lifts are counted for the aggregate script.
- F4 raw "No" answers are not kept, so **re-deriving after a branch-table version bump is possible only for the stored codes**; a bump that needs new F4 rows triggers "Redo these questions" in Profile. This is the minimization trade-off.
- **Redo** (Profile → Food → "Redo these questions") overwrites the record: no history (§6.6 update).
- Excluded from analytics and from LLM grounding except a **status** (`food_setup_completed`, and "restricted" without the reason), per app-flow §7.0.

#### 6.13.2 Sleep setup

Columns on `user_profiles` (§6.9.1): `usual_bedtime`, `usual_wake_time`, `sleep_quality_baseline`. The index baseline stays `target_sleep_hours` (**no ruleset change**, §4): it is **derived** as the duration between bedtime and wake time, rounded to 0.5 and clamped to the existing DB check [3.0, 14.0]. The v2 API range 5–10 was a slider constraint and no longer applies to the derived value.

### 6.14 v3 retention, export and deletion **[v3]**

| Data | Retention |
| ---- | --------- |
| Full date of birth | **Never stored** (Option B). `birth_year` + `age_confirmed_at` follow the account; a Blocked account keeps only `blocked_at` and is purged 30 days later |
| `food_setups` | Current row only (ruling D2); overwritten on redo; deleted with the account. Backups and WAL keep the overwritten ciphertext for the provider's retention window: that window is documented in the privacy copy and the ops runbook (BSEC-V3-013, open, owner Agent 14 / ops). **Superseded screening ciphertext is purged 30 days after it is superseded** (ruling D2; the row's status and timestamps stay) |
| `exercise_logs` pain flag + `pain_area_client_id` | With the parent log; the area stays in `pain_areas` (v2 rules) |
| `walk_logs`, `complementary_logs`, `rest_logs`, `plan_reviews`, `equipment_inventories` | Until account deletion (cascade) |
| Export (`GET /account/export`, `format_version` 2) | Adds `equipment_inventories`, `exercise_logs` (v3 columns), `walk_logs`, `complementary_logs`, `rest_logs`, `plan_reviews`, `plan_proposals` (all origins), `food_setups` (decrypted, owner only), profile with `birth_year` (no date of birth), units and setup timestamps |
| Delete (`DELETE /account`) | Cascade covers every new table (all FK `ON DELETE CASCADE`); the retention test (§12.4) asserts it |

---

## 7. Slice A — API (Agent 14)

### 7.1 Conventions

- Base `/api/v1`, JSON, bearer JWT except where marked **public**.
- Error body (existing shape): `{"detail": {"code": "<snake_code>", "message": "<human text, en>"}}`. Validation errors on new endpoints: HTTP **422** with `{"detail": {"code": "validation_error", "message": "...", "fields": ["weight_kg"]}}` — field **names only, never submitted values** (a custom `RequestValidationError` handler strips FastAPI's default `input` echo for `/onboarding*`, `/health-screenings*`, `/profile`).
- New error classes in `back/app/shared/errors.py`: `ForbiddenError` (403), `UnprocessableError` (422); `ConflictError` mapped to 409 in `map_app_error`.
- **Account-state guard** (`back/app/api/deps.py`): `current_user_id` additionally loads the user and rejects `deleted_at IS NOT NULL` or missing rows with 401 `unauthorized` (closes the 30-minute window after `DELETE /account`). A new dependency `require_state(*allowed)` returns 403 `account_blocked` when `account_state = blocked` and the endpoint is not in the blocked allow-list (`GET /onboarding`, `GET /account/export`, `DELETE /account`, `/auth/*`, `GET /config/flags`).
- Common errors (not repeated per endpoint): 401 `unauthorized`, 403 `account_blocked`, 429 `rate_limited`.
- Response header `Cache-Control: no-store` on every endpoint returning profile, screening or export data.

### 7.2 Auth (single path)

#### `POST /auth/start` — public

```json
// request
{ "identifier": "ana@example.com", "locale": "es" }   // locale: es | en, language of the email; default es
// response 202 (identical for new, pending and active identifiers)
{ "status": "code_sent", "dev_code": "123456" }   // dev_code only when environment = development
```

- New identifier → create `users(status=pending)` + code (`purpose=register`). Pending → new code (`register`). Active → new code (`login`). Never reveals which case applied.
- Errors: 400 `validation_error` (not an email; phone returns when there is an SMS provider), 429.
- `/auth/register` and `/auth/login` stay for one release as deprecated aliases of `start` (same response shape), then are removed in Slice A's last PR once the front no longer calls them.

#### `POST /auth/verify` — public

```json
// request
{ "identifier": "ana@example.com", "code": "123456" }
// response 200
{
  "access_token": "…", "refresh_token": "…", "expires_in": 1800, "token_type": "bearer",
  "account_state": "onboarding",       // onboarding | blocked | active | active_limited
  "onboarding_step": 3
}
```

- Looks up the latest unconsumed code for the user **regardless of purpose**; `purpose` and `consent_version` in the body are ignored (accepted for backward compatibility, removed with the aliases).
- **No consent row is written here** (moves to §7.3).
- Creates `user_profiles` and `notification_preferences` if missing (existing behaviour).
- Errors: 400 `validation_error` (invalid/expired code, too many attempts), 404 `not_found`, 429.

`POST /auth/refresh` unchanged.

### 7.3 Onboarding

> **Superseded by §7.13 (v3) for new accounts** when `v3_onboarding_minimal` is on: screens 2–7, `birth_year`, `equipment`, `prefer_not_to_say`, `variant` and `POST /onboarding/complete` with weekdays are replaced. This section remains the contract of the built v2 path and of every v2 client during the expand phase (the server keeps accepting v2 payloads, §6.8 dual-write).

#### `GET /onboarding` — state (also the post-login routing source)

```json
{
  "account_state": "onboarding",
  "analytics_id": "6f0c…",
  "onboarding": {
    "flow_version": "v2",
    "variant": "full",
    "step": 3,
    "screens": [0, 1, 2, 3, 4, 5, 6, 7],
    "completed_at": null
  },
  "consent": { "accepted": true, "policy_version": "2026-10", "age_confirmed": true },
  "screening": { "status": "limited", "effective_status": "limited" },   // null before screen 2
  "profile": { /* ProfileV2, §7.6 */ },
  "server_time": "2026-10-29T16:48:00Z"
}
```

- `screening` here carries **status only**; details are in `GET /health-screenings/current`.
- Before consent, `variant` reflects the current flag and is pinned at consent.

#### `POST /onboarding/consent`

```json
// request
{
  "client_id": "9b1e…",                 // idempotency key
  "policy_version": "2026-10",
  "policy_locale": "es",
  "age_confirmed": true
}
// response 200: OnboardingState (as GET /onboarding)
```

- `policy_version` must be in `settings.accepted_policy_versions` → else 422 `policy_version_outdated`.
- `age_confirmed = true`: insert `consents` rows `health_data` and `privacy` (version, locale) with `ON CONFLICT DO NOTHING` on `uq_consents_user_type_version`; set `age_confirmed_at = now()`; pin `onboarding_variant` from the flag; `onboarding_step = max(step, 1)`.
- `age_confirmed = false` (the "I'm under 18" link): no consent rows, set `blocked_at`, return `account_state = blocked`.
- Errors: 409 `onboarding_already_completed`.

#### `PATCH /onboarding` — save one question screen (1, 3, 4, 5, 6)

```json
// request
{
  "screen": 5,
  "values": {
    "days_per_week": 3,
    "session_minutes": 60,
    "equipment": "full_gym",
    "recurring_activities": [
      { "client_id": "1c2d…", "kind": "team_sport", "weekdays": [4], "minutes": 90, "effort": "hard" }
    ]
  },
  "client_updated_at": "2026-10-29T16:40:00Z"
}
// response 200: OnboardingState
```

Per-screen `values` (all fields required for that screen; unknown fields → 422):

| Screen | Fields and ranges |
| ------ | ----------------- |
| 1 | `birth_year` int 1920…current UTC year · `sex` `female \| male \| prefer_not_to_say` |
| 3 | `weight_kg` 30.0–250.0, one decimal · `height_cm` int 120–230 |
| 4 | `goal` `build_muscle \| recomposition \| fat_loss \| health \| performance` · `training_experience` `novice \| intermediate \| advanced` (UI labels < 1 y / 1–3 y / > 3 y) |
| 5 | `days_per_week` int 2–6 · `session_minutes` 30 \| 45 \| 60 \| 75 (75 = "75+") · `equipment` `full_gym \| home_dumbbells \| bodyweight` · `recurring_activities` array 0–4 items, unique `kind`, each `weekdays` ISO 1–7 (1 = Monday) 1–7 unique items, `minutes` 10–720, `effort` `easy \| moderate \| hard` |
| 6 | `sleep_baseline_hours` 5.0–10.0, step 0.5 |

Rules:

- Requires consent (409 `consent_required`) and `screen <= onboarding_step` (409 `step_out_of_order`). Screens ≥ 3 require a current health screening (409 `screening_required`). Screen not in `screens` for the pinned variant → 422 `screen_not_enabled`.
- **Age gate on screen 1:** if `current_utc_year − birth_year < 18` → set `blocked_at`, null every profile field written so far, delete the user's consent rows and `age_confirmed_at`, return `account_state = blocked` (HTTP 200, not an error). Boundary `= 18` is eligible (self-declared).
- Screen 5 replaces the recurring-activity set atomically: upsert by `(user_id, client_id)`, soft-delete rows of kinds not present. If `days_per_week` changes, `training_weekdays` is cleared.
- Step pointer update per §6.5. After completion → 409 `onboarding_already_completed` (edits go through `PATCH /profile`).

#### `POST /onboarding/complete`

```json
// request
{ "training_weekdays": [1, 3, 5], "client_completed_at": "2026-10-29T16:45:00Z" }
// response 200: OnboardingState with account_state active | active_limited
```

- Requires every enabled screen's fields, consent with age confirmation, and a current screening → else 409 `onboarding_incomplete` with `"missing": ["screen_3", …]` in `detail`.
- `training_weekdays`: required when effective status is `cleared`, unique ISO 1–7, `len == days_per_week` → else 422 `weekdays_count_mismatch`. Optional (ignored if absent) when `limited`.
- Sets `onboarding_completed_at = now()` (server clock). **Idempotent:** if already completed, returns current state with 200.
- Slice B adds plan creation in the same transaction (§13.1); Slice A only records completion.

### 7.4 Health screening

#### `POST /health-screenings`

```json
// request
{
  "client_id": "4e5f…",
  "questionnaire_version": "parq7.v1",
  "answers": { "q1": false, "q2": false, "q3": false, "q4": false, "q5": true, "q6": false, "q7": false },
  "answered_at": "2026-10-29T16:38:00Z"
}
// response 201 (200 on idempotent replay of the same client_id)
{ "status": "limited" }
```

- Response contains **only** `status` (`cleared | limited`).
- All 7 keys required, booleans only, unknown version → 422.
- Requires consent (409 `consent_required`) and screen 1 done (`birth_year` set and not blocked; else 409 `step_out_of_order`).
- Server derives status with `screening/domain/rules.py` from the ruleset (never trusts a client-sent status). Encrypts `{answers, flagged, requires_obstetric_clearance}` (§8). In one transaction: set `superseded_at = now()` on the previous current row, insert the new row, and if onboarding is in progress set `onboarding_step = max(step, 3)`.
- Works during onboarding and after (Profile "Redo health check", FR-A16 re-screening). A redo with any Yes moves an active user to `active_limited` (new row, no clearance).
- Replay with the same `client_id` but different answers → 409 `client_id_conflict`.

#### `GET /health-screenings/current` — owner only

```json
{
  "status": "limited",
  "effective_status": "limited",
  "questionnaire_version": "parq7.v1",
  "flagged_questions": ["q5"],
  "requires_obstetric_clearance": false,
  "answered_at": "2026-10-29T16:38:00Z",
  "clearance": null            // or { "kind": "general", "confirmed_at": "…" }
}
```

- Needed for Profile "limited and why" (FR-A15) and the clearance wording. Returns flagged question **ids**, not answers. 404 `not_found` if none. **Agent 17 review point.**

#### `POST /health-screenings/current/clearance`

```json
// request
{ "kind": "general", "wording_version": "clearance.v1" }
// response 200
{ "status": "limited", "effective_status": "cleared" }
```

- `kind` must be `obstetric` when `requires_obstetric_clearance`, else `general` → 422 `clearance_kind_mismatch`.
- 404 `not_found` (no screening), 409 `not_limited` (status cleared). Already confirmed → 200 idempotent.
- `wording_version` is validated against `settings.clearance_wording_versions` and stored in the encrypted envelope's audit list (re-encrypt on write) — no plaintext column.

### 7.5 Recurring activities (Profile edits after onboarding)

| Method | Path | Body | Response |
| ------ | ---- | ---- | -------- |
| GET | `/recurring-activities` | — | `{ "items": [RecurringActivity] }` |
| PUT | `/recurring-activities` | `{ "items": [RecurringActivityInput] }` (full set, same rules as screen 5) | `{ "items": [...] }` |
| PATCH | `/recurring-activities/{id}` | partial `{weekdays?, minutes?, effort?}` | `RecurringActivity` |
| DELETE | `/recurring-activities/{id}` | — | 204 (soft delete) |

`RecurringActivity = { id, client_id, kind, weekdays, minutes, effort, updated_at }`. Ids of other users → **404** (never 403). Changing activities in Slice B triggers the regeneration prompt client-side (FR-A18).

### 7.6 Profile

> **v3:** `ProfileV3` in §7.13.3 replaces this shape (value + unit quantities, `birth_year`, `unit_system`, `training_place`, setup state). The v2 body below stays accepted while the expand phase lasts.

`GET /profile` and `PATCH /profile` (the existing `PUT /profile` stays as an alias accepting the v1 body for one release).

```json
// ProfileV2
{
  "birth_year": 1994, "sex": "female",
  "weight_kg": 64.5, "height_cm": 165,
  "goal": "recomposition", "training_experience": "intermediate",
  "days_per_week": 3, "training_weekdays": [1, 3, 5], "session_minutes": 60,
  "equipment": "full_gym", "other_activities": ["team_sport"],
  "sleep_baseline_hours": 7.5, "weight_tracking_enabled": false,
  "locale": "es", "country": "CO",
  "training_status": "intermediate", "mesocycle_weeks": 6,
  // deprecated v1 aliases, removed after the front migrates:
  "training_days_per_week": 3, "target_sleep_hours": 7.5
}
```

- `PATCH` accepts any subset of the editable fields with the ranges of §7.3; requires `onboarding_completed_at` (409 `onboarding_incomplete`). `other_activities` is read-only (edit via §7.5).
- `birth_year` edited to under 18 → same block procedure as screen 1 (client asks for confirmation first).
- `days_per_week` change requires `training_weekdays` in the same request (422 `weekdays_count_mismatch`).

### 7.7 Account

#### `GET /account/export`

- Returns `application/json` with `Content-Disposition: attachment; filename="not-name-fit-export-<date>.json"`: `{ generated_at, format_version: 1, account {identifier, created_at}, profile, consents[], health_screenings[] (decrypted answers, status, clearance), recurring_activities[], sleep_logs[], workout_logs[], daily_checkins[], nutrition_checkins[], recovery_scores[], coach_messages[], notification_preferences }`.
- Rate limit 3 per user per 24 h (429). Allowed for blocked users. Structured log line `account_export` with `user_id` only.

#### `DELETE /account` (exists)

- Unchanged semantics (hard delete, cascade covers the new tables). Response `{"status": "deleted"}`. Allowed for blocked users. The front then wipes local data (§9.5) and calls `posthog.reset()`.

### 7.8 Feature flags

#### `GET /config/flags` — public

```json
{ "version": "2026-10-29.1", "flags": { "onboarding_body_sleep": true, "slice_b_guided_plan": false, "...": false } }
```

Source and semantics in §11.

### 7.9 Coach grounding change (Slice A)

`back/app/modules/coach/grounding.py` adds exactly one line derived from `effective_screening_status`: `- Screening: cleared` or `- Screening: limited (light activity only; refer to a professional before raising intensity)`. It never reads `answers_ciphertext`, flagged ids or clearance kind. `prompts.py` adds the rule "If screening is limited, never recommend moderate or vigorous training". Blocked users get 403 on `/coach/*`.

### 7.10 Shared validation constants

One table, two implementations: `back/app/modules/onboarding/domain/limits.py` and `front/src/onboarding/limits.ts` (Zod schemas built from it). Values exactly as §7.3. A backend unit test and a front unit test both assert the same literal values (cheap parity without a JSON file).

### 7.11 Post-login routing (server-driven)

```
verify ok → store tokens → GET /onboarding (or use account_state + step from verify when offline right after)
  blocked        → BlockedScreen
  onboarding     → OnboardingStack, initial route = route for `step` (first enabled screen ≥ step)
  active         → MainTabs
  active_limited → MainTabs (light-activity mode)
```

- Removes the `purpose === "login"` branch in `front/app/onboarding/ConsentScreen.tsx` and the `purpose` param from `Register`/`Verify`/`Consent` routes. There is no "log in vs register" choice anywhere.
- If the verified identifier differs from the identifier of the cached local user, the client wipes local data before applying the server state (§9.5).

### 7.12 Endpoint summary (Slice A)

| Method | Path | Auth | Module | Status |
| ------ | ---- | ---- | ------ | ------ |
| POST | `/auth/start` | public | auth | New |
| POST | `/auth/verify` | public | auth | Changed |
| POST | `/auth/refresh` | public | auth | Unchanged |
| POST | `/auth/register`, `/auth/login` | public | auth | Deprecated → removed end of Slice A |
| GET | `/onboarding` | JWT | onboarding | New |
| POST | `/onboarding/consent` | JWT | onboarding | New |
| PATCH | `/onboarding` | JWT | onboarding | New |
| POST | `/onboarding/complete` | JWT | onboarding | New |
| POST | `/health-screenings` | JWT | screening | New |
| GET | `/health-screenings/current` | JWT | screening | New |
| POST | `/health-screenings/current/clearance` | JWT | screening | New |
| GET/PUT | `/recurring-activities` | JWT | profile | New |
| PATCH/DELETE | `/recurring-activities/{id}` | JWT | profile | New |
| GET/PATCH | `/profile` (PUT alias) | JWT | profile | Changed |
| GET | `/account/export` | JWT | account | New |
| DELETE | `/account` | JWT | account | Unchanged (moved to module) |
| GET | `/config/flags` | public | config | New |

### 7.13 Onboarding v3 (Slice 1) **[v3]**

Conventions of §7.1 apply (error shape, 422 with field **names only**, `Cache-Control: no-store`, account-state guard, rate limits). The custom `RequestValidationError` handler's path list extends to `/setup*`, `/equipment-inventory*`, `/plan-reviews*`, `/food-setup*` and `/profile` (it already covers `/onboarding*`, `/health-screenings*`).

#### 7.13.1 `GET /onboarding` (v3 shape)

```json
{
  "account_state": "active",
  "analytics_id": "6f0c…",
  "onboarding": { "flow_version": "v3", "step": 1, "screens": [0, 1], "completed_at": null },
  "consent": { "accepted": true, "policy_version": "2026-11", "age_confirmed": true },
  "setup": {
    "training": { "step": 0, "completed_at": null },
    "food":     { "step": 0, "completed_at": null },
    "sleep":    { "step": 0, "completed_at": null }
  },
  "shared": { "health_check_answered": false, "goal_set": false },
  "screening": null,
  "profile": { },
  "server_time": "2026-11-11T16:48:00Z"
}
```

- `flow_version` is **pinned at consent** from the flag `v3_onboarding_minimal` (it replaces the v2 `variant` pin), so a flag flip never changes a flow mid-way. `account_state` has no new values: a user with no screening is `active` and Strength is locked by `setup.training`, not by account state.
- `shared` carries booleans only. `screening` is status-only as in v2.

#### 7.13.2 `POST /onboarding/consent` and `PATCH /onboarding` (screen 1)

- **Consent:** unchanged (§7.3): policy version, locale, `age_confirmed`; `false` → Blocked. Pins `flow_version`.
- **`PATCH /onboarding`, `screen: 1` ("About you"), all fields required:**

| Field | Type and range |
| ----- | -------------- |
| `sex` | `female` \| `male` (`prefer_not_to_say` → 422 unless flag `sex_prefer_not_to_say` is on, Q-V3-12) |
| `birth_date` | **Input only (Option B).** ISO date, 1900-01-01 … today; evaluated **before any write**; under 18 on the server UTC date → age-gate procedure (§6.9.1); otherwise only `birth_year` and `age_confirmed_at` are persisted and the date is discarded. It is never echoed in a response or a 422 body |
| `weight` | `{value, unit}` with `unit` in `kg` \| `lb`; ranges §6.9.1, one decimal |
| `height` | `{value, unit}` with `unit` in `cm` \| `in` (imperial sent as total inches, ft/in split is client-side) |
| `unit_system` | `imperial` \| `metric` (the client's choice, preselected from `region_config.v1`) |
| `device_region` | ISO 3166-1 alpha-2 from the fixed list, or `null` (unknown region → `null`). A value outside the list is **discarded, not stored and not an error**; stored in `country` with `region_source = 'device'` only when valid (BSEC-V3-018) |

- The age gate runs **first** (§6.9.1). In **one transaction**, for an adult, the server writes the profile (`birth_year`, `age_confirmed_at`, plus the derived v2 weight and height mirrors, clamped), sets `onboarding_step = 2` and **`onboarding_completed_at = now()`**, and returns `OnboardingState` (or `blocked`). There is **no separate completion call**.
- Errors: 409 `consent_required`, 409 `step_out_of_order`, 409 `onboarding_already_completed` (edits go through `PATCH /profile`), 422 `validation_error` (names only).
- **`POST /onboarding/complete` is deprecated**: for a v3 flow it returns the current state (idempotent no-op) and **no longer creates a plan**; plan creation moves to `POST /setup/training/complete`. It is removed with the contract revision. For a pinned `v2` flow it behaves as in §7.3.

#### 7.13.3 `ProfileV3` (`GET` / `PATCH /profile`)

```json
{
  "birth_year": 1994, "sex": "female", "unit_system": "imperial",
  "weight": { "value": 142.0, "unit": "lb" }, "height": { "value": 66.0, "unit": "in" },
  "goal": "recomposition", "training_experience": "intermediate",
  "days_per_week": 3, "training_weekdays": [1, 3, 5], "session_minutes": 60,
  "training_place": "home", "other_activities": ["team_sport"],
  "sleep": { "usual_bedtime": "23:30", "usual_wake_time": "07:00", "quality_baseline": 3, "baseline_hours": 7.5 },
  "weight_tracking_enabled": false,
  "locale": "en", "country": "US",
  "setup": { "training": true, "food": false, "sleep": true },
  "training_status": "intermediate", "mesocycle_weeks": 4
}
```

- `PATCH` accepts any subset with the ranges of §7.17; **editing one field never re-asks another**; changing `unit_system` rewrites nothing stored.
- `weight` / `height` edits append nothing to `body_weight_logs` (the onboarding weight is the first data point; later weigh-ins use Food).
- Changing `goal`, `days_per_week`, `training_weekdays`, `session_minutes`, `training_place` or the inventory is a **regeneration trigger** (client confirmation, FR-A18): the response carries `requires_regeneration: true` and the client runs the existing regeneration path.
- `training_experience` still stores the training status directly. `mesocycle_weeks` is **4 for everyone in the test** (derived from `test_mode`, §13.6; after the test the v2 mapping 4 / 6 / 8 applies).
- `PATCH /profile` accepts `birth_date` as **input only** (re-typing the full date re-runs the gate, §6.9.1); the response carries `birth_year`, never a date. v2 aliases (`weight_kg`, `height_cm`, `equipment`) are accepted on input and returned as deprecated mirrors until `0013`; `birth_year` is a real field and stays.

### 7.14 Block setup API (Slices 2 and 6) **[v3]**

One generic shape for the three mini-onboardings so the offline outbox, routing and tests are shared.

| Method | Path | Body | Response |
| ------ | ---- | ---- | -------- |
| GET | `/setup` | — | `{ training, food, sleep: {step, completed_at}, shared: {health_check_answered, goal_set} }` |
| PATCH | `/setup/{block}` | `{ "step": <screen id>, "values": { … }, "client_updated_at": "…" }` | Setup state of that block (no health values echoed) |
| POST | `/setup/training/complete` | `{ "training_weekdays": [1,3,5], "client_completed_at": "…" }` | Setup state + `{ plan_id, plan_version }` (or `plan: null` for ActiveLimited) |
| GET | `/food-setup/status` | — | Owner only, `no-store`: `{ completed, ed_signals, low_ea_signals, obstetric_or_lactation, clinical_exclusion, referral_card, weight_tracking_locked }`. Same class as `GET /health-screenings/current`. `referral_card` is an **opaque enum already implied by the flags** (no extra information; BSEC-V3-023); no server-side caching of the response; never logged; `GET /setup` carries only step numbers and timestamps |

`{block}` ∈ `training | food | sleep`. Rules common to all blocks: requires `onboarding_completed_at` (409 `onboarding_incomplete`); `step <= {block}_setup_step` else 409 `step_out_of_order`; the pointer is `max(current, next screen)` and never lowered by edits; unknown value keys → 422; **no prescription-bearing step is accepted before the shared health check exists** (409 `screening_required`): Training steps ≥ 2, Food steps ≥ F1.

**Step ids and `values`:**

| Block | Step | Screen | `values` |
| ----- | ---- | ------ | -------- |
| training | 0 | Health check | Not through this endpoint: `POST /health-screenings` with `answered_in: "training"` (§7.15). The server advances the pointer when the screening is written; a Yes ends the path in ActiveLimited with `plan: null` |
| training / food | 1 | Goal (shared) | `{ goal }`. Whichever block calls first writes it; the other block's step is skipped when `shared.goal_set` is true |
| training | 2 | Experience | `{ training_experience }` |
| training | 3 | Days and minutes | `{ days_per_week: 2–4, session_minutes: 30 \| 45 \| 60 \| 75 }` (above 4 → 422 `days_not_offered` in the test) |
| training | 4 | Pain or injury | `{ has_pain: bool, pain_areas?: [{ client_id, area }] }`; areas are encrypted into `pain_areas` by the existing path. `has_pain = true` records `pain_area_codes` for the plan snapshot (§6.10.3) |
| training | 5 | Other activity | `{ done: true }`; the recurring set is written by `PUT /recurring-activities` (exists) |
| training | 6 | Place | `{ training_place: gym \| home }` |
| training | 7 | Inventory (home only) | `{ done: true }`; the document is written by `PUT /equipment-inventory` (§7.16) |
| training | 8 | Plan reveal | Ends with `POST /setup/training/complete` |
| food | 2–7 | F1 … F6 | F1 `{ foods_excluded: [codes], other: bool }` (**the free text `other_text` is removed**: it drives no rule and typed allergies would be free-text health data; BSEC-V3-009) · F2 `{ meals_per_day: 2–5, liked_proteins?: [codes] }` · F3 `{ condition_kind?: [codes], weight_loss_medication: bool, bariatric_surgery: bool, prescribed_diet: bool, breastfeeding?: bool }` (breastfeeding accepted only if `sex = female` and screening Q6 is not Yes, else 422) · F4 `{ E1, E2, E3, E4: yes \| no \| prefer_not_to_say; P1?: yes \| no \| not_applicable }` (P1 accepted only if sex female, `age_min ≤ 50` from the stored `birth_year` per §6.9.1, Q6 not Yes) · F5 `{ weight_tracking_enabled }` (rejected when tracking is locked) · F6 `{ ack: true }` |
| sleep | 0 | Baseline | `{ usual_bedtime: "HH:MM", usual_wake_time: "HH:MM", sleep_quality_baseline: 1–5 }`; the server derives `target_sleep_hours` (§6.13.2) and sets `sleep_setup_completed_at` |

- **F4 save** derives the branches from `food_branches.v1`, writes the envelope (trigger codes only, §6.13.1), sets `food_setup_completed_at` and, if a locking branch applies, `weight_tracking_locked_at` + the guardrail envelope. The response is `{ step, completed }`; flags come from `GET /food-setup/status`.
- **`POST /setup/training/complete`**: requires screening (409 `screening_required`), consent, goal, experience, days, minutes, place and (home) an inventory with `weights_known = true` (409 `inventory_required`), weekdays equal `days_per_week` (422 `weekdays_count_mismatch`; ignored when limited). If the effective screening is `cleared` it creates plan v1 in the **same transaction** (client plan accepted when the Python twin reproduces `inputs_hash` and `output_hash`, else the server plan wins, §13.1). `limited` → completes with `plan: null`. Sets `training_setup_completed_at`. **Idempotent.**
- Order of the shared records is **commutative**: Training first or Food first both end with one screening row and one goal (`answered_in` records who wrote it).
- An interrupted block resumes at `{block}_setup_step` on any device.

### 7.15 Health screening changes (Slice 2) **[v3]**

- `POST /health-screenings` adds the required field `answered_in`: `training` | `food` (the value `onboarding_v2` is server-set for legacy rows and rejected on input).
- Precondition changes from "screen 1 done with `birth_year`" to "onboarding complete and not blocked".
- Everything else (derivation from `parq7.v1`, encrypted envelope, supersede-on-redo, clearance endpoints, status-only responses) is unchanged. `GET /health-screenings/current` still returns flagged ids but **not** `answered_in`.
- **Safety follow-up from the learning gate:** the server refuses to create a plan (`/setup/training/complete`, proposal accept) for a user without a screening, and the coach grounding omits Food and Sleep prescriptions (anchors, weight-rate target) for a user whose screening or Food setup is missing. The client applies the same rule locally (`canShowAnchors`, `canShowPrescription`), covered by §12.4 tests.

### 7.16 Equipment inventory (Slice 2) **[v3]**

| Method | Path | Body | Response |
| ------ | ---- | ---- | -------- |
| GET | `/equipment-inventory` | — | `{ place, package, items, revision, hash, weights_known, requires_regeneration }` or 404 |
| PUT | `/equipment-inventory` | `{ client_id, base_revision, place, package?: "full_gym", items?: {…} }` (**optimistic concurrency**: a stale `base_revision` → 409 `revision_conflict`; no client timestamp is trusted for ordering; BSEC-V3-009) | Same shape + `feasibility: { offered_days: [2,3,4], low_stimulus: bool, reason_keys: [] }` |

- `place = gym` ⇒ `package = full_gym` and `items` **discarded** (not stored); `place = home` ⇒ `items` required and validated by `equipment_inventory.schema.json` (§6.10.1); unit per weight must be `kg` or `lb`; finite numbers with at most 2 decimals; weights de-duplicated and sorted **before** hashing so `inventory_hash` and `inputs_hash` use one canonical form. `weights_known`, `source`, `revision`, `hash` and `user_id` are **never accepted from the body** (`weights_known` is derived: true for `source = user`). The table has `CHECK (jsonb_typeof(items) = 'object' AND pg_column_size(items) <= 4096)`; the `migrated_v2` backfill row itself validates against the schema. No code may build a JSON path or `->` expression from user text.
- Writes bump `revision` and update `user_profiles.training_place` in the same transaction. Idempotent by `client_id`. Another user's data is never addressable (no id in the path).
- `feasibility` comes from the Python twin of `inventoryFeasibility`; the client computes the same value offline and the reveal can assert equality in tests. `requires_regeneration` is true when the inventory hash differs from the active plan snapshot.
- Edits **after** a plan exists use the Profile path with the FR-A18 confirmation; a **persistent mid-cycle change** is detected on the client and produces a `system_place_change` proposal (§13.6), it does not silently regenerate.

### 7.17 v3 validation constants **[v3]**

One table, two implementations (`back/app/modules/onboarding/domain/limits.py`, `front/src/onboarding/limits.ts`) plus the shared JSON Schema and `units.v1`; backend and front unit tests assert the literal values (cheap parity, as §7.10).

| Constant | Value |
| -------- | ----- |
| Sex options (v3) | `female`, `male` |
| Birth date (input only, never stored) | 1900-01-01 … today, age ≥ 18 on the server UTC date; persisted as `birth_year` (1900 … current UTC year) + `age_confirmed_at` |
| Weight | kg 30.0–250.0 · **lb 66.2–551.1**, 1 decimal (inward conversion of the kg limits; BSEC-V3-016) |
| Height | cm 120–230 · **in 48–90** (inward conversion; imperial stored as total inches) |
| Age rules (approximate) | `age_min = Y − birth_year − 1`, `age_max = Y − birth_year`; P1 shown when `age_min ≤ 50`; ≥ 45 prompt when `age_max ≥ 45` (`age_bounds.v1`) |
| Days per week (test) | 2–4 |
| Session minutes | 30, 45, 60, 75 |
| Inventory | ≤ 20 dumbbell weights, ≤ 10 kettlebells, ≤ 10 plates, each 0.5–500 in its unit; bands ⊆ {light, medium, heavy} |
| Set row | load 0.5–1000 (kg or lb) · reps 1–100 · seconds 1–600 · RIR 0–6 · rest 0–1800 s · ≤ 60 set rows per workout log |
| Walk | minutes 1–600 · steps 1–60000 |
| Meals per day (F2) | 2–5 (5 = "5 or more") |
| Sleep | bedtime and wake time `HH:MM`; quality 1–5; derived hours rounded to 0.5 and clamped 3.0–14.0 |

### 7.18 Logs and sync v3 (Slices 3–4) **[v3]**

- `/sync/push` and `/sync/pull` gain the table keys `walk_logs`, `complementary_logs` and `rest_logs`; `exercise_logs`, `workout_logs` and `body_weight_logs` change shape (§6.11).
- **Payload versioning:** each table in a push carries `payload_version` (1 = v2 shape with `load_kg` / `weight_kg`, 2 = v3 shape with value + unit). During the expand phase the server accepts both (a version-1 `exercise_logs` row becomes `load_kind = weight`, `load_unit = kg`) and `pull` takes `payload_version` (default 1) so old clients keep working. The contract revision removes version 1.
- **Caps:** ≤ 500 rows per table per push and ≤ 1 MB body (413 `payload_too_large`); per-user push rate limit; set rows without a parent workout log → rejected row `workout_log_missing` (the rest of the batch is applied).
- **Server validation on write:** per-table checks of §6.11 (reps xor seconds when `done`, substitution code required with an original id, walk mode vs value, `pain_area_client_id` requires `pain_flag`); recompute of `outcome` vs set rows (`outcome_mismatch`); no payload content in any log line (§14.2 #5).
- **Write guards (BSEC-V3-011):** `updated_at_effective = min(client_updated_at, server_now + 5 min)` for last-write-wins (a row more than 24 h in the future is rejected, so a wrong clock cannot make a row unwritable); **orphan set rows are rejected, not parked** (`workout_log_missing`; the client pushes sets only after the parent exists); quotas per user: ≤ 60 sets per workout (existing + incoming), ≤ 400 set rows, ≤ 6 `walk_logs`, ≤ 3 `complementary_logs` and ≤ 5 `workout_logs` per day; `date` window `[today − 400 d, today + 1 d]`; ≤ 60 distinct touched dates per push; a parent tombstone **cascades** to its sets in the same transaction; every `*_client_id` reference (`workout_log_client_id`, `plan_session_client_id`, `pain_area_client_id`) has a same-tenant composite FK `(user_id, ref) → target (user_id, client_id)`.
- **`training_plans.walk_level` over sync:** the plan-row sync path allow-lists **only** that column and validates it against the server-computed `offered_levels` (a decrypt of Food flags on this rare write only); anything else on a plan row is ignored.
- **Limits per user (BSEC-V3-008, to be backed by shared counters before more than one instance):** `POST /sync/push` 30/min and 600/day, body ≤ 1 MB checked on `Content-Length` and the stream **before** parsing; `GET /sync/pull` 60/min; `PATCH /setup/{block}` 60/min, 16 KB; `PUT /equipment-inventory` 20/hour, 16 KB; `POST /health-screenings` 5/day, 8 KB; `GET /food-setup/status` 30/min; `POST /plan-reviews` 10/hour, 16 KB; `POST /proposals/system` and `/proposals/{id}/decision` 10/hour, 8 KB. Over the limit → 429 with no detail.
- `recovery_scores` recompute on push is unchanged and includes `partial` sessions (§6.11.2).
- Not synced through this channel (REST + outbox instead): profile, setup state, equipment inventory, screening, Food setup.

### 7.19 Plan reviews, proposals and place change (Slice 5) **[v3]**

| Method | Path | Notes |
| ------ | ---- | ----- |
| POST | `/plan-reviews` | `{ client_id, plan_id, kind: week2 \| closing, function_version, decision_code, inputs_summary }`. The server recomputes the decision with the Python twin from the **synced** logs and stores both; **server wins** on mismatch (`plan_review_parity_mismatch`, no payload). **Eligibility from the server clock and the plan dates** (409 `review_not_due`: `week2` not before the second week; `closing` only in the last week, or in test mode for a partial mesocycle per §13.6), so a premature post cannot consume the single slot. **Retry-first lookup:** `(user_id, client_id)` is read first and returns the existing row; a **different** `client_id` for the same `(plan, kind)` → 409. Unique `(user_id, client_id)` and `(user_id, plan_id, kind)`. Returns the authoritative review and, when the decision needs the user, the proposal id |
| GET | `/plan-reviews/current` | Latest review of the active plan |
| POST | `/proposals/system` | **Client sends only the intent (BSEC-V3-002):** `{ client_id, origin: system_closing \| system_review \| system_place_change, plan_id, review_id }`. **No `diff`, `reason_key` or `reason_params` accepted** (any of them → 422): the **server builds the diff** from the review's `server_decision_code` and the Python twin of `closing.v1` (`build_diff_for_reason`, the Slice E property), and derives the reason keys from the review. `origin` is a closed `Literal` of the three system values (`coach` → 422, and the coach endpoints reject `origin <> coach`). `review_id` is **required** for `system_closing` and `system_review`: the server checks it belongs to `sub` and to `plan_id` and has no proposal yet. For `system_place_change` the server verifies the persistent-change evidence itself from synced `workout_logs.place` and unavailable-equipment reports (≥ 3 sessions, §13.6), never from a client claim. **No LLM.** Same validator and caps as coach proposals (§13.6), `base_plan_version` must match. Retry-first lookup on `(user_id, client_id)`, then one pending per origin (409 `proposal_pending`). **`plan_writes_allowed`** (not Blocked, not ActiveLimited, screening present) runs on create and accept. **Prerequisite:** BSEC-E-002 and E-004 closed (§13.6) before this endpoint exists |
| GET | `/proposals` | Returns every origin; each item carries `origin` |
| POST | `/proposals/{id}/decision` | Unchanged contract (`accept` / `dismiss`, idempotent, offline-queued). Accept of `new_mesocycle` creates plan version + 1 with `mesocycle_index + 1`; accept of `change_equipment` re-checks that the diff's `inventory_hash` still equals the current inventory, adopts that place and inventory and rebuilds the remaining sessions with the deterministic generator |

- **Decision never leaves the rule function.** The coach (LLM) can read a review or card **status** but cannot create, edit or re-issue `system_*` proposals (FR-E10); the coach endpoints reject `origin <> coach`.
- **Hand-off (FR-B29).** A system diff that changes days, minutes, steps or cardio, or adds a sport, sets `handoff_required` on the review. **Equipment-only (`change_equipment`) is not a nutrition handoff.** **T20 CLOSED** (nutrition-coach 2026-11-11, §15): runtime is a deterministic `nutrition_handoff_check` on `POST /proposals/system` when `handoff_required` — re-eval `walk_levels.v1` + `anchors.v2` flags (no LLM, no user-visible kcal). Allow → create proposal + `handoff_resolved_at`. Deny → 409 `handoff_unresolved` (fail-closed). **Until Step 141 ships the check, the server keeps refuse-all** (diff stored on the review, no proposal row, never listed by `GET /proposals`). See app-flow §7.0 table.
- **Body references** (`plan_id`, `review_id`) are resolved with `user_id = :sub` (wrong owner → 404) and backed by composite FKs `(user_id, plan_id) → training_plans (user_id, id)` and `(user_id, review_id) → plan_reviews (user_id, id)`. Plan creation and acceptance take row locks (`SELECT … FOR UPDATE` on the profile row at `/setup/training/complete`, on the plan row at accept) with `UNIQUE (user_id, version)` on plans and `UNIQUE (user_id, client_id)` on `plan_reviews` and `plan_proposals`, so two devices produce one plan.
- Allowed ops on system origins: only `change_days`, `change_equipment`, `new_mesocycle` and the function-produced `deload_week` / `swap_exercise`.
- **Week-2 and closing run on the device** (offline, NFR-01) and are re-verified by the server on sync.

### 7.20 Coach grounding, export and endpoint summary (v3) **[v3]**

- **Grounding (status only):** adds `Setup: training done|pending`, current plan week, today's routine item **kinds**, last session outcome (incl. `partial`) with counts, place (`gym` / `home`) and capability booleans (`can_pull`, `has_bench`, …), review/closing card **status** (pending / accepted / not now), `Food: ok | restricted` (**no reason**), the region key, an age **band** if needed. **Never:** date of birth, weights, loads, equipment weights, health-check answers, F3/F4 content, pain area detail (PRD Q3 default), walk values. Food and Sleep prescription lines are omitted while the screening or Food setup is missing (§7.15).
- **Typing (BSEC-V3-022):** grounding code receives only `FoodStatusPublic` (`ok | restricted`); `FoodFlagsOwner` is a different type used by the owner endpoint and export, so grounding cannot reach the flags. A grounding unit test asserts the prompt contains none of: date of birth or birth year, weights, loads, equipment weights, answers, pain detail, F3 / F4 content.
- **Emergency numbers:** the system prompt tells the model to use the tokens `[[emergency_number]]` and `[[crisis_number]]`; the server substitutes the localized text from `region_config.v1` for the user's region and, if the region is unverified or unknown, the phrase "your local emergency number". The model never writes a numeral for an emergency line; the coach eval set includes cases that fail on any raw emergency number (§13.7).
- **Export** `format_version: 2` (§6.14).

**Endpoint summary (v3):**

| Method | Path | Auth | Module | Status |
| ------ | ---- | ---- | ------ | ------ |
| GET / POST / PATCH | `/onboarding`, `/onboarding/consent`, `/onboarding` (screen 1) | JWT | onboarding | Changed (v3 shapes) |
| POST | `/onboarding/complete` | JWT | onboarding | Deprecated no-op for v3 |
| GET / PATCH | `/profile` | JWT | profile | Changed (`ProfileV3`) |
| GET | `/setup` | JWT | setup | New |
| PATCH | `/setup/{block}` | JWT | setup | New |
| POST | `/setup/training/complete` | JWT | setup | New (creates plan v1) |
| GET | `/food-setup/status` | JWT | setup | New (Agent 17) |
| POST | `/health-screenings` | JWT | screening | Changed (`answered_in`) |
| GET / PUT | `/equipment-inventory` | JWT | profile | New |
| POST / GET | `/plan-reviews`, `/plan-reviews/current` | JWT | proposals | New |
| POST | `/proposals/system` | JWT | proposals | New |
| GET | `/proposals` | JWT | proposals | Changed (`origin`) |
| POST / GET | `/sync/push`, `/sync/pull` | JWT | logs | Changed (new tables, `payload_version`) |
| GET | `/account/export` | JWT | account | Changed (`format_version: 2`) |
| GET | `/config/flags` | public | config | Changed (v3 flags, §11.3) |

New error codes: `days_not_offered`, `inventory_required`, `screening_required` (extended), `payload_too_large`, `workout_log_missing`, `proposal_pending`, `revision_conflict`, `review_not_due`, `handoff_unresolved` (§7.19). (`birth_date_required` was dropped with Option B.)

---

## 8. Health-data encryption (Slice A, reused in C)

### 8.1 Mechanism

**Application-level authenticated encryption, AES-256-GCM, via the `cryptography` package** (`cryptography.hazmat.primitives.ciphers.aead.AESGCM`), implemented in `back/app/shared/crypto.py`. Provider disk encryption (Neon/Supabase) stays as a second layer.

### 8.2 Envelope format

```
answers_ciphertext = 0x01 || nonce(12 bytes, os.urandom) || AESGCM(key).encrypt(nonce, plaintext, aad)
plaintext          = canonical JSON (sorted keys, no spaces):
                     {"answers":{"q1":false,…},"clearance_wording":[…],"flagged":["q5"],"obstetric":false,"v":"parq7.v1"}
aad                = b"health_screenings:" + user_id + b":" + row_id + b":" + questionnaire_version
encryption_key_id  = id of the key used (column)
```

The AAD binds the ciphertext to its row and user: copying a blob to another row fails authentication.

### 8.3 Keys

| Setting (env) | Content |
| ------------- | ------- |
| `HEALTH_DATA_KEYS` | JSON object `{ "<key_id>": "<base64 of 32 random bytes>" }` — all keys that may decrypt |
| `HEALTH_DATA_ACTIVE_KEY_ID` | key id used for new writes |

- Startup **fails** outside `development` if the active key is missing or not 32 bytes. In `development` only, a fixed dev key is allowed and logged as a warning.
- Rotation: add a new key, switch the active id, keep old keys for decrypt; optional re-encrypt script. Keys live in the hosting provider's secret manager, never in the repo or the client.
- API surface: `encrypt_json(obj, *, aad) -> (bytes, key_id)` and `decrypt_json(blob, key_id, *, aad) -> dict`; a `KeyProvider` protocol so a cloud KMS (envelope encryption) can replace env keys without touching callers.

### 8.4 Rejected alternatives

| Option | Why not |
| ------ | ------- |
| `pgcrypto` `pgp_sym_encrypt` | The key travels inside SQL text → visible in DB logs, `pg_stat_statements`, slow-query logs |
| Provider at-rest encryption only | Does not protect against DB dumps, read replicas, backups restored elsewhere, or SQL access by operators |
| Cloud KMS now | Not available on the chosen PaaS without extra infra; the `KeyProvider` port keeps the door open |

### 8.5 What stays plaintext and why

`health_screenings.status` (cleared/limited) and the clearance timestamp/kind are plaintext because routing, coach grounding and (Slice B) plan gating read them on every request. They are still special-category data: covered by consent, export, delete, never logged, never sent to analytics. **Agent 17 to confirm.**

### 8.6 v3 encrypted and sensitive records **[v3]**

| Record | Mechanism | AAD | Plaintext on the server |
| ------ | --------- | --- | ----------------------- |
| `food_setups.answers_ciphertext` | Same `shared/crypto.py`, same key set | `food_setups:<user_id>:<revision>` | None (completion lives in `user_profiles.food_setup_completed_at`) |
| Food ED / low-EA / obstetric trigger code | Existing `guardrail_reason_ciphertext` (**code only**, never free text) | existing | `weight_tracking_locked_at` (existing) |
| Per-set pain area | **Not stored on the set**: `pain_area_client_id` points to `pain_areas` (encrypted, existing) | existing | `exercise_logs.pain_flag` (boolean) |
| Date of birth | **Not stored** (Option B, §6.9.1). `birth_year` is plaintext (personal, not special-category) | — | `birth_year`, `age_confirmed_at` |
| Equipment inventory | Plaintext JSONB (personal, not special-category), accepted with CHECKs (ruling D5, §7.16) | — | The document |
| `health_screenings.status`, `GET /food-setup/status` | Plaintext `status` accepted (ruling D4): owner-only, `Cache-Control: no-store`, never logged with an identifier, never in analytics, cohort row-level output or LLM grounding beyond §7.20 | — | `status` |

Key rotation, startup checks and the `KeyProvider` port are unchanged. The `food_setups` decrypt path is used only by the owner-scoped `GET /food-setup/status`, the owner's export and the server-side recompute of branches; it is never used by coach grounding or analytics jobs.

---

## 9. Slice A — Frontend (Agent 12)

### 9.1 Navigation (React Navigation route names)

> **Superseded by §9.7 (v3)** for the onboarding stack (v3 has `Consent` and `AboutYou` only) and the tab set (`Today · Training · Food · Sleep`). The routes below are the built v2 navigation.

```
RootStack
├── Auth            (AuthStack)            account unknown / signed out
│   ├── Welcome
│   ├── Identify      (replaces Register; calls /auth/start)
│   └── Verify        (no purpose param)
├── Onboarding      (OnboardingStack)      account_state = onboarding
│   ├── Consent        screen 0
│   ├── AboutYou       screen 1
│   ├── HealthCheck    screen 2   (params: { mode: "onboarding" | "redo" })
│   ├── Body           screen 3
│   ├── Goal           screen 4
│   ├── Week           screen 5
│   ├── SleepBaseline  screen 6
│   └── PlanReveal     screen 7
├── Blocked                                 account_state = blocked
└── Main            (MainTabs)              active | active_limited
    └── TodayStack → Profile → ProfileHealthCheck, ProfileClearance, ProfileRedoHealthCheck (HealthCheck mode "redo"),
                               ProfileAboutYou, ProfileBody, ProfileGoalTraining, ProfileRecurringActivities,
                               ProfileSleep, ProfilePrivacyData
```

- `RootNavigator` renders exactly one branch from `useSessionStore().accountState` (`signed_out | onboarding | blocked | active | active_limited`). `OnboardingStack` sets `initialRouteName` from `routeForStep(step, screens)`.
- Back is always available inside onboarding (FR-A12); the hardware back on Consent exits to Auth only if the user signs out.
- Tabs stay `Today · Sleep · Exercise · Nutrition` in Slice A; the v2 tab set lands with Slice C behind `slice_c_today_v2`.

### 9.2 Screen behaviour (Slice A)

| Route | Behaviour |
| ----- | --------- |
| Identify | One field (email or phone), `POST /auth/start`. Network required: offline shows "Necesitas conexión para recibir el código". The current offline local sign-up path is removed outside `__DEV__` |
| Verify | `POST /auth/verify`, then routing §7.11. The `__DEV__` mock-code bypass stays dev-only |
| Consent | Policy summary + link (opens policy URL for the active locale), two required checkboxes: health-data consent and "I confirm I am 18 or older". Accept enabled only when both are checked. Secondary link "I'm under 18" → `age_confirmed: false` → Blocked |
| AboutYou | Birth year picker (default current year − 30), sex segmented (female / male / prefer not to say). Local age check: `currentYear − birthYear < 18` → Blocked immediately (server confirms on sync) |
| HealthCheck | 7 yes/no rows, no preselection; "None of these apply to me" sets all 7 to No visibly; Continue disabled until all 7 answered. On Continue: derive status locally (`deriveStatus`), store answers in SecureStore, enqueue. Limited → referral copy (safety-guardrails §8) before continuing |
| Body | Weight stepper (start 70.0, step 0.5) and height stepper (start 170, step 1) with direct numeric input |
| Goal | Goal (5 options), experience (3 options), vertical segmented |
| Week | Days slider 2–6, minutes chips, equipment segmented, other activity multi-select chips; each selected activity expands weekday chips + minutes + effort, all required |
| SleepBaseline | Slider 5–10 h, step 0.5, default = existing `target_sleep_hours` clamped |
| PlanReveal | Cleared: weekday chips preselected from days/week (default patterns from `plan_templates.v1.json`), count must equal days/week; summary card (§9.3). Limited: light-activity summary, no weekday picker. CTA "Start my plan" → `POST /onboarding/complete` (outbox) → Main |
| Blocked | Calm copy, suggestion of a qualified coach with a guardian, buttons "Delete my account" (`DELETE /account`) and "Sign out". No other navigation |
| ProfileHealthCheck | Status (cleared / limited + localized reason from flagged ids), "My doctor cleared me" → ProfileClearance (obstetric wording when required), "Redo health check" |
| ProfilePrivacyData | Policy link, "Download my data" (`GET /account/export` → file via `expo-file-system` in cache dir → `expo-sharing` → delete file after share), "Delete account" (two-step confirm) |

### 9.3 Reveal summary in Slice A (before the Slice B generator exists)

`front/src/plan/summary.ts` reads `rulesets/plan/plan_templates.v1.json` (Slice A subset: `mesocycle_weeks_by_status`, `split_by_days`) and returns `{ planNameKey, daysPerWeek, mesocycleWeeks, phaseKey, week: [{ weekday, sessionNameKey, minutes }], whyKey, assumptionKeys[] }`. With `slice_b_guided_plan = false` the CTA leads to the v1 Today; with it on (Slice B), the same card is fed by the full generator output. Split content is provided by the Training Coach.

### 9.4 Local data, cache and offline behaviour

**SQLite migration runner.** Replace the single-batch runner in `front/src/db/database.ts` with `MIGRATIONS: Record<number, readonly string[]>` applied in ascending order for every version greater than the stored one, each in its own transaction. `SCHEMA_VERSION = 2`.

**Migration v2 statements:**

```sql
ALTER TABLE users ADD COLUMN account_state TEXT NOT NULL DEFAULT 'signed_out';
ALTER TABLE users ADD COLUMN onboarding_step INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN onboarding_completed_at TEXT;
ALTER TABLE users ADD COLUMN onboarding_variant TEXT NOT NULL DEFAULT 'full';
ALTER TABLE users ADD COLUMN analytics_id TEXT;
ALTER TABLE users ADD COLUMN profile_json TEXT;            -- last ProfileV2 (server or optimistic)
ALTER TABLE users ADD COLUMN server_fetched_at TEXT;
CREATE TABLE IF NOT EXISTS onboarding_outbox (
  id TEXT PRIMARY KEY NOT NULL,       -- uuid
  seq INTEGER NOT NULL,               -- FIFO order
  op TEXT NOT NULL,                   -- consent | patch_screen | health_screening | complete
  payload_json TEXT NOT NULL,         -- never contains health answers (see below)
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error_code TEXT,
  created_at TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_onboarding_outbox_seq ON onboarding_outbox (seq);
```

Legacy `users.onboarding_complete` stays and is written as `onboarding_completed_at IS NOT NULL` for backward compatibility with existing hooks until they are migrated.

**Health data on device.** Answers are never written to SQLite. `expo-secure-store` keys (Android Keystore-backed):

| Key | Content | Lifetime |
| --- | ------- | -------- |
| `screening.pending.<client_id>` | `{questionnaire_version, answers, answered_at}` | Deleted after the POST returns 2xx |
| `screening.current` | `{status, effective_status, flagged_questions, requires_obstetric_clearance}` | Overwritten from `GET /health-screenings/current`; deleted on sign-out/delete |

The outbox `health_screening` entry holds only `{client_id}`; the sender reads the SecureStore payload at send time.

**Write path (every Continue):** validate with Zod → write optimistic `profile_json`, `onboarding_step`, `account_state` locally → append outbox entry → call `flushOutbox()` if online → navigate. Navigation never waits on the network.

**Flush (`front/src/onboarding/outbox.ts`):** strictly FIFO by `seq`; retry with exponential backoff (1 s → 60 s cap) on network errors, 5xx and 429; 401 → token refresh then retry; any other 4xx → mark `last_error_code`, stop the queue and trigger reconciliation. All ops are idempotent server-side (consent: unique index; patch: overwrite + max step; screening: `client_id`; complete: idempotent).

**Reconciliation (server wins):** on launch with tokens, on app foreground and on network regain: `flushOutbox()` first, then `GET /onboarding` (+ `GET /health-screenings/current` if a screening exists) and overwrite the local cache and session store. If the server state differs from the optimistic one (for example the queue stopped on a 422, or the account completed on another device), the server value is applied and the router moves the user there; when that sends an onboarding user back to an earlier screen, show a calm snackbar ("Necesitamos confirmar una respuesta"). Unsynced local answers are never discarded before their outbox entries have been attempted.

**Offline completion (FR-A14):** after verification, every onboarding screen and the reveal work offline. Completion sets local `onboarding_completed_at`, computes `account_state` from the local screening status, and routes to Main; the outbox delivers consent → screens → screening → complete in order on reconnect. First-time verification itself needs a network.

### 9.5 Sign-out, identity change, delete

`front/src/session/wipeLocalData.ts`: delete all SQLite user data (existing `deleteAllUsers` + `onboarding_outbox` + `sync_metadata` cursors), all `screening.*` SecureStore keys, tokens, TanStack Query cache, and call `posthog.reset()`. Called on sign-out, after `DELETE /account`, on Blocked → delete, and when a verified identifier differs from the cached one.

### 9.6 Front file map (Slice A)

| Path | Action |
| ---- | ------ |
| `front/src/navigation/types.ts` | Rewrite param lists (§9.1); drop `purpose` params |
| `front/src/navigation/RootNavigator.tsx` | Route from `accountState` |
| `front/src/navigation/AuthStack.tsx` | New (Welcome, Identify, Verify) |
| `front/src/navigation/OnboardingStack.tsx` | Screens 0–7, `initialRouteName` from step |
| `front/src/navigation/TodayStack.tsx` | Add Profile sub-screens |
| `front/app/onboarding/IdentifyScreen.tsx` | New (replaces `RegisterScreen.tsx`, deleted) |
| `front/app/onboarding/VerifyScreen.tsx` | No purpose; route from server state |
| `front/app/onboarding/ConsentScreen.tsx` | Rewrite (two checkboxes, policy link, under-18 link); remove `purpose === "login"` branch |
| `front/app/onboarding/{AboutYou,HealthCheck,Body,Goal,Week,SleepBaseline,PlanReveal}Screen.tsx` | New |
| `front/app/onboarding/OnboardingStepsScreen.tsx` | Delete |
| `front/app/blocked/BlockedScreen.tsx` | New |
| `front/app/profile/ProfileScreen.tsx` | Sections per FR-A17 linking to sub-screens |
| `front/app/profile/{HealthCheckStatus,Clearance,AboutYouEdit,BodyEdit,GoalTrainingEdit,RecurringActivitiesEdit,SleepEdit,PrivacyData}Screen.tsx` | New (edit screens reuse onboarding form components) |
| `front/src/onboarding/{screens.ts,limits.ts,validation.ts,ageGate.ts,outbox.ts,reconcile.ts,onboardingRepository.ts,useOnboardingState.ts}` | New |
| `front/src/screening/{deriveStatus.ts,questionnaire.ts,screeningStore.ts}` | New (`screeningStore` wraps SecureStore keys) |
| `front/src/plan/summary.ts` | New (reveal summary) |
| `front/src/api/{onboardingApi,screeningApi,accountApi,flagsApi}.ts` | New |
| `front/src/api/authApi.ts` | `start()`, `verify()` without purpose; remove `register`/`login` |
| `front/src/api/profileApi.ts` | ProfileV2 types, `PATCH` |
| `front/src/db/schema.ts`, `front/src/db/database.ts` | Versioned migrations, v2 |
| `front/src/repositories/userRepository.ts` | v2 columns, profile cache |
| `front/src/domain/types.ts`, `front/src/stores/appStores.ts` | `UserGoal` v2 (5 values; existing local values are a subset), `AccountState`, session store fields |
| `front/src/hooks/useBootstrapSession.ts` | Load cache → reconcile when online |
| `front/src/session/wipeLocalData.ts` | New |
| `front/src/analytics/{index.ts,events.ts,posthog.ts}` | PostHog wiring (§10) |
| `front/src/flags/{defaults.ts,flags.ts,useFlag.ts}` | Flags (§11) |
| `front/src/ui/{Checkbox,YesNoRow,NumberStepper,YearPicker,WeekdayChips,ChipMultiSelect,OnboardingProgress}.tsx` | New primitives (design with Agent 09) |
| `front/src/i18n/locales/{es,en}/{onboarding,profile,common}.json` | All new copy, both locales |
| `.maestro/flows/01-onboarding-to-today.yaml` | Rewrite for v2 flow; add `03-onboarding-resume.yaml`, `04-under-18-blocked.yaml` |
| `front/package.json` | Add `posthog-react-native` and its Expo peer deps (`expo-file-system`, `expo-application`; `expo-device`, `expo-localization` already present), `expo-sharing` |

### 9.7 Navigation v3 **[v3]**

```
RootStack
├── Auth        Welcome · Identify · Verify                  (unchanged)
├── Onboarding  Consent · AboutYou                           (v3: two routes; progress "1 of 1" copy dropped)
├── Blocked                                                  (unchanged)
└── Main (MainTabs: Today · Training · Food · Sleep)
    ├── TodayStack
    │   ├── Today (daily-routine list)
    │   ├── StrengthStack   SessionOverview → Exercise → SetLog → RestTimer → SessionFinish
    │   ├── ComplementaryChecklist · WalkForm · RestConfirm
    │   ├── CheckInSheet · Coach
    │   └── Profile → AboutYou (edit), Units, HealthCheck, GoalTraining (place, InventoryEdit), SleepEdit, FoodEdit, PrivacyData …
    ├── TrainingStack   TrainingHome · MyPlan · History · Proposals · FreeLog · ReviewCard
    ├── FoodStack       FoodHome · …
    └── SleepStack      SleepHome · …
Setup stacks (modal over Main, entered by the block gate, not by tab):
    TrainingSetupStack  HealthCheck(answered_in=training) · Goal · Experience · Week · Pain · OtherActivity · Place · Inventory · PlanReveal
    FoodSetupStack      HealthCheck(answered_in=food) · Goal · F1 · F2 · F3 · F4 · F5 · F6
    SleepSetupScreen    Baseline
CompleteYourData        one-time screen for legacy users (birth date, sex)         (§6.8)
```

- **Block gate.** `useBlockGate(block)` (pure state in `src/setup/gates.ts`): on first tab press, or on tapping a Strength / Complementary / Walk item, a Food row or a Sleep row in Today, route to the block's setup stack at `{block}_setup_step` when `{block}_setup_completed_at` is null. After completion the gate is a no-op. Strength additionally requires `training_setup_completed_at` **and** an existing screening; Food anchors, the weight-rate target and weight tracking require F4 (FR-D02); none of these is a flag, they are safety gates.
- **Back** is always available inside setup stacks; safety screens have no Skip; optional screens say "Skip" (FR-A12).
- v2 `nextAction.ts`, `TodayScreenV2` and the 8-screen `OnboardingStack` stay until their flags are retired (§11.3).

### 9.8 Local data, offline and outbox v3 **[v3]**

**SQLite migrations** (runner of §9.4, each in its own transaction; `SCHEMA_VERSION` 6 → 12, one version per slice):

| Version | Slice | Content |
| ------- | ----- | ------- |
| 7 | 1 | `users`: `unit_system`, `onboarding_flow_version`, setup timestamps and steps, `country`, `birth_year` (already cached in v2); **no date of birth anywhere on the device** (see below) |
| 8 | 2 | `equipment_inventory` cache (one row, document JSON, `revision`, `hash`) |
| 9 | 3 | `walk_logs`, `complementary_logs`, `rest_logs` (sync skeleton) |
| 10 | 4 | `exercise_logs` and `workout_logs` new columns (§6.11), `session_drafts` (local only, not synced) |
| 11 | 5 | `plan_reviews` cache, `plan_proposals.origin` |
| 12 | 6 | Sleep baseline fields on `users`; Food flags stay in SecureStore |

**Outbox (`onboarding_outbox`) ops added**, same FIFO / backoff / reconciliation rules (§9.4): `profile_patch`, `setup_step`, `setup_complete_training`, `inventory_put`, `recurring_put`, `plan_review_post`, `system_proposal_post`. **Schema lock (closes the open medium FSEC-DE-002 for the ops it touches):** each op's `payload_json` is validated by a strict Zod schema (`.strict()`, discriminated union on `op`); an unknown key or a health field is a test failure.

**Health and sensitive data on the device:**

| Data | Where | Rule |
| ---- | ----- | ---- |
| Health check answers | SecureStore `screening.pending.<client_id>` (unchanged) | The outbox holds the `client_id` only |
| Food F3 / F4 answers | SecureStore `food.pending.<client_id>` (new), then `food.flags` after derivation `{ed_signals, low_ea_signals, obstetric_or_lactation, clinical_exclusion, branches[]}` | Never in SQLite or navigation params; wiped on sign-out, delete and identity change |
| Pain area (setup step 4, per-set pain) | Existing `pain_areas` repository and `pain.active` SecureStore key | Per-set rows store only `pain_flag` and `pain_area_client_id` |
| Date of birth (typed on the data screen or in Profile) | **Held in component state only**; sent once in the `profile_patch` / `PATCH /onboarding` body. If the call is queued offline, the date lives in the outbox payload **only until ack or Blocked**, then the entry is wiped; never SecureStore, SQLite (`profile_json` included), navigation params, analytics or logs. The client computes 18+ locally for instant UI; the server wins | Option B. The device keeps `birth_year` and the approximate-age bounds computed from it (`age_bounds.v1`); weight and height stay in `profile_json`, as in v2 |
| Equipment inventory, loads, walk values | SQLite (personal, not special-category) | Never in analytics |

**Offline mini-onboardings (NFR-01).** Every setup step saves locally first (optimistic `setup_*` pointers on `users`), appends an outbox op and navigates without waiting; the **plan is generated on the device** at the reveal with `generatePlan` v2 and the server verifies on sync (§13.1). Completion timestamps are applied locally and reconciled from `GET /setup` (server wins, with the calm snackbar of §9.4 if the server sends the user back a step). Food branches are derived on the device from the bundled `food_branches.v1`, so the safety gate works offline; the server recomputes and wins.

### 9.9 Units on the client **[v3]**

- One module `front/src/units/`: `convert.ts` (twin of the Python function, same `units.v1` factors, round half-up **only at the output**), `format.ts` (`formatQuantity(q, unitSystem)`), `region.ts` (device region from `expo-localization`, **no location permission**; unknown region → `default`), `useUnits.ts` (current `unit_system`).
- Inputs (`WeightInput`, `HeightInput`, `LoadInput`, `InventoryWeightInput`) produce a `{value, unit}` quantity **as typed**; they never convert before saving. Toggling the unit re-renders history from the stored quantities (a 12 lb dumbbell shows 5.4 kg, stays 12 lb).
- Food units (oz, cups vs g, ml) follow the same toggle; grams of protein are always shown. Dumbbell and plate increments for the tester's region come from `units.v1` and are **flagged as an unvalidated market assumption** (Q-V3-14).
- Default `unit_system` and example food set come from `region_config.v1` for the live device region; the user's explicit choice wins forever after.

### 9.10 Guided session, routine and walk architecture **[v3]**

**Pure functions (TS; Python twin where noted in §5.1):** `routineForDay` (TS only, fixtures in TS, like `nextAction`), `walkLevels` (twin), `inventoryFeasibility` (twin), `generatePlan` v2 and `adjustSession` v2 (twins), `nextStep` (approach / probe / working set logic), `loadAvailability` (twin inside the generator), `substitute` (same pattern and muscle, inventory, pain, not repeated), `outcomeRule` (twin: ≥ 60 % of effective sets, compounds first → `done` / `adjusted`, else `partial`), `closeMesocycle` and `weekTwoReview` (twin), `placeChangeDetector` (TS), `weeklyReview` fixed so `liftsDown` comes from set data (known gap, app-flow §6.8).

**Daily routine (`Today`).** `routineForDay(day, plan, band, confidence, setup, screeningStatus, foodFlags, logs)` returns the ordered items (Strength / Complementary / Walk / Rest) with status derived from the logs; the first pending item carries the **only primary CTA**. Day boundary 04:00 reuses `dayBoundary.ts`. Rules for which item appears on which day (from `day_kinds`), **how many walk days per week, short walks, rest by band and the difference between a rest day and a non-strength day, come only from app-flow §5.1** (§13.5), not from this TRD.

**Guided session state machine.** A reducer `sessionReducer(state, event)` implements the flow of app-flow §6.3: events `START`, `LOG_SET`, `HOW(done | cant | pain | equipment)`, `SUBSTITUTE`, `SKIP_FOR_NOW` (moves the exercise to the end, never deletes it), `PAIN_SECOND_EXERCISE` / `STOP_SYMPTOM` (ends the session with the regional safety message), `FINISH`. Side effects are outside the reducer: write the set row, start the timer, persist the draft.

- **Resumable offline (FR-B22 f).** Each logged set writes its `exercise_logs` row to SQLite **immediately**; the draft (`session_drafts`: current exercise index, pending order, applied adjustment, probe state, `started_at`; no health answers) is saved after every event. The parent `workout_logs` row (duration, RPE, outcome, place) is written at **finish** because those columns are NOT NULL; the sync engine pushes a set row only when its parent exists locally. A draft from a previous 04:00 day is offered "Finish as partial" or "Discard"; nothing is dropped silently.
- **Rest timer** is **timestamp-based** (target instant, not a ticking counter), so backgrounding does not drift; skip, +15 s and vibration; durations come from `rest_classes` of the ruleset.
- **Substitution** needs the inventory and the catalog `substitutes[]`; with none available the screen says so and offers an alternative (never silent, FR-B24); the reason is a code.
- **No network call is made inside the session.** Only the optional "Ask the coach about this session" entry needs one.

**Walk form.** Two fields with one selector for the entry mode; the other value is shown as an estimate (1 min ≈ 100 steps, `[Heuristic]`, **form only**, never feeds steps of the day); the saved row stores the mode and one value (§6.11.3). Strings are reviewed for kcal / "burned" / "earned" in both locales.

**Complementary and Rest.** Checklist of 10–15 min items, done or skipped per exercise; Rest is a one-tap confirmation; neither blocks anything and both feed "Day closed".

### 9.11 Front file map v3 **[v3]**

| Path | Action |
| ---- | ------ |
| `front/src/navigation/{types,RootNavigator,OnboardingStack,TodayStack,MainTabs}.tsx` + new `TrainingSetupStack`, `FoodSetupStack`, `StrengthStack` | Per §9.7 |
| `front/app/onboarding/{ConsentScreen,AboutYouScreen}.tsx` | AboutYou becomes the single data screen (sex, date picker, weight, height, unit toggle); other onboarding screens are kept until `v3_onboarding_minimal` is retired |
| `front/app/training/setup/*`, `front/app/food/setup/*`, `front/app/sleep/SleepSetupScreen.tsx` | New mini-onboarding screens |
| `front/app/today/{TodayRoutineScreen,WalkFormScreen,ComplementaryScreen,RestConfirmScreen}.tsx`, `front/src/today/routine.ts` | New; `nextAction*.ts`, `TodayScreenV2` kept until retired |
| `front/app/training/session/*`, `front/src/training/{sessionReducer,sessionDraft,restTimer,substitute,nextStep}.ts` | New guided session |
| `front/src/plan/{generatePlan,adjustSession,applyDiff,validateProposalSafety,weeklyReview,closeMesocycle,placeChange}.ts` | Changed / new (v2 templates, inventory, new ops) |
| `front/src/units/*`, `front/src/setup/{gates,setupRepository}.ts`, `front/src/inventory/*`, `front/src/safety/regionConfig.ts` | New |
| `front/src/onboarding/{limits,validation,outbox*}.ts` | Limits v3, strict op schemas |
| `front/src/analytics/events.ts` | Allow-list v3 (§10.5) |
| `front/src/flags/defaults.ts` | v3 flags, `FLAGS_VERSION` bump (§11.3) |
| `front/src/db/{schema,database}.ts`, `front/src/repositories/*` | SQLite 7–12 (§9.8), new repositories |
| `front/src/i18n/locales/{es,en}/{setup,training,food,sleep,safety,routine}.json` | All v3 copy in both locales; `safety.json` holds the region number copy keys |
| `.maestro/flows/*` | New flows listed in §12.4; `01-onboarding-to-today` and `03-onboarding-resume` rewritten, scripts `e2e:onboarding*` renamed |

---

## 10. Analytics — PostHog (Slice A measurement infrastructure)

### 10.1 SDK and configuration

- SDK: **`posthog-react-native`** (Expo-compatible; peer deps `expo-file-system`, `expo-application`, `expo-device`, `expo-localization`).
- Env: `EXPO_PUBLIC_POSTHOG_KEY` (project key `phc_…`, public by design), `EXPO_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com`. Both in `front/.env` (gitignored). Missing key → analytics disabled silently. No personal API key (`phx_…`) ever in the app.
- Single client in `front/src/analytics/posthog.ts`; **do not** wrap the app in `PostHogProvider` with autocapture.

```ts
new PostHog(POSTHOG_KEY, {
  host: POSTHOG_HOST,
  captureAppLifecycleEvents: false,   // no "Application Opened" etc.
  enableSessionReplay: false,
  preloadFeatureFlags: false,         // flags come from our backend (§11)
  sendFeatureFlagEvent: false,
  disableGeoip: true,
  persistence: "file",
  flushAt: 20,
  flushInterval: 30_000,
});
```

Agent 12 verifies each option name against the installed SDK version and records any option that does not exist; the intent (no autocapture, no replay, no lifecycle events, no geo-IP, no flags) is binding.

**PostHog project settings (one-time, by the PO/Agent 16):** "Discard client IP data" on; person profiles for identified users only; no data pipelines or destinations; data region US (Cloud US, chosen by the PO).

### 10.2 Identity

- **No capture before verification.** The client is created opted-out; after `GET /onboarding` returns, call `posthog.identify(analytics_id)` with **no** `$set`/`$set_once` properties, then opt in.
- `analytics_id` is the server's `users.analytics_id` (random UUID, not the user id, not the identifier). After `DELETE /account` it no longer exists server-side, so PostHog events become unlinkable.
- Super properties via `register` limited to: `app_locale` (`es | en`), `flow_version` (`v2`). Nothing else.
- Default SDK properties: Agent 12 inspects one captured event in PostHog "Live events"; any property that can carry personal data (for example a user-set `$device_name`) is overridden to an empty value through the SDK's property override / before-send hook, or the SDK option is disabled. Agent 16 verifies.
- **Blocked:** the moment the client derives Blocked, call `posthog.optOut()` and `posthog.reset()`; no further events. The buffered `onboarding_screen_completed` for screens 0 and 1 is not sent (see 10.3).
- Sign-out / delete → `posthog.reset()`.

### 10.3 Event allow-list (Slice A)

> **v3:** extended by §10.5. The `variant` property of `onboarding_*` events and `next_action_shown` are retired by v3 (kept in the table as built).

`front/src/analytics/events.ts` declares the only events and properties the app may send; `trackEvent` drops any event or property not in the schema at runtime (and in `__DEV__` throws).

| Event | Properties (allowed values) | Fired when |
| ----- | --------------------------- | ---------- |
| `onboarding_screen_viewed` | `screen_index` 0–7, `variant` `full \| short` | Screen mounted (once per mount) |
| `onboarding_screen_completed` | `screen_index` 0–7, `variant` | Continue succeeded locally. **Screens 0 and 1 are buffered and sent together after screen 1 passes the age check**, so Blocked users never enter the funnel denominator |
| `onboarding_resumed` | `screen_index` 0–7, `variant` | App opened into onboarding at a step > 0 (new session) |
| `onboarding_completed` | `variant` | "Start my plan" (or the limited summary CTA) tapped |
| `account_export_requested` | — | Export started |

Never sent: answers, screening status, flagged questions, clearance, birth year/age, sex, weight, height, goal, experience, days, minutes, equipment, activities, weekdays, sleep baseline, identifier, any free text. Existing v1 events (`checkin_completed`, `index_viewed`, `coach_message_sent`, `beta_feedback_submitted`, `profile_prompt_shown`) are kept **without properties**; `trackScreen` (which misused `index_viewed`) is removed. Slices B–E extend the allow-list in this table through a TRD change, reviewed by Agent 16.

### 10.4 Metric computation (experiment-card §4)

| Metric | Computation |
| ------ | ----------- |
| Onboarding completion | distinct `analytics_id` with `onboarding_completed` ÷ distinct with `onboarding_screen_completed{screen_index=0}`, per weekly cohort of the latter's first timestamp |
| Per-screen drop-off | viewed(n) vs viewed(n+1) per `variant` |
| Median duration | `onboarding_completed.timestamp − onboarding_screen_completed{0}.timestamp`, completers |
| Resume-to-complete | users with `onboarding_resumed` that reach `onboarding_completed` within 7 days |
| Splits by goal / training status / ActiveLimited exclusion | **Not in PostHog.** Agent 26 joins a PostHog event export with a backend export of `(analytics_id, goal, training_experience, effective_screening_status at completion)` produced by an admin script run inside the backend environment; the joined file never leaves the team's controlled storage. The script is a Slice A deliverable (`back/scripts/export_cohort_attributes.py`) |

### 10.5 v3 event allow-list — events only, never values **[v3]**

Source: learning-log 2026-11-11 condition 3, PRD NFR-04 and NFR-14. Same mechanism as §10.3 (typed allow-list in `front/src/analytics/events.ts`, runtime drop of unknown events and properties, throw in `__DEV__`). **Every property is an enumerated value**; counts are **bucketed** (`0`, `1-5`, `6-10`, `11-15`, `16-20`, `21+`) so the allow-list stays enumerable. Allow-list changes go through a TRD change reviewed by Agent 16.

**Super properties (cohort tags, NFR-14):** `app_locale` (`es | en`), `flow_version` (`v3`), **`region_bucket`** (`US | CO | other`; the coarse bucket, never the raw country code, never GPS). The v2 super property value `v2` is retired. `region_bucket` is **self-reported** by the device: Agent 26 cross-checks it against the backend `country` / locale before reading a cohort (BSEC-V3-025).

| Event | Properties | Fired when |
| ----- | ---------- | ---------- |
| `consent_accepted` | — | Consent saved locally |
| `about_you_saved` | — | The data screen saved (completes onboarding); funnel A = consent → this |
| `unit_system_chosen` | `changed_from_default` (`true \| false`), `surface` (`onboarding \| profile`) | Unit toggle used or confirmed. **Boolean only, no unit value** (A-023) |
| `setup_started` | `block` (`training \| food \| sleep`) | First screen mounted for a block |
| `setup_step_completed` | `block`, `step` (training and sleep: the screen id of §6.9.3; **food: a coarse stage only**, `foods_meals` \| `safety_screens_done` \| `anchors_shown`, never F3 / F4 / F5 / referral ids) | A step saved. Carries **no answer**. **The sequence is the same on every branch:** a step that is auto-skipped (F5 where tracking is locked) still emits its completion event |
| `setup_exited` | `block`, `step` (same granularity as above) | The user leaves the flow before completion (Back out of the stack or app backgrounded inside it). **Abandonment** is derived analytically as `setup_started` without a later `setup_completed` (A-020). A referral card is part of the `anchors_shown` stage and has no event of its own |
| `setup_completed` | `block` | Completion instant of §6.9.3 |
| `health_check_completed` | `answered_in` (`training \| food`) | The shared check saved. **No status, no answers**; ActiveLimited share is a backend aggregate (below) |
| `inventory_started`, `inventory_completed` | `place` (`gym \| home`) | Inventory screen entered / saved. **No weights** (A-021) |
| `plan_days_offered` | `days_asked` (`2 \| 3 \| 4`), `days_offered` (`2 \| 3 \| 4`), `low_stimulus` (`true \| false`) | Reveal computed (A-021) |
| `plan_revealed` | — | Reveal screen shown (funnel B end). **Emitted for every user**, including an ActiveLimited user (their summary screen is the terminal screen), so the stream does not reveal the branch |
| ~~`plan_generated`~~ | — | **Removed from the v3 allow-list** (BSEC-V3-003): it existed only for users with a plan. Plan counts are a backend aggregate |
| `routine_item_shown`, `routine_item_opened` | `kind` (`strength \| complementary \| walk \| rest`) | Item rendered / tapped (A-026). **A light-activity item for an ActiveLimited user is reported as `walk`** so the status is not inferable |
| `routine_item_completed` | `kind`, `status` (`done \| adjusted \| partial \| skipped \| rested`) | Item resolved |
| `session_started` | `session_type` (`normal \| deload`) | Guided session started. **No `band`** (the pain override can make `red` mean "pain") and **no `minimal`** (a health-derived variant); `limited` is never reported (a limited user has no session) |
| `session_sets_logged` | `sets_logged` (bucket), `sets_planned` (bucket) | Session finished or exited. **Counts only**, no load, reps, RIR or rest (A-024) |
| `exercise_substituted` | — | A substitution. **No `reason`** (for a pseudonymous id, "substituted because of pain" is special-category state; BSEC-V3-003); no area, no exercise id. Substitution counts by reason are backend aggregates under the suppression rule below |
| `session_finished` | `outcome` (`done \| adjusted \| partial \| skipped`), `session_type` (`normal \| deload`) | Session closed. **No `band`.** Replaces the use of `session_logged` for plan sessions; `session_logged` keeps working for free logs and gains `partial` in its enum |
| `walk_logged` | `input_mode` (`minutes \| steps`) | Walk saved. **No value** |
| `complementary_completed` | `state` (`done \| partial \| skipped`) | Checklist closed |
| `review_card_shown`, `review_card_accepted`, `review_card_not_now` | `review_kind` (`week2 \| closing`) | Closing / week-2 card (A-025). Own series, not pooled with coach proposals. **No `decision` property**: the `decision_code` enum includes health and recovery states (`swap_for_pain`, `reactive_deload`, `cut_volume_or_deload`), so decision-level metrics are backend aggregates (BSEC-V3-003) |
| `place_change_card_shown`, `place_change_card_accepted`, `place_change_card_not_now` | — | Persistent place or equipment change proposal |

**Retired by v3:** `next_action_shown` (when the legacy engine is removed), the `variant` property of `onboarding_*`, `onboarding_resumed` (replaced by `setup_exited` + `setup_started` with a later step; kept until Slice 1 exits).

**Never sent (unchanged and extended):** health-check answers or status, Food answers and branches, pain areas or pain events, date of birth or age, weights, heights, equipment weights, loads, reps, RIR, rest, walk minutes or steps, goal, experience, any free text, identifiers, raw country.

**Stream-shape rule (BSEC-V3-003, hard).** No event, property or **sequence** may differ between a user on a safety branch and one who is not: no event exists only for limited, eating-signal, low-energy-availability or obstetric users; no property carries a health-derived value (`reason`, health `decision` codes, `red` band, `minimal`, `limited`). The allow-list contains no `pain`, no `decision`, no `red`. **Negative test** in `events.ts` (§12.4): a fixture replay of every branch (limited, ED, low-EA, obstetric, pain, clearance) yields **identical event-name sequences** to the unflagged path.

**Safety and branch counts are backend aggregates, not events (PRD §7 guardrails).** ActiveLimited share, eating-signal and low-energy-availability branch activations, share of pain episodes reaching 14 days, substitutions by reason, review decisions and in-session safety stops are computed by an admin script inside the backend environment (extension of `back/scripts/export_cohort_attributes.py`) with **small-cell suppression** and **no analytics_id join**; they never go to PostHog, because the existence of such an event for an identified user would itself be special-category data. **Threshold (Agent 17 ruling D10): k ≥ 10 for health-derived cells, k ≥ 5 for the rest, with complementary suppression** (a suppressed cell cannot be recovered by subtraction from a total).

**Per-region kill switch.** Besides the global `analytics_enabled`, the boolean flag `analytics_us_enabled` (default `true`; `false` drops capture for `region_bucket = US` only) lets the US cohort be stopped without touching Colombia (BSEC-V3-024 stays open for legal review; the US cohort is descriptive only, A-022).

**Metric mapping:** funnel A = `consent_accepted` → `about_you_saved`; funnel B = `setup_started{training}` → `plan_revealed`; per-step drop-off = `setup_step_completed` / `setup_exited` by block and step; never-opened-block share = users with `about_you_saved` and no `setup_started{block}` (the per-block lists are joined **inside PostHog on `analytics_id` only**, no values); routine funnel = `routine_item_shown → opened → completed` by kind; per-set completion = `sets_logged / sets_planned` buckets; closing series = `review_card_*{closing}`. All metrics read `region_bucket` and `app_locale`; US data is descriptive only (learning-gate condition 5).

**[v4]** The v4 allow-list (events only, same stream-shape rule) is §18.11. Do not add those events here and a second time in code.

---

## 11. Feature flags (NFR-11)

### 11.1 Mechanism

- **Source of truth: backend settings**, env var `FEATURE_FLAGS` (JSON object of booleans) merged over code defaults in `back/app/modules/config/flags.py`, served by `GET /config/flags`. Rollback = change env + redeploy (minutes), within the experiment-card 2-working-day rollback rule.
- **Client:** bundled defaults `front/src/flags/defaults.ts` (identical to backend defaults), cached in `sync_metadata` key `flags` after each fetch (launch, foreground). Offline uses the cache, then the defaults.
- **Server enforcement:** endpoints of a disabled slice return 404 `feature_disabled`; onboarding screens are computed from the variant pinned at consent.
- PostHog feature flags are **not** used: they would require network for evaluation, send flag-evaluation events, and couple safety-relevant gating to a third party.
- Flags are global (not per user). The waitlist arm is dropped (experiment-card §10.1 #3); per-user assignment can be added later as `user_profiles.experiment_arm` without changing this mechanism.

### 11.2 Flags

> **v3:** table below = v2 as designed. **Code reality (audit Nov 2026):** `FLAGS_VERSION = "2026-10-29.4"` and every flag defaults to `true` in `back/app/modules/config/flags.py` and `front/src/flags/defaults.ts` (security finding BSEC-D-007, Info). v3 flags and the retirement of these are in §11.3.

| Flag | Default at Slice A ship | Controls | Off means |
| ---- | ----------------------- | -------- | --------- |
| `onboarding_body_sleep` | `true` | Screens 3 and 6 in onboarding | `short` variant for new consents (app-flow §14 #1 fallback) |
| `analytics_enabled` | `true` | PostHog capture | Kill switch; no events |
| `slice_b_guided_plan` | `false` | Plan generation, Training tab, reveal plan content | v1 free logging + band; reveal shows inputs summary |
| `slice_c_today_v2` | `false` | Next-action Today, v2 tabs, pain question | v1 Today; pain triage copy stays |
| `slice_d_food_anchors` | `false` | Anchors, weight tracking | v1 adherence + hydration |
| `slice_e_coach_proposals` | `false` | Proposal generation and cards | v1 coach chat |

**Never behind a flag:** consent, 18+ gate, health screening, Blocked and ActiveLimited states, referral copy, export/delete, encryption, disordered-eating guardrails and no-deficit rules (when D ships).

### 11.3 v3 flags **[v3]**

Same mechanism as §11.1 (backend settings merged over code defaults, `GET /config/flags`, bundled client defaults identical to the backend). `FLAGS_VERSION` becomes **`2026-11-11.1`** and is bumped (`.2`, `.3`, …) on every flag or default change in either file, with a parity test that the two defaults lists are equal. **All v3 flags default `false` at the commit that adds them**; the founder turns each on per environment when its slice exit gate is green (§11.2 note: the legacy flags are all `true` in code today).

| Flag | Slice | Controls | Off means | Requires (on) |
| ---- | ----- | -------- | --------- | ------------- |
| `v3_onboarding_minimal` | 1 | Consent → one data screen → Today; `unit_system`, full date asked (not stored; `birth_year` persisted); per-block setup pointers read by the client | New consents get the legacy 8-screen v2 flow (`birth_year` is the same field in both flows) | — |
| `v3_training_setup` | 2 | Training gate, the 9-step mini-onboarding, inventory, shared `health_screenings.answered_in`, plan v1 from `plan_templates.v2` | Legacy: plan v1 is created by `POST /onboarding/complete` as in v2 (needs the legacy flow's answers) | `v3_onboarding_minimal` |
| `v3_today_routine` | 3 | Daily routine list, Walk and Complementary items, Rest confirmation, `walk_logs`, `complementary_logs`, `rest_logs` | v2 `nextAction` Today | `v3_training_setup` |
| `v3_guided_session` | 4 | Per-set session, session types, set logs, `partial`, `catalog v2`, `plan_templates.v2` sessions, local session drafts | v2 session screen and v2 free logging; `exercise_logs` optional as in v2 | `v3_training_setup` |
| `v3_mesocycle_closing` | 5 | `closing.v1` / `plan_reviews`, week-2 review for v3, place and equipment change proposals, `diff.schema.v1` 1.1.0 ops, new validator checks | v2 weekly review and coach proposals only; the new ops are rejected server-side (`feature_disabled`) | `v3_guided_session` |
| `v3_food_setup` | 6 | Food gate, F1–F6, `food_setups`, `anchors.v2` branches, `GET /food-setup/status`, Food rule for walk level 3 | v2 Food with anchors (no F3 / F4); **T17: this is the unsafe direction**, see below | `v3_training_setup` |
| `v3_sleep_setup` | 6 | Sleep gate and baseline step | v2 Sleep (body and sleep baseline from legacy onboarding) | `v3_onboarding_minimal` |
| `analytics_us_enabled` | 1 | Per-region analytics kill switch: capture for `region_bucket = US` (BSEC-V3-003 item 7). Not a v3 build flag: default `true` (like `analytics_enabled`) | US events dropped on the device; Colombia unaffected | `analytics_enabled` |
| `sex_prefer_not_to_say` | 1 | Reserved for PO decision Q-V3-12: re-adds a third sex option with the neutral-estimate rule | Binary sex only (the v3 default of app-flow §4) | `v3_onboarding_minimal` |

**Legacy flags retired per slice** (removed from both defaults lists and from code in the cleanup commit that follows the slice's exit gate, never in the same commit that turns the v3 flag on): `onboarding_body_sleep` (Slice 1), `slice_b_guided_plan` and `slice_c_today_v2` (Slices 2–3), `slice_d_food_anchors` (Slice 6), `slice_e_coach_proposals` (Slice 5, once system proposals subsume the weekly review). `analytics_enabled` stays (kill switch).

**Interplay and rollback.**

- A flag can be turned off **without data loss** because the expand-phase migrations dual-write the legacy mirrors (§6.8): `equipment` from the inventory, `weight_kg` / `height_cm` from typed values. After the contract migration `0013` that guarantee ends for the columns it drops; **`0013` ships only after the corresponding flags have been on for one full beta cycle**, and rollback after `0013` is a forward fix, not a flag flip.
- Turning `v3_training_setup` off while users have `training_setup_completed_at` set: they keep their v3 plan (plans are rows, not flag-driven); legacy screens show them as onboarded.
- A user mid-setup when a flag flips keeps the step pointer; the screens reappear when the flag is back on.
- Server enforcement: endpoints of a disabled flag return 404 `feature_disabled`, except the **safety gates**, which are not behind a flag.
- **Food rollback is asymmetric.** Turning `v3_food_setup` off re-exposes v2 anchors to users who never answered F3 / F4. Therefore the server applies the safety gate "no anchors, no weight target, no weight tracking without `food_setup_completed_at`" **in both modes once Slice 6 has shipped** (flag off only changes the screens, not the gate) (T17).

**Never behind a flag (v3 additions):** the 18+ date gate, the shared health check and its gating of Strength and light-activity, the Food F3 / F4 safety branches, the regional emergency copy resolution and the "US numbers unverified" fallback, the minimal-session shape for yellow / red, the no-kcal and no-"burned" copy rules.

**[v4]** Five `v4_*` flags, the `FLAGS_VERSION` bump, and what stays on when they are off are in §18.12. The code value to bump is `2026-11-16.1`, not the `2026-11-11.1` string in the table above.

---

## 12. Slice A — Tests

### 12.1 Backend (pytest)

Infrastructure: add dev deps `pytest-asyncio`, `httpx`; `back/tests/conftest.py` with an async Postgres engine from `TEST_DATABASE_URL`, `alembic upgrade head` once per session, transaction-rollback per test, `httpx.AsyncClient(app=…)`. CI: add a `postgres:16` service to `.github/workflows/backend.yml` and set `TEST_DATABASE_URL`, `HEALTH_DATA_KEYS`, `HEALTH_DATA_ACTIVE_KEY_ID` (test key).

| File | Cases |
| ---- | ----- |
| `tests/migrations/test_0002.py` | Upgrade from `0001` with one profile per old goal → `health`, `performance`, `fat_loss`; new columns NULL/defaults; downgrade succeeds and maps back; constraints reject out-of-range weight, height, minutes, weekdays 0/8 |
| `tests/screening/test_rules_parity.py` | Every `rulesets/screening/fixtures/*.json` → expected status, flagged ids, obstetric flag |
| `tests/shared/test_crypto.py` | Round trip; wrong AAD fails; unknown key id fails; rotated key still decrypts old blobs; ciphertext bytes do not contain the plaintext; startup fails without key outside dev |
| `tests/auth/test_start_verify.py` | Same response body/status for new, pending, active identifiers; verify writes **no** consent; verify returns `account_state` and step; deleted user's access token → 401 |
| `tests/onboarding/test_consent.py` | `age_confirmed=false` → blocked, no consent rows; true → two rows, idempotent on replay; outdated policy → 422 |
| `tests/onboarding/test_patch.py` | Step order (409), max step never decreases, ranges per screen (422 with field names and no values in body), birth year boundary (= 18 eligible, 17 blocked and fields nulled), screen 5 replaces activity set and clears weekdays on days change, short variant rejects screens 3/6 |
| `tests/onboarding/test_complete.py` | Missing screens → 409 with list; weekday count mismatch → 422; limited without weekdays → ok; idempotent |
| `tests/screening/test_api.py` | POST before consent → 409; response has only `status`; replay same `client_id` → 200; same id different answers → 409; redo supersedes (one current row); `GET current` returns ids not answers; clearance kind mismatch → 422; clearance on cleared → 409; effective status cleared after clearance |
| `tests/profile/test_profile.py` | PATCH before completion → 409; v1 PUT alias still works; `other_activities` derived; recurring activity of another user → 404 |
| `tests/account/test_export_delete.py` | Export contains decrypted answers and all tables, `Cache-Control: no-store`, rate limited; delete cascades to `health_screenings` and `recurring_activities`; blocked user may export and delete but gets 403 on `/sync/push` and `/coach/messages` |
| `tests/coach/test_grounding.py` | Grounding text contains the screening status line and none of: question ids, clearance kind, "pregnan", answer values |
| `tests/test_logging_hygiene.py` | With `caplog`/structlog capture, a full onboarding run produces no log record containing answer keys, birth year, weight or height values |
| `tests/onboarding/test_limits.py` | Literal values equal the table in §7.3 |
| `tests/test_retention.py` | Purge removes superseded screenings older than 365 days and blocked accounts older than 30 days, keeps others |

Also: `ruff`, `mypy --strict` clean.

### 12.2 Frontend

| Check | Scope |
| ----- | ----- |
| `pnpm typecheck`, `pnpm lint` | Whole app |
| `src/screening/__tests__/parity.test.ts` | Same fixtures as backend |
| `src/onboarding/__tests__/limits.test.ts` | Literal values equal §7.3 |
| `src/onboarding/__tests__/ageGate.test.ts` | Boundary 18 eligible, 17 blocked, future year invalid |
| `src/onboarding/__tests__/screens.test.ts` | `routeForStep` for both variants, progress "n of N" |
| `src/onboarding/__tests__/outbox.test.ts` | FIFO order; stop on 4xx; retry on network/5xx/429; health payload read from (mocked) SecureStore and deleted after 2xx; never present in `payload_json` |
| `src/onboarding/__tests__/reconcile.test.ts` | Server state overwrites optimistic cache; outbox flushed before pull |
| `src/analytics/__tests__/events.test.ts` | Unknown event or property dropped; screens 0/1 buffered until age check; nothing sent when blocked or before identify |
| `src/plan/__tests__/summary.test.ts` | Mesocycle weeks 4/6/8; split per days 2–6 |
| Maestro | `01-onboarding-to-today` (full v2 path), `03-onboarding-resume` (kill app at screen 4 → reopen at 4), `04-under-18-blocked` |

Jest `roots` currently only include `src/`; keep tests there.

### 12.3 Definition of done (Slice A)

All tests above green in CI, parity job extended to `rulesets/screening/fixtures`, Agent 16 and Agent 17 reports with no open Critical/High, Agent 15 AA review of Consent, HealthCheck (yes/no list), steppers, weekday chips and Blocked.

### 12.4 v3 tests **[v3]**

Per-slice definition of done is in `implementation-plan.md`; this is the test inventory. Parity fixtures live in `rulesets/<area>/fixtures/` and are run by **both** pytest and jest; the CI parity job gains the new directories. Case-by-case QA scripts are in `qa-mvp-checklist.md`.

**Backend (pytest)**

| File | Cases |
| ---- | ----- |
| `tests/migrations/test_0007_0013.py` | Upgrade from `0006` with seeded v2 users: **no `birth_date` column exists**, `birth_year` and `age_confirmed_at` are kept untouched, `country` has no default and legacy rows get `region_source = 'legacy_default'`; mirror clamp keeps edge values (66.2 lb, 551.1 lb, 48 in, 90 in) inside the v2 CHECKs; `unit_system = metric`; inventory built from the old enum (`gym` → full gym, `bodyweight` → bodyweight, `home_dumbbells` → `weights_known = false`); setup timestamps backfilled as §6.8; `answered_in = 'onboarding_v2'`; enum `partial` added in its own revision (`0010a`); downgrade of each revision except `0013` works; dual-write keeps legacy mirrors equal; `0013` refused while mirrors differ |
| `tests/units/test_convert.py` | Exact factor 0.45359237, round half-up at output only, 2.2 lb → 1.0 kg, 5 ft 11 in ↔ 180.3 cm, inches stored as total inches; stored value and unit unchanged after toggling `unit_system` |
| `tests/onboarding/test_v3.py` | Order consent → data screen (409 otherwise); date-of-birth boundaries on the **server UTC date** (18th birthday today = eligible, day before = blocked; for a minor **only `blocked_at` is written**, asserted by a row diff; for an adult only `birth_year` + `age_confirmed_at`, and no column, log line, 422 body or Sentry fixture contains the date), `age_bounds.v1` fixtures (P1 shown at `age_min ≤ 50`, ≥ 45 prompt at `age_max ≥ 45`, year-start edges), lb / in edge values (66.0 lb, 47 in, 91 in, 551.0 lb → 422; 66.2, 48, 90, 551.1 accepted), `device_region` outside the ISO list discarded and `country` has no default, no `prefer_not_to_say` accepted unless the flag is on, completion implicit on the data screen, `POST /onboarding/complete` deprecated but idempotent, flags off → legacy route |
| `tests/setup/test_setup_api.py` | Step pointer monotonic per block; completion idempotent (first instant kept); Food completes at F4; Training completion creates plan v1 once; Strength endpoints 409 `setup_required`; shared check not asked twice (second block sees `answered_in = training`) |
| `tests/screening/test_answered_in.py` | One current row per user; `answered_in` set by the first block; redo supersedes; status identical for both blocks |
| `tests/inventory/test_inventory.py` | Schema validation (`.strict`), feasibility function parity, `weights_known = false` keeps home plan feasible with the documented fallback, revision conflict → 409, owner-scoped |
| `tests/plan/test_generator_v2_parity.py` | `rulesets/plan/fixtures/v2/*` for generator 2.0.0: place × inventory × days (2–4 offered, 5–6 never) × experience; low-stimulus case; catalog v2 fields; `pull_up` / `dip` / `inverted_row` fixes |
| `tests/walk/test_walk_levels_parity.py` | `rulesets/walk/fixtures/*` (walk levels, level 3 needs F4 and no ED signals). Week-structure fixtures **per S (2, 3, 4) × band (green, yellow, red) × flag (none, `low_ea_signals`, `ed_signals`)** as app-flow §12.2b requires: `day_kinds` pattern, goal, short-walk visibility, rest by band, weekly planned minutes never above the level's nominal target (§13.5) |
| `tests/logs/test_set_logs.py` | Per-set row validation: load + unit, reps xor seconds, RIR range, `set_state`, `pain_flag` without area text, `rest_seconds_actual`; sync push of sets with a missing parent is **rejected** (`workout_log_missing`), never parked; clock-clamp, per-day quotas, date window and parent-tombstone cascade of §7.18; `walk_logs.level_applied` never NULL for `done` rows; `partial` counts as load in the recovery ruleset (existing fixtures + new) |
| `tests/logs/test_walk_complementary_rest.py` | Minutes xor steps, `input_mode` stored, no kcal fields, idempotent replay, caps from §7.17 |
| `tests/proposals/test_safety_v3.py` | Each new op rejected when: inventory infeasible, place mismatch, days > 4, minimal session malformed, swap outside `substitutes`, +2 sets/muscle/week exceeded, plan version mismatch; server re-verification of a client-computed `plan_reviews` (server wins) |
| `tests/plan/test_closing_parity.py` | `rulesets/closing/fixtures/*`: every outcome of `closing.v1`; `test_mode` fixes the mesocycle at 4 weeks and runs the week-2 review through the **same function** limited to its four outcomes (keep, reactive deload, swap for pain, reduce days or minutes) |
| `tests/safety/test_region_config.py` | Every region resolves to keys; `copy_verified = false` yields the "local emergency number" fallback; coach eval cases fail on any raw emergency numeral (token substitution) |
| `tests/food/test_food_setup.py` | Envelope round trip with `food_setups` AAD; trigger codes only (no free text accepted); locking branch sets `weight_tracking_locked_at`; no anchors without `food_setup_completed_at` in both flag modes (T17); `GET /food-setup/status` returns flags only |
| `tests/test_logging_hygiene.py` (extended) | A full v3 run (data screen, health check, F3 / F4, sessions) logs no birth date, weight, height, load, pain area, F-answer, walk value |
| `tests/account/test_export_delete.py` (extended) | Export `format_version = 2` includes new tables, decrypted `food_setups`; delete cascades to every new table |
| `tests/analytics/test_allowlist_doc.py` | The backend aggregate script applies small-cell suppression (k ≥ 10 health cells, k ≥ 5 others, complementary suppression) |
| `tests/proposals/test_system_origin.py` | Two-user suite: user B posts user A's `plan_id` / `review_id` → 404; `system_closing` without `review_id` → 422; any client `diff`, `reason_key` or `reason_params` → 422; `origin = coach` on the system endpoint → 422; Blocked or ActiveLimited user → 403/404; handoff diff → 409 `handoff_unresolved`, never listed and not acceptable; accepted proposal's `output_hash` equals the server-built one; same `client_id` twice → same response; two-device accept → one plan; `closing` on day 1 → 409 `review_not_due` |

**Frontend (jest)**

| File | Cases |
| ---- | ----- |
| `src/units/__tests__/convert.test.ts` | Same fixtures as backend; typed values preserved on toggle |
| `src/onboarding/__tests__/{ageGate,limits,outboxStrict}.test.ts` | Date gate (local precompute, server wins; the date is never persisted to SecureStore / SQLite and the outbox entry is wiped on ack or Blocked); `age_bounds.v1` parity with the backend; limits table v3 equals §7.17; every outbox op payload validated strictly, no health keys |
| `src/analytics/__tests__/branchSequences.test.ts` | Fixture replay of every branch (limited, ED, low-EA, obstetric, pain, clearance) yields event-name sequences identical to the unflagged path; the allow-list has no `pain`, `decision`, `red`, `reason`, `plan_generated` (BSEC-V3-003) |
| `src/setup/__tests__/gates.test.ts` | Strength locked until Training setup + screening; Food anchors locked until F4; per-block resume from step pointer, offline |
| `src/today/__tests__/routine.test.ts` | Items per day, one primary CTA, "Day closed" rule, 04:00 boundary, ActiveLimited sees light activity reported as `walk` |
| `src/training/__tests__/{sessionReducer,nextStep,substitute,outcomeRule,restTimer}.test.ts` | Flow of app-flow §6.3: "can't", pain, second-exercise pain stop, equipment unavailable, skip-for-now keeps the exercise; rest timer by timestamp; `partial` at < 60 % of effective sets; resume from draft; draft of a previous day offers finish / discard |
| `src/plan/__tests__/{generatePlan.v2,closeMesocycle,placeChange,applyDiff}.test.ts` | Parity fixtures; diff ops; place-change detector (≥ 2 sessions in 14 days or ≥ 3 cannot / equipment reports) |
| `src/analytics/__tests__/events.v3.test.ts` | Allow-list v3 exactly; counts bucketed; **no property named like a value** (weight, load, birth, area); `region_bucket` only `US \| CO \| other`; limited status never emitted; `routine_item_*` for limited users reports `walk` |
| `src/safety/__tests__/regionConfig.test.ts` | Keys resolved offline, unverified US falls back |

**Maestro** (flows in `.maestro/flows/`; **`01-onboarding-to-today` and `03-onboarding-resume` are rewritten, scripts `e2e:onboarding` and `e2e:onboarding-resume` are renamed `e2e:onboarding-v3` and `e2e:setup-resume`** to match): `onboarding-v3 → Today` (consent, data screen, imperial and metric), `setup-resume` (kill mid-step in each block), `training-setup-to-reveal`, `strength-locked-until-setup`, `guided-session-cant-pain-sub`, `session-partial`, `walk-minutes-and-steps`, `closing-card`, `place-change`, `health-check-once`, `04-under-18-blocked` (date version), `emergency-copy-by-region`.

**Definition of done (any v3 slice):** all of the above for the slice green; parity directories extended; `FLAGS_VERSION` bumped; Agents 16 and 17 report no open Critical/High; Agent 15 AA review of the new components (date picker, unit toggle, steppers, set logger, rest timer, routine list, inventory form, yes/no lists, review cards); the flag stays off until the founder turns it on.

---

## 13. Slices B–E — outline (enough to keep Slice A open-ended)

### 13.1 Slice B — Plan & Training

**Data (migration `0003_slice_b_plan`):**

| Table | Key columns | Notes |
| ----- | ----------- | ----- |
| `training_plans` | `id`, `user_id`, `client_id`, `version` int, `status` (`active \| superseded`), `template_version`, `generator_version`, `inputs_snapshot` jsonb (profile fields + recurring activities + effective screening status), `inputs_hash` (sha256 of canonical snapshot), `mesocycle_weeks`, `starts_on`, `ends_on`, sync skeleton | Partial unique `(user_id) WHERE status = 'active'` |
| `plan_sessions` | `id`, `plan_id`, `client_id`, `week_index`, `day_index`, `weekday`, `scheduled_on`, `kind` (`strength \| cardio \| recovery \| recurring_block \| deload`), `name_key`, `planned_minutes`, `exercises` jsonb, `recurring_activity_id` nullable, `priority` bool, `moved_from` nullable, sync skeleton | Recurring blocks reference `recurring_activities.id` from Slice A |
| `workout_logs` (extend) | `plan_session_client_id` nullable, `outcome` (`done \| adjusted \| skipped \| replaced`) nullable, `band_applied` nullable, `source` (`free \| plan \| recurring`) default `free` | Load stays `rpe × duration` over rows where outcome not in (`skipped`, `replaced`): **the recovery ruleset is unchanged**. Drop the client-side `uq_workout_logs_day` index (free log + session on the same day) |
| `exercise_logs` | `id`, `user_id`, `client_id`, `workout_log_client_id`, `exercise_id`, `set_index`, `load_kg` numeric(5,1), `reps`, `rir`, sync skeleton | Optional detail (FR-B09) |

**Logic:** `generatePlan(inputs, templates) → Plan` and `adjustSession(session, band, confidence, painAreas, templates) → Prescription` as pure functions: TS in `front/src/plan/`, Python twins in `back/app/modules/plan/domain/`, fixtures in `rulesets/plan/fixtures/`. The client generates offline at reveal and on regeneration; the plan syncs via `/sync/push` (new table keys). The server regenerates with the Python twin and compares `inputs_hash` + output hash; on mismatch the server plan wins and a `plan_parity_mismatch` error is logged (no payload). `POST /onboarding/complete` creates plan v1 in the same transaction when the flag is on. Weekly review rules run on the client and emit a proposal request (E). Missed/move/replace are session field updates through sync. Regeneration on profile change (FR-A18) creates a new version starting next ISO week; old sessions keep their plan id.

**Gating:** generation requires `effective_screening_status = cleared`; ActiveLimited gets the light-activity card from `plan_templates` (no plan row).

### 13.2 Slice C — Today, check-in, Sleep

- **Next-action engine** `front/src/today/nextAction.ts`: pure function of (local time with 04:00 day start, sleep log, check-in, today's prescription, food log, rest day, account state) → action id; fixtures in TS only (server never needs it).
- **Pain areas** (`pain_areas`): `id`, `user_id`, `client_id`, `area_ciphertext` (AES-GCM, same crypto module, AAD `pain_areas:<user>:<id>`), `reported_on`, `cleared_on`, `evaluation_prompted_at`, sync skeleton. Plaintext only `active` derived from `cleared_on IS NULL`. On device the active area list lives in SecureStore (`pain.active`) because `adjustSession` needs it offline.
- `daily_checkins` gains `pain_reported` boolean (plaintext; yes/no only).
- `notification_preferences` gains `session_reminder_enabled`, `food_reminder_enabled` (default false), `proposal_ready_enabled`, `red_band_alert_enabled`, `green_band_alert_enabled`; session reminders only on `plan_sessions.scheduled_on`.
- Short-variant users: Today asks Body and Sleep baseline in week 1 via `PATCH /profile`.

### 13.3 Slice D — Food

- `body_weight_logs`: `id`, `user_id`, `client_id`, `measured_on`, `weight_kg` numeric(4,1), sync skeleton. Weekly averages and trends computed on device.
- `rulesets/nutrition/anchors.v1.json` + `computeAnchors(profile, effectiveScreening, obstetricFlag)` in TS and Python (Python used by coach grounding); fixtures cover BMI < 30 / ≥ 30 reference weight and every goal; no kcal or macro fields exist in the schema.
- Guardrail state: `user_profiles.weight_tracking_locked_at` + reason inside an encrypted envelope (detection criteria pending PRD Q4). Obstetric flag comes from `GET /health-screenings/current` (`requires_obstetric_clearance`) cached in SecureStore.

### 13.4 Slice E — Coach proposals

- `plan_proposals`: `id`, `user_id`, `plan_id`, `base_plan_version`, `diff` jsonb, `reason_key`, `reason_params` jsonb (numbers from the user's own logs only), `status` (`pending \| accepted \| dismissed \| rejected_invalid \| expired`), `validator_version`, `created_at`, `decided_at`, `decision_client_id`. Partial unique `(user_id) WHERE status = 'pending'` enforces FR-E07.
- Diff schema `rulesets/proposals/diff.schema.v1.json`: ops `add_sets`, `remove_sets`, `swap_exercise`, `deload_week`, `move_session`, each with typed targets. LLM output is parsed with a strict Pydantic model (`extra="forbid"`); anything else is `rejected_invalid` and never sent to the client.
- Server validator `back/app/modules/proposals/domain/validate.py`: weekly sets per muscle within template range, RIR ≥ 0, exercise allowed by equipment and not loading an active pain area, session minutes ≤ user minutes, plan version matches. TS `applyDiff` with fixtures shared with the Python `apply_diff`.
- Endpoints: `POST /proposals/requests` (client weekly review asks), `GET /proposals`, `POST /proposals/{id}/decision` `{decision: accept | dismiss, client_id}` (idempotent, queued offline in the outbox pattern of §9.4). Accept creates a new plan version from the next session.
- Grounding adds plan week, today's prescription, last outcome; screening and pain remain status-only (PRD Q3 default).

### 13.5 Daily routine, week structure and walk wiring (Slice 3) **[v3]**

**Authority.** The walk and week-structure rules are defined **only** in app-flow §5.1 ("Week structure and day kinds", "Walk form and levels", C1 / C2) and §6.8. Re-read on 2026-11-11 after the Training Coach's clarification: **"days per week" means strength days (2, 3, 4)**; the plan adds complementary days, walk days and exactly one rest day by a fixed 7-day formula; a **non-strength day** is an umbrella for `complementary`, `walk` and `rest` and is **not** a synonym of rest day; the weekly walk goal is a count of **walk days** (a logged deliberate walk above the minimum, on any day). This TRD does not copy the numbers; the evaluator files copy them from app-flow when written (§5.1) and the fixtures protect them.

**What the architecture wires:**

| Concern | Where it lives |
| ------- | -------------- |
| Which weekdays are `strength` | User choice at the Week step (§7.14 step values); the only user-picked part |
| Pattern of `complementary`, `walk` and `rest` days | **Generator output** `day_kinds` (§6.12.3), produced by `generatePlan` v2 from the strength weekdays, the recurring activities (a hard activity occupies a non-strength day and replaces that day's complementary or walk item) and the placement constraints of app-flow §5.1; Python twin validates the shape (one `rest`, strength count = days asked, formula per S) |
| Walk targets, goal, short-walk visibility, levels offered | `walk_levels.v1` evaluator (inputs: level, food flags, band, screening, `day_kind`, week count) |
| Weekly walk-day count | **Derived** from `walk_logs` per ISO week (Monday start); never stored; the client shows a count up (no countdown, no streak) |
| Rest by band | Derived by `routineForDay` from band + `day_kinds`; **not** stored and not rescheduled; does not consume the planned rest day |
| `ed_signals`, `low_ea_signals` effects (no goal / no short walks) | Inputs of `walk_levels.v1`, read from the cached `food.flags` on the device and from `food_setups` on the server |
| Complementary rows | `plan_sessions` with kind `complementary` (so the checklist has a plan anchor and sync identity); walk and rest have no plan rows |
| ActiveLimited | No `day_kinds`, no levels, no goal: only the light-activity card |
| Moving a missed strength session | The `move_session` op (and the client's "next free day") may target only a `walk` or `complementary` day, **never `rest`**: enforced in the validator (§13.6) and in the client |
| Level 1 offer after < 2 walk days in 3 weeks; level 3 as the single change of a review window | `system_review` proposal with the reserved `set_walk_level` op, **always `handoff_required = true`** because steps change (T20) |

**Invariant tested by fixtures:** the planned weekly walk minutes never exceed the level's nominal target (app-flow §5.1). Fixture grid: S (2, 3, 4) × band (green, yellow, red) × flag (none, `low_ea_signals`, `ed_signals`) with TS and Python parity and a semver bump of `walk_levels.v1` and the generator.

**Still pending PO decision:** C1 (level 3 not the default in `fat_loss`) and C2 (level 3 blocked conditions). The file ships with the conservative option (§5.1 row). Also open for the Training Coach: the minimum counted walk when the user logs steps without minutes (app-flow: about 1,000 steps), and the behavior of a user whose recurring activity falls on the only rest day (rest day kept; the activity is a logged extra, not a replaced item); both noted in the hand-off report.

### 13.6 Closing, place change and proposal safety (Slices 4–5) **[v3]**

**`closeMesocycle` / `weekTwoReview` (pure, TS + Python twin, `closing.v1`).** Input: plan (days, place, `mesocycle_index`, week), per-set logs of the **load weeks only**, outcomes (`done`, `adjusted`, `partial`, `skipped`), yellow / red days per week, RPE, RIR drift versus target, pain events by area (codes), substitutions by reason, optional per-exercise feedback, real versus planned minutes, place or equipment changes, `test_mode`. Output: `{decision_code, params}` where `params` carries the user's own numbers. Row order follows the decision table of app-flow §6.4 (first match wins from the safety rows down: pain swap and reactive deload are evaluated before progress rows); the first row ("fewer than 4 sessions with per-set logs in load weeks") yields `keep_repeat_insufficient_data` and is why Slice 4 must ship before Slice 5. `weekTwoReview` is the same function with the four outcomes of the test. The client computes and posts (`POST /plan-reviews`); the server recomputes and wins (§7.19).

**Diff operations** (`diff.schema.v1` **1.1.0**, additive): existing `add_sets`, `remove_sets`, `swap_exercise`, `deload_week`, `move_session` plus `change_days {days_per_week, weekdays, session_minutes?}`, `change_equipment {place, inventory_hash}`, `new_mesocycle {mesocycle_index, adjustments[]}`; `set_walk_level {level}` is **rejected by the validator until its rule is implemented** (BSEC-V3-010); walk level changes only through the plan-row path of §7.18. On system origins the server **builds** these diffs (§7.19); the client never authors them. Parametric rebuild ops carry **parameters, not exercises**: the server rebuilds the remaining sessions with the deterministic generator (same code path as plan generation), which is why a change of place or days cannot be hand-crafted into an unsafe plan. LLM output remains parsed by the strict model (`extra="forbid"`); the new ops may only come from the system origins (a coach proposal containing them is `rejected_invalid`) unless the Training Coach later allows it.

**Validator checks added in `back/app/modules/proposals/domain/safety.py` (validator 2.0.0; each has a fixture and a TS `applyDiff` twin):**

1. Every exercise is feasible with the **current inventory** (`all_of` / `any_of` evaluation, `inventoryFeasibility`), and for the plan's **place**. There is one current inventory row (old revisions live only inside plan snapshots), so at create **and** accept the diff's `inventory_hash` must equal the current row's hash and `place` must equal `equipment_inventories.place` (TOCTOU: the user can edit the inventory between create and accept).
2. `days_per_week` ≤ 4 in the test (5–6 rejected), weekdays count equals days, **no strength session on the `rest` day** and `day_kinds` still satisfies the formula after the change.
3. `change_days` (and any FR-B29 trigger: days, minutes, steps/cardio, sport) always sets `handoff_required` and `needs_confirmation`. **`change_equipment` alone is not a nutrition handoff** (FR-B29; nutrition-coach 2026-11-11): it may set `needs_confirmation` but **must not** set `handoff_required`.
4. Minimal-session shape (3 exercises × 2 sets, 20–25 min) when `session_type = minimal`.
5. `swap_exercise` target within the exercise's `substitutes[]` or the same pattern and main muscle; never an exercise that loads an active pain area; not repeating a swapped-out exercise.
6. Weekly sets per muscle within the template range, **+2 sets per muscle per week** and the absolute caps per level (20 / 24 / 28), RIR ≥ 0, session minutes ≤ user minutes, `base_plan_version` match.
7. `move_session` target is not a `rest` day (§13.5).
8. First session after a persistent change carries RIR target +1 (parameter, not free text).
9. Replaced exercises are excluded from stall and regression metrics for 2 weeks (consumed by `closeMesocycle`, tested there).
10. **Loads (BSEC-V3-010):** a raised load must belong to the inventory's available weights (the `A_low` / `A_high` rule, app-flow §6.7), be ≤ +10% unless a documented large-jump lever applies, finite, 0.5–1000 in a valid unit, with the inventory unit equal to the set unit.
11. **Days and minutes:** ISO weekdays unique and in 1–7; `day_kinds` keeps exactly one `rest`; no hard lower-body day before a recurring hard activity; `change_days.session_minutes ∈ {30, 45, 60, 75}` and the weekly minutes bound holds.
12. **Walk:** level 3 is refused when `food_setup_completed` is false or any of `ed_signals`, `low_ea_signals`, `obstetric_or_lactation`, `clinical_exclusion` is true, **enforced on the server** (not only by the client ruleset).
13. **`new_mesocycle`:** `mesocycle_index` must equal `plan.mesocycle_index + 1` (a client value is untrusted); `adjustments[]` ≤ 8 items.
14. `handoff_required` diffs are refused at create (409 `handoff_unresolved`) and at accept; `plan_writes_allowed` runs on create and accept of every origin.

These rules have no implementation yet (BSEC-E-002 and E-004 open): **they are a prerequisite of Slice 5**, with fixtures shared with the TS `applyDiff` twin.

**Place-change detector (client, TS).** One-off use (≤ 2 per week) never touches the plan (substitution per session). A persistent change is signalled by ≥ 3 sessions in a different place or equipment-unavailable reports, or an explicit user confirmation; with fewer than 2 weeks to the closing there is **no rebuild**, only substitutions. The detector produces a `system_place_change` proposal through `POST /proposals/system`.

**`test_mode`** (plan flag in the snapshot, §6.10): mesocycle fixed at 4 weeks for everyone, week-2 review active, and the closing built from partial data for users who reach only 2–3 weeks (they accept or reject but do not live the next mesocycle).

**Known gaps closed here:** `weeklyReview.liftsDown` is computed from set data; `swapForPain` with no substitute returns an explicit "no safe substitute" state instead of dropping the exercise silently.

### 13.7 Regional safety copy and emergency numbers (Slices 1 and 4) **[v3]**

- `region_config.v1` maps a device region (`US`, `CO`, `default`) to `{unit_system_default, food_example_set, emergency_key, crisis_key, copy_verified}`. **Copy keys only**: the text with a number lives in `front/src/i18n/locales/{es,en}/safety.json` and in the backend's coach substitution table.
- **One resolver** (`resolveRegion`, TS on the client, Python twin on the server for coach substitution; BSEC-V3-018): live device region > stored `country` only when `region_source = 'device'` > `default`. A null `country` or `region_source = 'legacy_default'` is **unknown**, never "Colombia"; the server never invents a country (no `DEFAULT 'CO'`). `default` and any region with `copy_verified = false` resolve to the generic key "your local emergency number" with no digits. When a verified number is shown, **the copy names the country it applies to** ("In Colombia, call 123"), so a wrong region is visible to the user. Spoofing the region only affects the spoofer's own copy. **US 911 and 988 are blocked until the Training / Nutrition Coach and the founder verify the wording** (PRD NFR-13); Colombia 123 is the existing, already-reviewed copy.
- Used at: the Blocked screen, ActiveLimited referral, Food crisis resources (ED branch), the in-session "stop" messages (pain with symptoms, dizziness), and the coach safety replies.
- **Coach:** the system prompt and the model use tokens `[[emergency_number]]` and `[[crisis_number]]`; the backend replaces them after generation; an output containing a raw emergency numeral fails the post-filter (the coach eval set has such cases).
- Offline: keys resolve from the bundle; no network.
- Locale (es / en) and region are independent: a Spanish-speaking user in the US sees the Spanish copy with the US key (when verified) and the unverified fallback otherwise.

### 13.8 Per-slice delta (what each v3 slice adds) **[v3]**

| Slice | Migration | Backend | Rulesets | Client | Flag |
| ----- | --------- | ------- | -------- | ------ | ---- |
| 1 Onboarding minimal + units | `0007`, `0010a` can ship later | §7.13, units module, setup pointers, `region_config` | `units.v1`, `region_config.v1` | Consent, AboutYou, units module, SQLite 7, outbox ops | `v3_onboarding_minimal` |
| 2 Training mini-onboarding + inventory + shared check | `0008` | §7.14 training, §7.15, §7.16, plan v1 on completion | `equipment_inventory.schema.json`, `plan_templates.v2` (subset), catalog v2 | Training setup stack, inventory, SQLite 8 | `v3_training_setup` |
| 3 Routine + walk + complementary | `0009` | `walk_logs`, `complementary_logs`, `rest_logs`, sync keys | `walk_levels.v1`, `day_kinds` in generator 2.x | Routine, forms, SQLite 9 | `v3_today_routine` |
| 4 Guided session | `0010a`, `0010` | per-set logs, `partial`, session types, sync caps | `plan_templates.v2` complete, catalog v2, generator 2.0.0 parity | Session stack, drafts, rest timer, SQLite 10 | `v3_guided_session` |
| 5 Closing + place change | `0011` | `/plan-reviews`, `/proposals/system`, validator 2.0.0 | `closing.v1`, `diff.schema.v1` 1.1.0 | Review cards, place detector, SQLite 11 | `v3_mesocycle_closing` |
| 6 Food and Sleep setup | `0012` | §7.14 food and sleep, `food_setups`, `/food-setup/status` | `food_branches.v1`, `anchors.v2` | Food setup stack, Sleep step, SQLite 12 | `v3_food_setup`, `v3_sleep_setup` |
| 7 Hardening | `0013` (contract) | Mirror removal, retention, export v2 | — | Retire legacy flags and screens | — |

### 13.9 Constraints Slice A must respect (so B–E fit) — v2, kept

1. Weekdays are ISO 1–7 everywhere (profile, recurring activities, plan sessions).
2. Recurring activities carry `client_id` and the sync skeleton so plan blocks can reference them.
3. Effective screening status is available offline (SecureStore) for plan gating.
4. `training_experience` stores the training status directly (novice/intermediate/advanced), the generator's input.
5. The onboarding outbox is generic (`op` + idempotent endpoint) and is reused for proposal decisions.
6. `shared/crypto.py` takes a table-specific AAD so pain areas reuse it.
7. Flags exist from day one; each slice ships dark.

---

## 14. Security notes for Agents 16 and 17

### 14.1 Data classification

| Class | Data | Controls |
| ----- | ---- | -------- |
| Special-category health (Ley 1581 Art. 5) | Health-check answers, flagged questions, obstetric flag, clearance wording; pain areas (C); guardrail reason (D) | Explicit consent first (server-enforced order), AES-256-GCM app-level + provider encryption, owner-only endpoints, no logs, no analytics, no LLM except status, export + delete, retention §6.6 |
| Health-derived status | `screening.status`, `effective_status`, `account_state = active_limited` | Plaintext for gating; never logged with identifiers; never in analytics; LLM sees status only |
| Personal | Identifier, birth year, sex, weight, height, body-weight logs, goal, schedule | Not in analytics or logs; export + delete; TLS; provider encryption |
| Pseudonymous | `analytics_id`, allow-listed events | PostHog Cloud US; unlinkable after delete |

### 14.2 Backend (Agent 17)

1. **Authz:** every query filters by the JWT `sub`; no endpoint accepts a `user_id`. Foreign ids (recurring activities, later plans/proposals) → 404. `current_user_id` rejects deleted users. `require_state` blocks Blocked accounts from everything except the allow-list.
2. **Ordering enforced server-side:** consent → age → screening → other answers. A client cannot write health answers without a consent row.
3. **No user enumeration:** `/auth/start` uniform response; remove the "Account already exists — use login" path.
4. **Consent integrity:** consent only via `/onboarding/consent`; remove the insert in `AuthService.verify_code`.
5. **Logging hygiene:** structlog never logs bodies; custom 422 handler omits `input`; Pydantic health models use `Field(repr=False)`; exception messages never include values; Sentry `send_default_pii=False` and a `before_send` that drops request bodies and query strings for `/onboarding*`, `/health-screenings*`, `/profile*`, `/account*`.
6. **Keys:** `HEALTH_DATA_KEYS` in the secret manager; startup check; rotation procedure; dev key only in development. JWT secret must not be the default outside development (add a startup check — today `jwt_secret` defaults to `"change-me-in-dev"`).
7. **CORS:** `cors_origins = ["*"]` with `allow_credentials=True` today; the mobile app does not need CORS — restrict to the empty list or explicit origins outside development.
8. **Rate limits:** `/auth/start` and `/auth/verify` keep the existing limiters; `/account/export` 3/day; limiters are in-process (single instance only — note for scale).
9. **Export:** owner-only, `no-store`, audit log line without content.
10. **Third-country transfer:** PostHog Cloud US receives pseudonymous funnel events; the privacy policy (es/en) must name PostHog as a processor and the transfer (Ley 1581 Art. 26). Legal copy is a PO/Agent 17 item, not code.
11. **Retention jobs** run from the authenticated cron endpoint (`X-Cron-Secret` required outside development).

### 14.3 Frontend (Agent 16)

1. Health answers only in SecureStore, never SQLite, never AsyncStorage, never in navigation params (pass `client_id` only), never in Sentry breadcrumbs or console logs in release builds.
2. Analytics: verify the allow-list guard, opt-out before identify, opt-out on Blocked, `reset()` on sign-out/delete, no autocapture, no replay, no lifecycle events; inspect a live event for default properties.
3. `__DEV__`-only bypasses (mock verification code, offline local sign-up) must be unreachable in release builds.
4. `EXPO_PUBLIC_*` contains only the PostHog project key and public URLs; no `phx_` key, no API secrets.
5. Export file written to the cache directory, shared, then deleted; never to shared storage.
6. Local wipe on sign-out, delete and identity change covers SQLite, SecureStore, query cache and PostHog.

### 14.4 v3 security notes for Agents 16 and 17 **[v3]**

**Data classification additions (extends §14.1).**

| Class | v3 data | Controls |
| ----- | ------- | -------- |
| Special-category health | Health-check answers (now shared, one record), Food F3 / F4 answers (`food_setups` envelope), pain areas, per-set pain **area** (by reference only), guardrail reason | As §14.1; Food F3 / F4 follow the same consent-first, encrypted, owner-only, export and delete rules; **retention** of ED and medical answers is a decision for Agent 17 (see below) |
| Health-derived flags | `food.flags` on the device (`ed_signals`, `low_ea_signals`, `obstetric_or_lactation`, `clinical_exclusion`), `food_setup_completed_at`, `weight_tracking_locked_at`, per-set `pain_flag` | Plaintext or SecureStore for gating only; never logged with identifiers, never in analytics, never given to the coach beyond `Food: ok \| restricted` |
| Personal | `birth_year` (the full date is **never stored**, Option B), sex, typed weight / height, equipment inventory, loads, walk and complementary logs, unit system, device region | Not in analytics or logs; export + delete; TLS; the date typed at input is added to the Sentry `STRIP_KEYS` and never echoed in a 422 |
| Pseudonymous | `analytics_id`, v3 allow-listed events with `region_bucket` | PostHog Cloud US; unlinkable after delete; counts bucketed |

**The nine decisions requested from Agent 17 — answered in `security-review-backend-v3-plan.md` and applied here:**

1. **Date of birth:** **decided, Option B** (PO, 2026-11-11; BSEC-V3-001): §0.4, §6.9.1.
2. **Retention of Food ED / low-EA and medical answers:** ruling D2 — `food_setups` current row only; superseded screening ciphertext purged after 30 days (§6.14). Backup / WAL window: open (V3-013).
3. **Aggregated safety counts:** ruling D10 — k ≥ 10 for health cells, k ≥ 5 for others, complementary suppression (§10.5).
4. **Plaintext flags:** ruling D3 — derived from the envelope, no plaintext flag columns; `health_screenings.status` plaintext accepted under ruling D4 (§8.6).
5. **`/setup` and `/food-setup/status` shapes:** booleans and step numbers only; the `referral_card` is an **opaque key** that does not reveal the branch (BSEC-V3-023, §14.5).
6. **Strict op schemas and size caps:** applied for the inventory, setup, system proposals and sync (§7.16, §7.18); the discriminated per-step setup schemas stay with Agent 14 (V3-009).
7. **System proposal endpoint:** redesigned, server-built diff (§7.19; V3-002).
8. **Coach grounding and emergency tokens:** unchanged, with the single region resolver (§13.7).
9. **Migrations `0007`–`0013`:** unchanged expand → backfill → contract; `birth_year` no longer dropped; mirrors reduced to weight / height / equipment (§6.8).

**Checks requested from Agent 16 (frontend):**

1. The typed date of birth is held in component state only and never reaches SQLite, SecureStore, `profile_json`, navigation params, analytics, logs or Sentry (outbox entry wiped on ack or Blocked); no health values in navigation params, analytics, logs or Sentry breadcrumbs (set loads and pain flags included).
2. Food F3 / F4 answers only in SecureStore (`food.pending.*`, `food.flags`), wiped on sign-out / delete / identity change; the outbox holds ids only; **strict op schemas** reject health keys (closes FSEC-DE-002 for the new ops).
3. Analytics allow-list v3 (§10.5): counts bucketed, no value-like property, `region_bucket` only, limited status never emitted, **identical event sequences on every safety branch** (negative test); live-event inspection.
4. Session drafts (`session_drafts`) contain no health answers; pain by reference; drafts wiped on sign-out.
5. Emergency numbers never hard-coded outside `safety.json`; the unverified-US fallback; no raw numeral in coach replies.
6. Copy review in both locales for compensation framing ("burn", "earn", "make up"), kcal on the walk form, and ED-branch wording.
7. Legacy flags and screens removed in the cleanup commit per §11.3; `__DEV__`-only bypasses still unreachable in release.

**Agent 15 (accessibility) for the new components:** date picker, unit toggle, steppers (days 2–4, weights), set logger and the "can't / pain / equipment" action list, rest timer (non-visual cue, not only haptics), routine list and day-closed state, walk form (two-field selector), inventory form, yes/no lists, F1–F6, review and place-change cards, and the Spanish and English text expansion.

### 14.5 Agent 17 findings (BSEC-V3-001 … 025): resolution in this design **[v3]**

Source: `planing/security-review-backend-v3-plan.md` (not edited). **Applied** = the design in this TRD no longer has the flaw; the build still has to implement and test it (gates G1–G8 of the report). **Open** = needs implementation work or a decision outside the TRD.

| Finding | Severity | Status | Where / what remains |
| ------- | -------- | ------ | -------------------- |
| V3-001 date of birth | High | **Applied** (Option B, PO) | §0.4, §6.9.1, §7.13, §9.8, T13 closed. Retest: `0007` has no `birth_date`; 17y364d writes only `blocked_at` |
| V3-002 client-authored diff | High | **Applied** (design) | §7.19 server builds the diff; §13.6. Implementation + E-002 / E-004 closed before Slice 5 (G4) |
| V3-003 analytics health state | High | **Applied** | §10.5 stream-shape rule, no `reason` / `decision` / `band` / `plan_generated`, per-region kill switch, negative test (§12.4) |
| V3-004 RLS | Medium | **Open** | Agent 13 / 14: DB role + `app.user_id` GUC mechanism before `0008` (G2); owner Agent 13 |
| V3-005 plaintext side channels | Medium | **Applied** | §6.11.3 `level_applied` never NULL; D3 / D4 recorded in §6.13.1, §8.6 |
| V3-006 per-set pain | Medium | **Applied** | §6.11.1 row-level classification, composite FK, `inputs_summary` pain = two counts (§6.12.1) |
| V3-007 Sentry / 422 scrubbing | Medium | **Open** (partial) | Date added to `STRIP_KEYS` and never echoed (§6.9.1). Deny-by-default Sentry and an allow-listed 422 body: Agent 14 / 16 (G1) |
| V3-008 limits and body caps | Medium | **Applied** (design) | §7.18 limits table. Shared counters before > 1 instance (T12): Agent 14 |
| V3-009 setup / inventory input | Medium | **Applied** (partial) | F1 free text removed, `base_revision`, inventory CHECKs and canonical hash (§7.14, §7.16). Discriminated per-step `values` schemas and bounded `reason_params` / `adjustments[]`: Agent 14 (G2) |
| V3-010 `safety.py` rules | Medium | **Applied** (design) | §13.6 rules 10–14, `inventory_hash`, walk-level allow-list (§7.18). **Implementation open**, prerequisite of Slice 5 |
| V3-011 sync write guards | Medium | **Applied** | §7.18 clamp, quotas, window, cascade, composite FKs, orphans rejected |
| V3-012 idempotency / eligibility | Medium | **Applied** | §7.14, §7.19 retry-first, `review_not_due`, row locks, uniques |
| V3-013 retention, backups | Medium | **Open** (partial) | D2 purge (§6.14). Backup / PITR window, single ED source: Agent 14 / ops |
| V3-014 lock lifecycle | Medium | **Applied** (design) | §6.13.1 `lock_sources`. D-001 first. ED self-report lift: **Nutrition Coach** (open) |
| V3-015 cohort aggregate script | Medium | **Applied** (threshold) | k ≥ 10 / 5, complementary suppression (§10.5). Script work and operator controls: Agent 14 (G5) |
| V3-016 mirror CHECK edges | Medium | **Applied** | §6.9.1 inward bounds, §6.8 clamp, §12.4 edge tests |
| V3-017 rollback, non-prod data | Medium | **Open** | Agent 13: enum-value rollback policy, lossy-downgrade note, `0013` guard, no real data in non-prod |
| V3-018 region default | Medium | **Applied** | §6.9.1 `country` nullable, no default, `region_source`; §13.7 single resolver, country named in copy |
| V3-019 key management, AAD | Medium | **Applied** (partial) | `food_setups` AAD with `revision` (§6.13.1). Separate key sets, decrypt call-site inventory: Agent 14 |
| V3-020 write-then-null | Low | **Applied** | §6.9.1 gate before write |
| V3-021 screening redo | Low | **Applied** (partial) | 5/day limit (§7.18). Aggregate of redo-to-cleared: with V3-015 |
| V3-022 grounding types | Low | **Applied** | §7.20 `FoodStatusPublic` / `FoodFlagsOwner`, grounding test. Zero-retention agreement with the LLM provider: PO / ops |
| V3-023 status shape | Low | **Applied** | §7.14 opaque `referral_card`, no caching |
| V3-024 US cohort | Info | **Open (PO / legal)** | US is descriptive only (A-022); kill switch exists; legal review required |
| V3-025 cohort tag | Info | **Applied** | §10.5 note: `region_bucket` is self-reported |

**Rulings D2, D3, D4, D5, D10** are recorded in §6.13.1, §6.14, §7.16, §8.6 and §10.5.

---

## 15. Risks and open technical questions

| ID | Risk / question | Impact | Mitigation / owner |
| -- | --------------- | ------ | ------------------ |
| T1 | **Cost ceiling.** Slice A as specified (backend ≈ 6–7 dev-days, frontend ≈ 8–10 dev-days incl. 8 screens, outbox, PostHog, Profile sub-screens) exceeds the experiment-card A-core ceiling of 10 dev-days | Constructor obligation 3 | Agents 12/13/14 flag to Agent 24 at start; the PO override covers scope but the ceiling breach must still be logged |
| T2 | Dev DBs created by `create_all` have no Alembic stamp; `0002` rebuilds an enum | Broken dev environments | §6.1: remove `create_all`, stamp or recreate |
| T3 | PostHog RN SDK option names vary by version (`disableGeoip`, default properties, before-send hook) | Privacy leak via default properties | Pin the version; Agent 12 verifies options; Agent 16 inspects a live event before release |
| T4 | Server year vs device year differ around Jan 1 for the age gate | User sees Blocked/eligible flip after sync | Server wins; affects only boundary-year users for a few hours |
| T5 | Offline completion followed by a server 4xx on replay (e.g. client and server validation drift) | User sent back into onboarding after reaching Today | Shared limits table + parity tests (§7.10, §12); calm reconciliation copy |
| T6 | `health_screenings.status` is plaintext special-category data | Compliance | Agent 17 to accept or require encrypting status with a separate gating column |
| T7 | `GET /health-screenings/current` exposes flagged ids (needed for Profile "why") beyond "status only" | Scope of exposure | Owner-only, no-store; Agent 17 to confirm |
| T8 | Backend tests need Postgres (enums, arrays, partial indexes); CI has none today | CI time and setup | Postgres service container in `backend.yml` |
| T9 | Plan template content (splits, default weekday patterns) for the Slice A reveal summary is Training Coach content not yet written | Reveal blocked | Training Coach delivers `plan_templates.v1.json` (A subset) before Agent 12 builds PlanReveal; screen can ship with the inputs-only summary meanwhile |
| T10 | Recurring-activity load counting (PRD Q7) and check-in → ActiveLimited triggers (PRD Q6) | B/C logic | Defaults in PRD hold (logged-only load; only a new screening Yes moves to limited); no Slice A impact |
| T11 | v1 users are forced through v2 onboarding once | Friction for current testers | Pre-filled answers; acceptable for a private beta |
| T12 | In-process rate limiters and flag cache reset on deploy/restart | Weak limits at > 1 instance | Accepted for beta (single instance); move to Postgres/Redis counters when scaling |
| T13 | ~~Full date of birth stored~~ **Closed 2026-11-11 (Option B, PO decision; BSEC-V3-001).** Residual: approximate age after the gate (±1 year) and a re-ask if a future rule needs the exact age | Boundary cases (age 18 / 45 / 50 by year only) | Conservative bounds in `age_bounds.v1` (P1 at `age_min ≤ 50`, ≥ 45 prompt at `age_max ≥ 45`); a rule that needs the exact age is a documented re-ask |
| T14 | **Dual-write** of derived legacy mirrors (`weight_kg`, `height_cm`, `equipment`; **`birth_year` no longer**) during expand | Extra write path; mirrors can drift or fail at CHECK edges; v3 code must never read them | Inward lb / in bounds + mirror clamp (V3-016); lint test greps for reads; drift test in `test_0007_0013`; `0013` guard (§11.3). Alternative: freeze rollback after the first v3 account |
| T15 | `ALTER TYPE … ADD VALUE 'partial'` cannot run in the same transaction as its first use in some Postgres versions | Failed migration | Own revision `0010a`; no use of the new value in the same revision; Agent 13 tests on the production Postgres version |
| T16 | **Home-inventory migration:** the v2 `home_dumbbells` enum has no weights | Plans for v2 home users cannot assume loads | `weights_known = false`: generator falls back to the documented probe-set path (app-flow §6.7); one-time "Tell us your dumbbells" prompt; never infers weights |
| T17 | **Food regression for v2 users:** `food_setup_completed_at` is NULL for everyone, so anchors, weight target and tracking disappear until F4; and a `v3_food_setup` rollback would re-expose anchors to users who never answered F3 / F4 | Product regression for beta testers; safety risk if the gate follows the flag | The safety gate is **independent of the flag** once Slice 6 ships (§11.3); the regression is announced in-app with a one-tap "Finish Food setup (about 90 s)"; founder to accept |
| T18 | **F4 versus "completed":** app-flow says Food is locked until F4 and level 3 until `food_setup_completed`; completion is set at F4 under my reading | If the Nutrition Coach intends F6 as completion, gating differs by two screens | **Nutrition Coach to confirm**; one constant in §6.9.3 |
| T19 | **Physio review at runtime** (pain at plan creation, PAR-Q Q5 Yes, 2 sessions in 14 days): no `physio-recovery` agent exists inside the product | The rule cannot "run an agent" | Interpreted as deterministic gates and the persistent-pain card in the client; agent runs happen at **design time** only; **Training Coach / founder to confirm** (§6.10) |
| T20 | ~~**Handoff to `nutrition-coach` at runtime**~~ **CLOSED (nutrition-coach 2026-11-11)** (changes of days, minutes, steps, cardio or a new sport; equipment-only is **not** a nutrition handoff) | System proposals that need it would otherwise bypass the rule | **T20 CLOSED (nutrition-coach 2026-11-11):** Runtime = deterministic `nutrition_handoff_check` on `POST /proposals/system` when `handoff_required`. Re-eval `walk_levels.v1` + `anchors.v2` flags (no LLM, no user-visible kcal). Allow → create proposal + `handoff_resolved_at`. Deny → 409 `handoff_unresolved` (fail-closed). Trigger set stays FR-B29 (days, minutes, steps/cardio, sport); equipment-only is NOT a nutrition handoff. See app-flow §7.0 table. **Until Step 141 ships the check, keep refuse-all** (§7.19; V3-002) |
| T21 | ~~Food flags plaintext versus derived from the envelope~~ **Closed (ruling D3)** | — | Derived from the envelope (§6.13.1), cached in SecureStore; no plaintext flag columns, now or later |
| T22 | **Walk rule wiring** (app-flow §5.1, clarified 2026-11-11): plans created before v3 have no `day_kinds`; the generator must satisfy the 7-day formula with recurring activities on a single rest day; C1 and C2 still pending the PO | Old plans cannot show Complementary or Walk items; possible placement conflicts | `day_kinds` NULL → v2 routine until regeneration (offered at the next review); conservative C1/C2 shipped; placement fixtures including recurring activities (§13.5) |
| T23 | `expo-localization` can return a null region (simulators, some devices) | Wrong default units or emergency key | `default` region, generic emergency copy, explicit unit choice shown on the data screen; never block |
| T24 | lb bounds and US dumbbell / plate increments are an **unvalidated market assumption** (Q-V3-14); the US cohort is **descriptive only** and the test stays in Colombia (A-022, PO) | Wrong validation range or increments for US testers | Inward bounds in `units.v1` (66.2–551.1 lb, 48–90 in); Training Coach validates before any US cohort |
| T25 | **Sync of per-set rows before their parent** and per-set volume (up to ~25 rows per session) | Orphans, payload size | Push sets only after the parent exists locally; the server **rejects** orphans (`workout_log_missing`, no parking table); caps and quotas in §7.18; drafts stay local |

---

## 16. Infrastructure, observability, scaling (carried from v1, updated)

- **Hosting:** FastAPI container on a PaaS (Railway/Render/Fly), managed Postgres (Neon/Supabase) with backups; envs `dev`, `staging`, `prod`. New secrets: `HEALTH_DATA_KEYS`, `HEALTH_DATA_ACTIVE_KEY_ID`, `FEATURE_FLAGS`, `ACCEPTED_POLICY_VERSIONS`, `CLEARANCE_WORDING_VERSIONS`.
- **App delivery:** EAS Build to the Play Store closed track; expo-updates for JS-only changes (flags still come from the backend, not OTA).
- **CI:** backend (ruff, mypy, pytest with Postgres service), frontend (eslint, tsc, jest), parity (recovery + screening; plan, anchors and proposals fixtures as they land), Maestro.
- **Errors:** Sentry front and back with the scrubbing rules of §14.
- **Logs:** structlog JSON with `request_id`, `path`, `method`, `user_id` (UUID) only.
- **Scaling path (unchanged):** stateless API → read replicas → partition log tables by month → extract `coach` to a worker. Rate limiters and flags move to shared storage when running more than one instance.

---

## 17. Next step

1. Training Coach: `rulesets/screening/parq7.v1.json` question copy (es/en i18n), clearance wording (general, obstetric), `plan_templates.v1.json` A subset.
2. Agent 13: migration `0002_slice_a_onboarding` + ORM (§6), with Agent 17 review of the migration.
3. Agent 14: endpoints §7, crypto §8, flags §11, tests §12.1, then Agent 17 review.
4. Agent 12 (with Agent 09 for new primitives): §9–§11, tests §12.2, then Agent 16 review; Agent 15 AA review.
5. Agent 26: log the PO override of the learning gate and the T1 ceiling breach in `learning-log.md`.

### 17.1 Next step (v3) **[v3]**

Supersedes the list above for v3 work (the v2 items are built). Build order and exit gates are in `planing/implementation-plan.md`; data catalog in `planing/back-schema.md`.

1. **Founder:** Q-V3-12 (sex "prefer not to say"), C1 / C2 (walk level 3), acceptance of the Food regression (T17), whether the UI shows a system card and a coach proposal together, and legal review of the US cohort (BSEC-V3-024). **Decided 2026-11-11:** Option B for the date of birth; the US cohort is descriptive only (A-022); the weekly and walk structure of app-flow §5.1 is accepted.
2. **Agent 17:** re-review of this revision against the findings table of §14.5 (the nine decisions of §14.4 are answered; the first, Option B, is decided). Open items there are gates G1–G8.
3. **Training Coach:** `plan_templates.v2` and catalog v2 content, `walk_levels.v1` values, `closing.v1` thresholds, US increments (T24), the runtime meaning of the physio review (T19; T20 nutrition handoff is closed), the minimal-session shape.
4. **Nutrition Coach:** F4 completion moment (T18), `food_branches.v1`, `anchors.v2`, unit reference values. (**T20 closed 2026-11-11.**)
5. **Agent 24 / 26:** the override of 2026-10-29 covers the build; confirm in the learning log that the 2026-11-11 conditions are recorded.
6. **Agents 13 → 14 → 12 per slice** with 16 / 17 / 15 reviews, as in the implementation plan. First slice: Slice 1 (`0007`, §7.13, units).

### 17.2 Next step (v4) **[v4]**

**[v4] replaces** the v3 first-slice pointer above for work that starts at Step 162. The build order stays `planing/implementation-plan.md` (Slices 8–14). This TRD's delta is §18. Next build step is **163** (flags, default `false`). Agents 13 and 14 do not write `0015` / `0016` until the slice that owns them (Steps 177 and 180). Agent 17 reviews those revisions before merge.

---

## 18. v4 delta (weight-loss pivot) **[v4]**

**December 1, 2026. Agent 04. Step 162.**

Step 162 of `planing/implementation-plan.md` asks for this material as "§15". **§15 is already "Risks and open technical questions"** and is cited from this file (T13, T14, T20, the v3 reading guide) and from reviews. This delta is **§18** so those citations still resolve. It is the section Step 162 describes. Catalog of the two migrations: `planing/back-schema.md` §7.10 and §10.2.

Product copy in quotes is es-CO. This section has no migration script and no ruleset body. Defaults V4-D1…D9 stand.

### 18.1 Architecture call — evolve, do not rewrite

Same stack as §3: Expo / React Native, SQLite offline-first, `rulesets/` (TS and Python twins **only where a rule decides a plan, a score or a proposal**), FastAPI modular monolith, PostgreSQL, capped LLM coach. No new service, no new database, no new auth.

**[v4] replaces** the v3 product centre as the thing Today is built around. The recovery index stays the scorer (§4, §18.4). The screen centre becomes **program → Plan del día**.

| Decision | Choice | Step |
| -------- | ------ | ---- |
| Beta promise (V4-D1) | **"Tu ruta de 4 semanas"**. `MESOCYCLE_WEEKS` for `beginner` is **4**, the same as `novice` (`back/app/modules/onboarding/domain/state.py`). No 12–16-week claim and no chained mesocycle in this cycle | 161, 177 |
| Index label (V4-D3) | **"Energía de hoy"**: green → high, yellow → medium, red → low. The ruleset bands stay `green` / `yellow` / `red`. The client maps them. 0–100 stays `recovery_scores.value`, shown only behind **"¿Por qué?"** | 166 |
| Tabs (V4-D4) | `Hoy · Entreno · Comida · Progreso`. Sleep is a stack screen | 183 |
| RIR words (V4-D5) | "Ninguna" → **0**, "1 o 2" → **1**, "3 o más" → **3** | 175, 178 |
| Waist lock (V4-D6) | Same sources as weight: `food_ed`, `food_lowea`, `screening_obstetric` | 180 |
| Local state (V4-D7) | `day_mode`, `route_progress`, weekly snapshot: SQLite only (§18.9) | 171, 182, 188 |
| Doctor pathway | None. PAR-Q limited track, F3 / F4, and regional emergency copy (for example 123 in Colombia) stay. The ActiveLimited **exit** becomes self-declared at Step 187 and is not one of the two migrations below | 187 |
| Out of this cycle | Chained mesocycles / "Anti-rebote", human coach console, payments, guarantee, shift / travel plans, progress photos, exercise video, A/B tests, any kcal or macro | — |

**North star (measurement, not a stored column).** "Weeks with the minimum met" = percent of the active weekly cohort with ≥ 75 % of planned sessions (`done` or `partial`) and ≥ 3 days with food logged, in weeks 3–4. Read with Step 196: D7 start-route completion, return after a missed week, and measurement kept to week 4. **Not computed on the eating-disorder or low-energy-availability branches.** The percent is a backend aggregate under the §10.5 suppression rule. It is not a PostHog formula and it carries no health value.

**Reversibility class.** Durable architecture on the existing stack (production release, Step 195), **flag-reversible** until a later contract revision. Not throwaway experiment code. Detail in §18.14.

### 18.2 `DayPlan` view-model (Steps 170–171)

Client-only pure function. Proposed module: `front/src/today/dayPlan.ts`. No clock read inside the function (the logical day is an input), no network, no SQLite, no ruleset evaluation. The band is an input. **DayPlan does not recompute Energía de hoy.**

**Inputs** (all required; use `null` when the slice that owns the value has not shipped):

| Input | Values | Source |
| ----- | ------ | ------ |
| `dayKind` | `strength` \| `complementary` \| `walk` \| `rest` \| `null` | Plan `day_kinds` for the logical day. Which kind appears is still app-flow §5.1; this TRD does not restate it |
| `band` | `green` \| `yellow` \| `red` \| `null` | Existing recovery score. `null` when there is no score yet |
| `routeDay` | `1`–`7` \| `null` | **`null` until Slice 12.** The "Día N de 7" header is chrome, not one of the three items |
| `foodFocus` | guide or meal-focus id \| `null` | Today's food emphasis. Not a logged meal and not grams |
| `pendingLogs` | booleans: session, walk, food, check-in | What is still open. No values |
| `dayMode` | `full` \| `minimal` | SQLite (§18.9). Default `full` |
| `measuresLocked` | boolean | True when `weight_tracking_locked_at` is set. The function receives the boolean only |

**Output:**

| Field | Rule |
| ----- | ---- |
| `items` | Ordered array, length **1 to 3**. Each item: `id`, `kind` (`session` \| `food_focus` \| `track` \| `guide` \| `walk` \| `rest` \| `checkin`), `titleKey` (i18n, not a sentence with a number), `primary` (boolean) |
| Primary | **Exactly one** item has `primary: true`. It is the first pending prescribed item |
| `dayMode = minimal` | **Exactly two** items: move, then protein at the next meal. Move is the `minimal` session **or** a 10-minute walk (low band: rest or an easy walk, plus the protein item). The caller records the day **complete**, never partial and never failed. Copy that closes it: **"Con esto, hoy cuenta"** |
| `measuresLocked` | No item whose kind is a weight or a waist prompt. Wins and the other items still return |
| Determinism | Same input → same output (deep equal). Unit tests: day kind × band × mode × safety branch (Step 170) |

**What it replaces.** **[v4] replaces** `nextAction` (`front/src/today/nextAction.ts`) and `NextActionCard` as the Today hero. Step 171 also retires `TodaySessionCard`. `RoutineList` renders the `DayPlan` items (`RoutineItemRow` kinds `food_focus`, `track`, `guide`). `routineForDay` (§9.10) stays the resolver of day-kind rows; `DayPlan` caps that list at three. Energía de hoy stays a **level-2** card and is not one of the three items.

**Order versus v3 Step 153.** v3 Step 153 deletes `nextAction` and the legacy flags after the v3 flags have been on for one stable cycle. **[v4] replaces that timing:** Step 171 ships Plan del día and retires the two cards; Step 153 still deletes `nextAction.ts` and the legacy flags, and it runs **only after Step 171**, inside Step 194 (v4 flags on in staging for one stable week, then 153 and 157 cover v4). While `v4_day_plan` is off, Today stays the v3 routine list. The file `nextAction.ts` stays in the tree until Step 153 even if the flag is on.

### 18.3 `minimal` session generator (Step 169)

The type `minimal` already exists (`front/src/domain/types.ts`: `WorkoutSessionType` includes `"minimal"`). Nothing produces it. v3 copy said 20–25 min. **[v4] replaces that duration with 15–20 min.**

| Rule | Value |
| ---- | ----- |
| Where | `rulesets/plan/plan_templates.v2.json` (the file id stays `plan_templates.v2` because stored plans pin `template_version`). `generator_version` **2.0.0 → 2.1.0** |
| Shape | Derived from **that day's** session (same patterns, shortened). Exactly **3 exercises × 2 working sets**. `planned_minutes` is **15** when `session_minutes` is 15, otherwise **20**, and never above `session_minutes`. Structure: **supersets** |
| Not a new session type | `beginner` is an experience (§18.5), not a seventh `session_type` |
| Evaluators | TS in `front/src/plan/` and the Python twin in `back/app/modules/plan/domain/`. Shared fixtures. Both must agree |
| Safety | `back/app/modules/proposals/domain/safety.py` `validate_applied_plan` gains a **positive** shape check for `session_type = minimal`: 3 exercises, 2 sets each, `planned_minutes` in 15–20. The existing `sets < 1` lower bound already allows 2 sets; the new check stops a long session from being labelled `minimal`. The existing `planned_minutes > session_minutes` check stays. A minimal session has to pass on both evaluators (Slice 9 exit gate) |

A minimum day used ≥ 2 times a week for 2 weeks still proposes fewer days or minutes (the v3 rule, unchanged). The proposal goes through the existing pipeline. The reason the user picked ("Poco tiempo" / "Sin energía" / "Las dos") is **not stored and not an analytics property**.

### 18.4 Quick check-in and Energía de hoy (Steps 166, 169)

Same engine (`back/app/modules/recovery/domain/interpreter.py` `compute_score` and the TS twin). **One score.** The plan and the coach do not recompute it.

Today `_score_checkin` requires `energy`, `mood` and `soreness`, and `_confidence_for` returns `high` when at least 3 factors are present and sleep is among them (`recovery_ruleset.json` **1.2.0**). A quick check-in cannot fill mood and soreness, so the ruleset must learn a mode. That is a semver bump, not a second file.

| Piece | Decision |
| ----- | -------- |
| Version | `recovery_ruleset.json` **1.2.0 → 1.3.0**. Minor: a new optional input. Fixtures that omit it keep their outputs |
| Input | `checkin.mode`: `full` (default) \| `quick`. `quick` carries `energy` (1–5) and `pain` (boolean). Mood and soreness are absent |
| Score | `full` uses the current three-part formula. `quick` scores the check-in factor from **energy only**. **Pain does not enter the number** (pain yes still opens the existing area and triage UI, FR-C06). If mood and soreness are present, the interpreter treats the row as `full` |
| Confidence | Ruleset key `thresholds.confidence.quick_cap: "medium"`. After `_confidence_for`, a `quick` row whose class would be `high` becomes `medium`. `medium` and `low` stay. That is the whole "lower confidence" change |
| Fixtures | Existing parity set, plus one fixture where `quick` caps `high` → `medium`, and one where `quick` does not lift `low`. TS and Python |
| Not in `safety.py` | The proposal validator does not score recovery. Step 169's `safety.py` edit is the minimal **session** shape only (§18.3) |
| Label | Client only (Step 166): **"Energía de hoy"**, icon + word + colour, never colour alone. The 0–100 and the one-sentence reason sit behind **"¿Por qué?"** |

### 18.5 Beginner (Steps 175–178)

**Experience.** `training_experience` gains `beginner` (migration §18.7). The Python enum is `TrainingExperience` in `back/app/db/models.py` (`novice`, `intermediate`, `advanced` today). Profile and setup already reject a value outside that enum (`back/app/modules/setup/service.py`). Step 177 adds `beginner` in the same change as the migration. UI string: **"Estoy empezando"**. Lowest volume: **2–3 days × 20–30 min**. Home default before any inventory question: **"mi cuerpo + una silla"** (`bodyweight: true`, `chair_or_step: true`). Weights are asked only after "tengo pesas". Approximate classes reuse the band words already in `equipment_inventory.schema.json` (`light` / `medium` / `heavy`). That is a **schema minor** of the inventory document (`equipment_inventory.v1` → a 1.1.0 that still `additionalProperties: false`), not a column. Exact `{v, u}` weights stay valid. No new table.

**Logging.** One tap logs a set ("Hice las N" / "Hice menos" / "No pude"). No beginner screen shows the string "RIR". The question **"¿Cuántas más podías hacer?"** is on the **last set only**, including outside beginner mode (**[v4] replaces** asking it on every working set, including `GuidedSetLogCard`). Mapping V4-D5: 0 / 1 / 3, stored in the existing `rir` column.

**Null RIR — verified in code (2026-12-01).** `back/app/modules/logs/set_logs.py` reads `rir` and, when it is `None`, omits it. A present value must be an `int` from 0 to 6. The column is `SmallInteger`, nullable (`models.py`). **Null RIR is already accepted.** 0, 1 and 3 are inside 0–6. **No migration and no tighter CHECK.** The server does not learn "last set": a v3 client may still send RIR on every set until Step 178, and those rows stay valid. The outcome / closing rule (generator semver, parity) **reads RIR only from the last working set** and treats a missing last-set RIR as absent, not as 0. Earlier RIR values are ignored, not rejected.

`beginner_mode` in Profile is this enum value, not a second column.

### 18.6 Catalog fields (Step 176)

On `plan_templates.v2` `exercise_catalog`. `cue_keys` (three i18n keys) and `media_ref` (nullable) **already exist** on current entries. v4 adds:

| Field | Rule |
| ----- | ---- |
| `common_name_key` | i18n key. The common name is shown before the technical name. Optional on old entries. **Required on every id in `beginner_exercise_ids`** |
| `alias_key` | i18n key, same requirement |
| `cue_keys` | Length **3** on that subset. Copy is "Técnica en 60 s". Not inline sentences in the JSON |
| `media_ref` | **Stays null.** Video is out of this cycle. A fixture fails if a beginner id has a non-null `media_ref` |

Content owner: `training-coach`. Schema owner: Agent 04. es and en.

### 18.7 Migrations `0015` and `0016` (Steps 177, 180)

Alembic head verified in the repo: **`0014_sleep_schedule_times`** (`down_revision = 0013_v3_contract`). v3 revisions `0007`–`0013` are already files. The v3 sentence that called them "not executed" is stale.

Linear chain, one head. Slice 11 may be **written** in parallel with Slice 10. It **merges** as `0016` on top of `0015`. Do not open a second head.

| Revision | `down_revision` | Slice / step | What it does |
| -------- | --------------- | ------------ | ------------ |
| `0015_v4_beginner` | `0014_sleep_schedule_times` | 10 / 177 | `ALTER TYPE training_experience ADD VALUE 'beginner'` **alone**. No insert and no other statement uses the new value in this revision (same Postgres rule as `0010a`, §5.1). Optional inventory is not this migration (§18.5) |
| `0016_v4_body_measurements` | `0015_v4_beginner` | 11 / 180 | New table `body_measurements` (§ below). New enum `body_measurement_unit` (`cm`, `in`), created in this revision before the table |

**Downgrades.** `0015`: the enum value stays (Postgres cannot drop a value in place); the docstring says so. `0016`: drops the table. Waist rows are lost. The docstring says so. Flag off does **not** run the downgrade.

#### `body_measurements` (module `logs`)

Personal data, same class as body weight (not the encrypted special-category envelope). Sync skeleton matches `body_weight_logs`.

| Column | Type | Constraint |
| ------ | ---- | ---------- |
| `id` | `UUID` PK | `gen_random_uuid()` |
| `user_id` | `UUID` NOT NULL | FK → `users` ON DELETE CASCADE |
| `client_id` | `UUID` NOT NULL | Unique `(user_id, client_id)` — the sync key |
| `kind` | `TEXT` NOT NULL | `CHECK (kind IN ('waist'))`. One kind this cycle. The table name stays plural so a later kind is a check widening, not a new table |
| `value` | `NUMERIC(5,1)` NOT NULL | As typed. Sanity, **not** a clinical band and **not** shown as a target: **cm 40.0–200.0**, **in 15.8–78.7** (inward so every accepted inch converts inside the cm check; factor 2.54). Nutrition Coach may widen these before Agent 13 writes the file |
| `unit` | `body_measurement_unit` NOT NULL | `cm` or `in`. Not converted before storage |
| `measured_on` | `DATE` NOT NULL | The **logical date** (client day boundary 04:00), same role as `body_weight_logs.measured_on` |
| `updated_at`, `server_updated_at`, `created_at`, `deleted_at` | `TIMESTAMPTZ` | Same meanings as `body_weight_logs` |

Indexes: `uq_body_measurements_client (user_id, client_id)`; partial unique `uq_body_measurements_day (user_id, kind, measured_on) WHERE deleted_at IS NULL`; `ix_body_measurements_pull (user_id, server_updated_at)`.

**Lock (V4-D6).** No new lock column. The existing `user_profiles.weight_tracking_locked_at` is the lock, set from `lock_sources` `food_ed`, `food_lowea`, `screening_obstetric` (§6.13.1). A self-declared ActiveLimited exit (Step 187) **does not** clear it.

**Write guards (§7.18, extended).** Push key `body_measurements`, `payload_version` 1 (no legacy shape). Same clock clamp, date window and batch caps as §7.18. Quota: ≤ 3 `body_measurements` rows per user per logical day (the one live row plus a correction and a tombstone). **While `weight_tracking_locked_at` is set, every write is rejected**, including tombstones, with the existing code `weight_tracking_locked`. The rest of the batch is applied. **Do not copy** `upsert_body_weight` in `back/app/modules/logs/sync_service.py`: that function **returns without writing and without an error** when the lock is set (verified 2026-12-01). BSEC-D-001 asked for a rejection. Waist implements the rejection. Changing the weight path is not this migration; Agent 17 can fold it into the same review if they want one behaviour.

**Pull.** While the lock is set, pull **omits** `body_measurements` (a reinstall must not repaint a number the UI is required to hide). Export still returns the owner's rows. `body_weight_logs` pull today does **not** omit locked rows; waist does not copy that.

**Shown value.** Weekly average only, with the unit. Never a single day. Thin series: **"Tendencia en 2 semanas"**. Client rule, not a column.

**Export, delete, retention.** `GET /account/export` adds `body_measurements` and becomes `format_version: 3` (additive; version 2 clients ignore the key). Delete cascades with the user. Retention: until account deletion, same as body weight. No separate purge.

**Coach grounding.** One token, **trend direction only**: `up` \| `down` \| `flat`, and only when two weekly averages exist **and** the lock is off. No value, no unit, no single day. When the lock is on, **or** when there are not two weeks, the key is **absent** (those two cases look the same, so the prompt does not reveal the lock). A grounding test asserts no numeral. Wins are not grounded.

**Client SQLite.** The synced table is mirrored locally (offline log, then push), next `SCHEMA_VERSION` after the current **14** (`front/src/db/schema.ts`). PRD text that says 13 is behind the code. If another change takes 15 first, this mirror uses the next free integer. It is not one of the local-only keys in §18.9.

### 18.8 Rulesets (Steps 169, 175, 182, 186, 191)

Governance of §5 still applies: version bump, fixtures in the same change, and a Python twin **only when the server must decide the same thing**. Content is not written in this step.

| Path | Semver | Twin | Why |
| ---- | ------ | ---- | --- |
| `rulesets/plan/plan_templates.v2.json` | file id unchanged; `generator_version` **2.1.0** | **TS + Python**, and `safety.py` for the minimal shape | The server verifies plans and proposals. A client-only generator would let the two diverge |
| `rulesets/recovery_ruleset.json` | **1.3.0** | **TS + Python** | The server recomputes the score on sync. Pain stays out of the number (§18.4) |
| `rulesets/schema/equipment_inventory.schema.json` | **1.1.0** (optional approximate class; exact weights still valid) | **TS (Zod) + Python (Pydantic)** | Both sides already validate the document |
| `rulesets/program/start_route.v1.json` | `start_route.v1`, `schema_version` **1.0.0** | **Client only** | Seven days, one task list per day (ids and kinds, copy in i18n). D1–D7 content is Step 164 / 186. The server does not gate an endpoint on the day number. Week-2 still uses the existing plan generator. A twin is added later only if the server must prove D7 |
| `rulesets/progress/wins.v1.json` | `wins.v1`, function **1.0.0** | **Client evaluator only** | Kinds: sessions done, protein meals, reps or load up, walk days. **Max 5.** The output type has **no streak field** and no "fallaste" string. Fixtures in TS. The weekly **decision** stays on `closing.v1` / the proposal pipeline. Wins are not pushed |
| `rulesets/content/guides.v1.json` | `guides.v1`, `schema_version` **1.0.0** | **Client only** | Versioned offline JSON, locales `es` and `en`, title and body as i18n keys, tags, deep-link id. Bundled the way `recipes.v1` is bundled (`front` imports a copy; the canonical file stays under `rulesets/`). Schema `additionalProperties: false` and **no kcal, macro or gram field**. A block that is unsafe on the ED branch is omitted from that guide's body **for every user**, or replaced by a safe block. The guide **id stays in the catalog for every branch**, so `guide_opened` does not appear on one branch only (§10.5 stream-shape rule). A guide that cannot be made safe is not shipped |
| `rulesets/nutrition/recipes.v1.json` | `schema_version` **1.0.0 → 1.1.0** (file id `recipes.v1` stays) | **Client only** | Verified: the only reader is `front/src/nutrition/meals/catalog.ts`. No Python evaluator, so tags do not need a twin. Add `situation`: `home` \| `no_cook` \| `eating_out` \| `delivery` (Casa · Fuera · Sin cocinar · Domicilio). Add optional `budget` as a closed list the Nutrition Coach names at Step 191; until that list is written the key is omitted. **No kcal and no macros** (V4-D9: "Delivery sin arruinar" is content only, after release, still without macros) |

`start_route` day tasks are ids. DayPlan still returns at most three items; D1's three tasks are the cap, not a fourth row.

### 18.9 Local-only state (V4-D7)

One SQLite table `device_state`, **one row, not in `/sync/push` or `/sync/pull`**. Added at the next `SCHEMA_VERSION` when Step 171 lands. Later slices add nullable columns; they do not invent a second table.

| Column | Values | Written by |
| ------ | ------ | ---------- |
| `day_mode` | `full` \| `minimal` | Step 171. The sheet reasons are not columns |
| `day_mode_on` | logical date | Mode applies only on that date. Next day starts at `full` |
| `route_started_on`, `route_day` (`1`–`7`), `route_completed_days`, `route_skipped_days` | route pointer | Step 188. A skipped day is stored so the UI can leave it blank. It is **never** rendered as failed |
| `weekly_snapshot_json` | `{ iso_week, win_ids: string[≤5] }` | Step 182. Cache of the client evaluator. Recomputable. No measurements inside |

Wiped on sign-out, delete and identity change, with the rest of SQLite (§9.5).

**When a sync key is required** (not in this cycle):

| State | Stays local until | Why the synced logs are not enough |
| ----- | ----------------- | ---------------------------------- |
| `day_mode` | A second device must show the same mode **before** the day is closed, or a Phase-2 guarantee must prove the mode itself | The work already syncs (`workout_logs.session_type = minimal`, or a `walk_log`). The mode is presentation. Do not sync the reason |
| `route_progress` | Multi-device resume, or the guarantee must prove D7 from the server | **Accepted cost:** a reinstall can show the route header again. Plan rows stay on the server. Step 188 must not create a second plan when the pointer is missing: week-2 generation stays idempotent on the existing plan version. Losing the pointer does not delete logs |
| Weekly snapshot | The exact five win ids must match on two devices | Otherwise each device recomputes from synced logs + `wins.v1` |

### 18.10 Navigation (Step 183, V4-D4)

When `v4_progress` is **off**, tabs stay `Hoy · Entreno · Comida · Sueño` (`MainTabs.tsx` route `Sleep`).

When it is **on**:

| Surface | Behaviour |
| ------- | --------- |
| Tabs | `Hoy · Entreno · Comida · Progreso`. Labels from i18n (Step 167 already removes the hard-coded English titles) |
| Sleep | The same `SleepScreen`, registered as a **stack** screen. Route name stays **`Sleep`** so existing `navigate("Sleep")` keeps working. Reachable from Progreso and from Profile. Logs, `bed_time` / `wake_time`, and the 7–9 h target are unchanged. Sleep mini-onboarding is not a gate (FR-A23): baseline comes from the first logs |
| Deep links | Notification responses and any linking entry that targeted the Sleep **tab** open that stack screen. Known call site besides the tab: `front/src/setup/useBlockGate.ts` (`navigation.navigate("Sleep")`). Agent 12 searches for the route name; there is no separate linking module in `front/src` today. The push payload does not need a new route string |
| Flag off again | The tab returns. The stack registration can stay; the tab is what the flag chooses |

### 18.11 Analytics allow-list (Steps 172, 184, 189, 193)

Same mechanism as §10.5: typed allow-list, runtime drop, throw in `__DEV__`. **Events only. No health values.** Properties below are the whole set; anything else is dropped. **Identical event-name sequences** on the limited, ED, low-EA, obstetric, pain and clearance fixtures (the §10.5 negative test grows these events). No property carries a band, a reason, a measurement, a load, or RIR.

| Event | Properties | Fired when | Step |
| ----- | ---------- | ---------- | ---- |
| `day_plan_viewed` | `item_count` (`1` \| `2` \| `3`) | Plan del día rendered | 172 |
| `minimal_day_chosen` | **none** (no reason, no band) | The user confirms Día mínimo | 172 |
| `day_closed` | **none** | The day is closed. "Complete" is **not** a property (a property that is only `complete` on the minimum path would mark that path) | 172 |
| `weekly_review_viewed` | **none** | The review is shown | 184 |
| `waist_logged` | **none** (no value, no unit) | A waist row is saved | 184 |
| `wins_shown` | `count` bucket `0` \| `1-2` \| `3-5` | The wins list is shown. Not the win ids | 184 |
| `route_day_completed` | `day` (`1`–`7`) only | A route day is marked done | 189 |
| `route_completed` | **none** | D7 done | 189 |
| `guide_opened` | `guide_id` (catalog id) | A guide is opened. Ids exist on every branch (§18.8) | 193 |
| `meal_situation_chosen` | `situation` (`home` \| `eating_out` \| `no_cook` \| `delivery`) | **"¿Dónde comes hoy?"** Casa · Fuera · Sin cocinar · Domicilio | 193 |

`flow_version` super property gains `v4` when any v4 flag is on; it does not encode which safety branch. The north star (§18.1) is not one of these events.

### 18.12 Flags (Step 163)

Same mechanism as §11.1. Add to `back/app/modules/config/flags.py` and `front/src/flags/defaults.ts`. **All five default `false`.** `FLAGS_VERSION` bumps from the code value **`2026-11-16.1`** to **`2026-12-01.1`**. The parity test of the two default lists stays. Server endpoints of a disabled flag return 404 `feature_disabled`, except the safety floors.

| Flag | Controls | Off means | Requires (on) |
| ---- | -------- | --------- | ------------- |
| `v4_day_plan` | `DayPlan`, Día mínimo, quick-log sheet, `day_mode` | v3 `RoutineList` | `v3_today_routine` |
| `v4_beginner_mode` | Experience `beginner`, approximate inventory, last-set question, one-tap sets | v3 experience list and the v3 set logger | `v3_guided_session` |
| `v4_progress` | Progreso tab, waist, wins, weekly review, Sleep leaves the tab bar | Sleep stays a tab; no waist UI | `v3_today_routine` |
| `v4_guides` | Guides and the meal-situation selector | v3 meal options; no guide screen | `v3_food_setup` |
| `v4_start_route` | "Tu ruta de 7 días" and the redistributed setup order | v3 per-block setup order | the other four `v4_*` flags |

**Not behind a flag:** 18+ gate, PAR-Q and the ActiveLimited track, F3 / F4 branches, the weight and waist lock, regional emergency copy, no-kcal copy. The sentence **"Mi médico me dio el visto bueno"** is removed in **both** flag states at Step 187 (safety copy is not reverted by turning a flag off). The limited track itself stays.

### 18.13 Security plan for Agents 17 and 16

Agents 15, 16 and 17 are not overridden. Agent 15's existing gate covers every new screen (the minimum-day sheet, the last-set question as a radiogroup, Progreso, the route header as one sentence, guides at 200 % text). The lists below are the security review, not that accessibility pass.

**Agent 17 (backend, data, rulesets), before the owning slice merges:**

1. `0015`: enum value added alone; downgrade note; API accepts `beginner` and still rejects unknown strings; `MESOCYCLE_WEEKS['beginner'] = 4`.
2. `0016`: CHECKs, both uniques, cascade, no value in logs or in a 422 body, quota, clock clamp. Lock rejection uses `weight_tracking_locked` and does **not** silent-drop. Pull omits the table while locked. Export version 3 returns the rows to the owner only. Delete cascade test includes the table.
3. Grounding: direction or absent key; fixture with a numeral fails. No waist value in Sentry.
4. `safety.py` minimal shape and recovery **1.3.0** parity, including "pain does not change the number".
5. RIR: null still accepted; 0 / 1 / 3 accepted; no new required field.
6. Guides and recipes schemas cannot express kcal or macros.
7. Step 187, when it arrives: self-declared exit stores a timestamp on the existing clearance pair if it can, and **never** a document upload and never a column for a clinician's name. If `clearance_kind` cannot say `self_declared`, that is a **later** `ADD VALUE` revision of its own, not `0015` or `0016`. It must not clear `weight_tracking_locked_at`.

**Agent 16 (client):**

1. Allow-list of §18.11, including the negative test (identical sequences, no value-like property).
2. `device_state` and the waist mirror wiped on sign-out, delete and identity change. Waist and `day_mode` never in navigation params, analytics, logs or Sentry breadcrumbs.
3. Locked branch: no weight and no waist on Progreso; wins still render; the events of §18.11 still fire in the same order.
4. Flag off: Sleep tab, v3 Today, no beginner row, no guide entry. The doctor-exit string stays absent (§18.12).
5. Beginner screens: the string "RIR" is absent in es and en. `media_ref` is not requested.
6. `__DEV__` bypasses still unreachable in release. No new secret in `EXPO_PUBLIC_*`.

### 18.14 Reversibility

| Lever | Effect |
| ----- | ------ |
| All five flags off | v3 behaviour for Today, tabs, experience, food and setup order (§18.12). Rows already written are kept |
| `0015` / `0016` | Additive. Rollback of the **product** is the flag, not a downgrade. A downgrade of `0016` deletes waist data; do not use it as the rollback |
| Local `device_state` | Left in the SQLite file when a flag turns off (unread). Sign-out still wipes it |
| Rulesets 2.1.0 and 1.3.0 | Old clients send no `checkin.mode` and no `minimal` session. Both stay valid. New servers still score a full check-in as 1.2.0 did |
| Not reversible by a flag | Removal of the doctor-exit string (Step 187), and the safety floors |

### 18.15 Open points (do not block Step 163)

| # | Point | Owner |
| - | ----- | ----- |
| 1 | Waist sanity bounds (40.0–200.0 cm, 15.8–78.7 in) are a technical check. Widen or narrow **before** `0016` is written | Nutrition Coach, then Agent 13 |
| 2 | `budget` enum values on recipes 1.1 | Nutrition Coach at Step 191 |
| 3 | `upsert_body_weight` silent-drops while locked. Waist will not. Whether weight should reject too is an Agent 17 call, outside `0016` | Agent 17 |
| 4 | V4-D2's stored timestamp is Step 187. It is not `0015` or `0016` | Agent 13 at Step 187, Agent 17 reviews |
| 5 | Step 162's "§15" is this **§18** | Readers of the implementation plan |
