# TRD — Not_name_fit_app

**Technical Requirements Document — v2 (guided training plan)**

| Field             | Value                                                                                                                                                                      |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Product**       | Not_name_fit_app — Recovery and body composition coach for LatAm                                                                                                           |
| **Version**       | v2 — October 29, 2026 (supersedes v1, July 22, 2026)                                                                                                                       |
| **Author / role** | Agent 04 — Tech Architect                                                                                                                                                  |
| **Based on**      | `planing/app-flow.md` v2 (§12 architecture notes, §14 resolved decisions), `planing/PRD.md` v2 (FR-A01…FR-E09, NFR-01…NFR-11), `lean/experiment-card.md` (§6 rollback map, §10.1 PO decisions), the code in `back/`, `front/`, `rulesets/` on branch `feat/re-desing` |
| **Authority**     | This TRD is authoritative for schema, API and client architecture. `planing/back-schema.md` is the backend data catalog and must match §6 of this document. Where `app-flow.md` §12 and this TRD disagree, this TRD wins |
| **Build scope**   | Full flow A–E as MVP in vertical slices (PO override, experiment-card §10.1 #1). **Slice A is specified in full (§6–§12); B–E in outline (§13)**                            |
| **Gate status**   | Build proceeds outside the learning gate by PO decision (to be logged by Agent 26). Security gates (Agents 16, 17) are not overridden and apply to every slice              |

---

## 0. Changelog

### 0.1 v1 → v2 (this revision)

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
| 2026-10-29 | v2 — guided plan, mandatory onboarding, Slice A full spec, B–E outline (this document) |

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

**Anti-objectives (unchanged):** microservices, multi-country, wearables, payments, premature scale work.

---

## 2. Architecture delta vs current code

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
{ "identifier": "ana@example.com" }
// response 202 (identical for new, pending and active identifiers)
{ "status": "code_sent", "dev_code": "123456" }   // dev_code only when environment = development
```

- New identifier → create `users(status=pending)` + code (`purpose=register`). Pending → new code (`register`). Active → new code (`login`). Never reveals which case applied.
- Errors: 400 `validation_error` (not an email or phone), 429.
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

---

## 9. Slice A — Frontend (Agent 12)

### 9.1 Navigation (React Navigation route names)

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

---

## 11. Feature flags (NFR-11)

### 11.1 Mechanism

- **Source of truth: backend settings**, env var `FEATURE_FLAGS` (JSON object of booleans) merged over code defaults in `back/app/modules/config/flags.py`, served by `GET /config/flags`. Rollback = change env + redeploy (minutes), within the experiment-card 2-working-day rollback rule.
- **Client:** bundled defaults `front/src/flags/defaults.ts` (identical to backend defaults), cached in `sync_metadata` key `flags` after each fetch (launch, foreground). Offline uses the cache, then the defaults.
- **Server enforcement:** endpoints of a disabled slice return 404 `feature_disabled`; onboarding screens are computed from the variant pinned at consent.
- PostHog feature flags are **not** used: they would require network for evaluation, send flag-evaluation events, and couple safety-relevant gating to a third party.
- Flags are global (not per user). The waitlist arm is dropped (experiment-card §10.1 #3); per-user assignment can be added later as `user_profiles.experiment_arm` without changing this mechanism.

### 11.2 Flags

| Flag | Default at Slice A ship | Controls | Off means |
| ---- | ----------------------- | -------- | --------- |
| `onboarding_body_sleep` | `true` | Screens 3 and 6 in onboarding | `short` variant for new consents (app-flow §14 #1 fallback) |
| `analytics_enabled` | `true` | PostHog capture | Kill switch; no events |
| `slice_b_guided_plan` | `false` | Plan generation, Training tab, reveal plan content | v1 free logging + band; reveal shows inputs summary |
| `slice_c_today_v2` | `false` | Next-action Today, v2 tabs, pain question | v1 Today; pain triage copy stays |
| `slice_d_food_anchors` | `false` | Anchors, weight tracking | v1 adherence + hydration |
| `slice_e_coach_proposals` | `false` | Proposal generation and cards | v1 coach chat |

**Never behind a flag:** consent, 18+ gate, health screening, Blocked and ActiveLimited states, referral copy, export/delete, encryption, disordered-eating guardrails and no-deficit rules (when D ships).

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

### 13.5 Constraints Slice A must respect (so B–E fit)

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
