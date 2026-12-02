# Backend Schema — Not_name_fit_app

**Backend structure, database design, and relationships (MVP)**

| Field             | Value                                                                                        |
| ----------------- | -------------------------------------------------------------------------------------------- |
| **Product**       | Not_name_fit_app — Recovery and body composition coach for LatAm                             |
| **Date**          | July 22, 2026 (v1) · October 29, 2026 (v2) · November 11, 2026 (v3) · **December 1, 2026 (v4)** |
| **Author / role** | Architecture (`architect` agent)                                                             |
| **Based on**      | `planing/TRD.md` (source of truth), `planing/PRD.md`, `planing/app-flow.md`                  |
| **Scope**         | Backend only — `back/` (FastAPI), PostgreSQL schema, ports/adapters, migrations, sync design |
| **Roadmap phase** | MVP (months 2–6), Android-only closed beta 100–300 users in Colombia. **v3 note (PO 2026-11-11):** real-client test stays in Colombia (es-CO); US clients are descriptive only / design target (imperial, English); no iOS decision (Q-V3-02 closed) |
| **Repo status**   | **v1 and v2 are implemented in `back/` (Alembic `0001`–`0006_slice_e_proposals`).** The November 2026 note below called v3 "specified, not built". **[v4] replaces that status:** Alembic head is **`0014_sleep_schedule_times`** (`0007`–`0013` are in `back/alembic/versions/`). v4 revisions **`0015_v4_beginner`** and **`0016_v4_body_measurements`** are specified in §7.10 and §10.2 and are **not executed** |

> **v2 note (2026-10-29, Agent 04).** `planing/TRD.md` v2 §6 is authoritative for the Slice A schema (goal enum v2, onboarding columns, `health_screenings`, `recurring_activities`, `users.analytics_id`, `consents.policy_locale`). This catalog is updated in §5, §7.8 and §13 to match. Two differences from the original blueprint below are deliberate and reflect the code: ORM models live in one file (`back/app/db/models.py`) and modules are not split into domain/application/infrastructure layers (TRD v2 §3.3).
>
> | Date | Change |
> | ---- | ------ |
> | 2026-07-22 | v1 blueprint |
> | 2026-10-29 | v2: goal enum v2, Slice A tables and columns (§5, §7.8, §13); pointer to TRD v2 §6 |
> | 2026-11-11 | **v3 (Agent 04):** new and changed tables, columns and enums for minimal onboarding, units, inventory, per-set logs, walk / complementary / rest, plan reviews, Food setup (§5.1, §6.1, §7.9, §13); migration and backfill plan (§10.1); **minimization decision for the full date of birth (§12.1)**; open decisions (§15.1) |
> | 2026-11-11 | **v3.1 (Agent 04):** **Option B decided by the PO** (§12.1 closed): no `birth_date` column, no `birth_year` mirror, no backfill. Agent 17 findings applied (V3-001, 003, 005, 006, 009, 011, 012, 014, 016, 018, 019, 020): `country` nullable + `region_source`, inward lb / in bounds, `food_setups.revision`, `walk_logs.level_applied` never NULL, composite FKs and uniques (§7.9, §10.1, §15.1); map in `TRD.md` §14.5 |
> | 2026-12-01 | **v4 (Agent 04):** `training_experience` value `beginner` (`0015`) and table `body_measurements` (`0016`), lock, sync key, export (§5.2, §7.10, §10.2, §13). Authority: `TRD.md` §18. Not executed |
>
> **v3 note (2026-11-11, Agent 04).** `planing/TRD.md` v3 §6.8–§6.14 is authoritative; where this catalog and the TRD differ, **the TRD wins** and this file is corrected. Sections 1–4, 7.1, 7.3–7.7 and 8–9 are unchanged by v3 except where a "v3" marker appears. **This document contains no executable migration**: the SQL in §5.1 and the tables in §7.9 are a catalog for Agent 13 to implement and Agent 17 to review. The v2 text (e.g. `birth_year`, the `equipment_access` enum, `weight_kg`) describes what is **built**; each is marked "superseded by v3" where it changes, and is dropped only by `0013` (§10.1).
>
> **[v4] note (2026-12-01, Agent 04).** `TRD.md` §18 is authoritative for the weight-loss pivot. This catalog adds §5.2, §7.10 and §10.2 only. `0015` and `0016` are not written yet. `day_mode`, route progress and the weekly wins snapshot are **not** Postgres tables (TRD §18.9).

> **Document objective:** turn the architecture decisions in `TRD.md` (§5–§8, §11, §15, §16) into a concrete, implementable **backend blueprint**: the hexagonal folder structure per module, the full **PostgreSQL schema** (tables, columns, types, constraints, indexes), the **entity relationships**, the **offline-first sync design** (idempotent pull/push), the **repository ports**, and the **migration / scaling strategy**. This is the handoff artifact for backend implementation of Slice 2 (persistence + history) and the data foundation for Slices 3–4.

---

## 1. Design principles (backend)

Inherited from `TRD.md` §2 and reinforced here for persistence:

1. **Hexagonal (Ports & Adapters).** The domain never imports SQLAlchemy, FastAPI, or Pydantic. Persistence lives behind a **repository port** (`Protocol`/ABC) implemented by a SQLAlchemy adapter. Switching Postgres → Timescale → Cockroach touches only the adapter.
2. **The database is an adapter, not the model.** Domain entities are plain Python objects/dataclasses (or Pydantic domain models that never leak the ORM). A **mapper** translates ORM row ⇄ domain entity ⇄ HTTP DTO.
3. **Server is the source of truth; client is autonomous.** Logs arrive from the device (optimistic, offline-computed index). The backend **recomputes** `RecoveryScore` and returns it on the next pull.
4. **Idempotent, conflict-safe sync.** Every syncable record carries a device-generated `client_id` (dedup key) and a client `updated_at` (last-write-wins). The server owns a separate `server_updated_at` cursor for pull.
5. **Soft deletes for sync.** Syncable tables use `deleted_at` tombstones so the pull can propagate deletions to other devices; hard deletes are reserved for account deletion (GDPR-style right).
6. **Configuration over deployment.** Weights, thresholds, band texts, and the coach message cap live in the `ruleset_versions` / config tables, not in code.
7. **Data minimization & privacy.** No body photos, no free-text health notes in the MVP. Tokens/codes are stored hashed. No PII in logs. Encryption at rest via the managed provider.
8. **Scale without rewrite.** Time-series-heavy tables (`*_logs`, `recovery_scores`) are designed from day 1 for date-range partitioning and read replicas.

---

## 2. Backend folder structure (`back/`)

Hexagonal modular monolith. Each bounded context (`TRD.md` §5.2) is a self-contained package with the same anatomy; the app factory wires routers and dependency-injected adapters.

```
back/
├── app/
│   ├── main.py                          # app factory: create_app(), mounts routers, wires DI
│   ├── config.py                        # settings (env), DB URL, JWT secrets, CORS
│   ├── db/
│   │   ├── base.py                      # SQLAlchemy DeclarativeBase, naming convention
│   │   ├── session.py                   # async engine + AsyncSession factory (asyncpg)
│   │   └── types.py                     # reusable column types (UUID, enums, timestamptz)
│   │
│   ├── shared/                          # kernel (no domain logic, no framework leakage)
│   │   ├── errors.py                    # DomainError, NotFound, Conflict, Unauthorized...
│   │   ├── result.py                    # Result/Either helpers
│   │   ├── ids.py                       # UUID (v7) generation helpers
│   │   ├── clock.py                     # Clock port (now()) for testable time
│   │   ├── pagination.py                # cursor/limit helpers
│   │   └── logging.py                   # structlog config (request_id, user_id)
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── domain/
│   │   │   │   ├── entities.py          # User (identity), RefreshToken, VerificationCode, Consent
│   │   │   │   ├── value_objects.py     # Identifier (email|phone), IdentifierType
│   │   │   │   └── ports/
│   │   │   │       ├── user_repository.py
│   │   │   │       ├── refresh_token_repository.py
│   │   │   │       ├── verification_code_repository.py
│   │   │   │       ├── token_service.py         # JWT sign/verify port
│   │   │   │       └── verification_sender.py   # email/SMS port (adapter deferred)
│   │   │   ├── application/
│   │   │   │   ├── register.py
│   │   │   │   ├── verify_code.py
│   │   │   │   ├── login.py
│   │   │   │   ├── refresh_session.py
│   │   │   │   └── record_consent.py
│   │   │   └── infrastructure/
│   │   │       ├── http/router.py               # /auth/*
│   │   │       ├── http/schemas.py              # Pydantic request/response DTOs
│   │   │       ├── persistence/models.py        # SQLAlchemy: users, refresh_tokens, ...
│   │   │       ├── persistence/repositories.py  # adapters implementing the ports
│   │   │       ├── security/jwt_service.py      # TokenService adapter
│   │   │       └── mappers.py
│   │   │
│   │   ├── profile/                     # user_profiles (baseline, goal, locale, country)
│   │   ├── logs/                        # sleep_logs, workout_logs, daily_checkins, nutrition_checkins + sync
│   │   ├── recovery/                    # recovery_scores + Python ruleset interpreter (source of truth)
│   │   ├── coach/                       # coach_messages, coach_usage_daily, LlmProvider port
│   │   ├── notifications/               # notification_preferences, push_tokens, scheduler
│   │   └── config/                      # ruleset_versions (remote config)
│   │
│   └── api/
│       └── deps.py                      # FastAPI dependencies: get_session, get_current_user, rate_limit
│
├── rulesets/                            # symlink/shared: recovery_ruleset.json + parity fixtures
├── alembic/                             # versioned migrations (env.py + versions/)
├── alembic.ini
├── tests/                              # unit (domain), integration (adapters), parity (recovery)
└── pyproject.toml                       # deps managed with uv/Poetry
```

**Dependency rule:** `infrastructure → application → domain`. The `domain/` layer of every module imports nothing from `infrastructure/` or any framework. Adapters in `infrastructure/` implement the `Protocol`/ABC ports declared in `domain/ports/`, wired via FastAPI `Depends` in `api/deps.py`.

---

## 3. Module → tables map

| Module          | Owns tables                                                          | Key responsibility (TRD §5.2)                                     |
| --------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `auth`          | `users`, `refresh_tokens`, `verification_codes`, `consents`          | Identity, passwordless verification, session, refresh, consent    |
| `profile`       | `user_profiles`                                                      | Baseline, goal, country, locale, progressive profiling            |
| `logs`          | `sleep_logs`, `workout_logs`, `daily_checkins`, `nutrition_checkins` | Daily logging; idempotent sync by `client_id`                     |
| `recovery`      | `recovery_scores`                                                    | Index recompute (source of truth); versioned by `ruleset_version` |
| `coach`         | `coach_messages`, `coach_usage_daily`                                | LLM proxy, prompt grounding, daily cap                            |
| `notifications` | `notification_preferences`, `push_tokens`                            | Reminders + band alerts; device push registration                 |
| `config`        | `ruleset_versions`                                                   | Remote config: weights, thresholds, band texts, message cap       |

**Module map as built and as extended by v3** (the repo uses flat modules, `back/app/modules/<name>/{router,service,schemas,domain/}`; the v1 hexagonal layout above is the original blueprint, TRD v2 §3.3):

| Module (built) | v2 tables | **v3 additions** |
| -------------- | --------- | ---------------- |
| `auth`, `account` | `users`, `refresh_tokens`, `verification_codes`, `consents` | Export `format_version = 2`, delete cascade covers every new table |
| `onboarding` | — (state on `user_profiles`) | **Setup API** (`/setup`, step pointers and completion timestamps), consent + data screen |
| `profile` | `user_profiles`, `recurring_activities` | New `user_profiles` columns (§7.9.1) |
| `screening` | `health_screenings` | `answered_in` |
| `plan` | `training_plans`, `plan_sessions` | `place`, `mesocycle_index`, `walk_level`, `day_kinds`, session kind `complementary`, `plan_templates.v2`, `walk_levels.v1`, `closing.v1` twins |
| `proposals` | `plan_proposals` | `origin`, **`plan_reviews`** (new), validator 2.0.0 in `domain/safety.py` |
| `logs` | `sleep_logs`, `workout_logs`, `exercise_logs`, `daily_checkins`, `nutrition_checkins`, `body_weight_logs` | Per-set `exercise_logs`, `workout_logs` session columns, `body_weight_logs` value + unit, **`walk_logs`**, **`complementary_logs`**, **`rest_logs`**. **[v4]** adds **`body_measurements`** (§7.10) |
| `pain` | `pain_areas` | Referenced by `exercise_logs.pain_area_client_id` (area never copied) |
| `nutrition` | — (anchors, guardrails) | **`food_setups`** (new, encrypted) |
| **`inventory`** (new, small) | — | **`equipment_inventories`** (new) |
| `config` | `ruleset_versions`, flags | New flags and `FLAGS_VERSION` (TRD §11.3), `region_config.v1` is a file ruleset, not a table |
| `coach`, `recovery`, `notifications` | unchanged | Coach grounding fields (TRD §7.20) |

> **Ownership rule:** a table is written only by its owning module's repository. Cross-module reads go through the owning module's application layer or a read port — never a foreign SQLAlchemy model reaching into another module's tables. This keeps modules extractable (TRD §5.4).

---

## 4. Conventions (all tables)

| Convention         | Decision                                                                                                                           |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| **Primary key**    | `id UUID` — **UUIDv7** generated app-side (time-ordered → index locality) with `gen_random_uuid()` (pgcrypto) as DB fallback.      |
| **Timestamps**     | `timestamptz` in UTC. `created_at` (default `now()`), `updated_at` (client-authored on syncable tables), `server_updated_at`.      |
| **Naming**         | snake*case tables (plural) and columns. FKs `<entity>_id`. Alembic constraint naming convention (`ix*`, `uq*`, `fk*`, `ck\_`).     |
| **Enums**          | Native Postgres `ENUM` types (mirrored by Python `StrEnum` in the domain). Listed in §5.                                           |
| **Soft delete**    | Syncable tables carry `deleted_at timestamptz NULL`; queries filter `deleted_at IS NULL` except the pull (which sends tombstones). |
| **Sync fields**    | Syncable tables carry `client_id UUID`, `updated_at` (client LWW), `server_updated_at` (pull cursor, set server-side on write).    |
| **FK on delete**   | `ON DELETE CASCADE` from `users` to all user-owned tables (supports account deletion in one transaction).                          |
| **Money/decimals** | None in MVP. `hours` uses `NUMERIC(3,1)`.                                                                                          |

---

## 5. Enumerations

Declared as Postgres `ENUM` types (and Python `StrEnum` in each domain), so the DB enforces valid values and mypy checks them in code.

```sql
CREATE TYPE identifier_type   AS ENUM ('email', 'phone');
CREATE TYPE user_status       AS ENUM ('pending', 'active', 'deleted');
CREATE TYPE verification_purpose AS ENUM ('register', 'login');
CREATE TYPE consent_type      AS ENUM ('health_data', 'terms', 'privacy');
CREATE TYPE user_goal         AS ENUM ('build_muscle', 'recomposition', 'fat_loss', 'health', 'performance');  -- v2 (0002); v1 was ('recover_better','perform_more','maintain')
CREATE TYPE training_experience AS ENUM ('novice', 'intermediate', 'advanced');          -- v2
CREATE TYPE equipment_access  AS ENUM ('full_gym', 'home_dumbbells', 'bodyweight');      -- v2
CREATE TYPE activity_kind     AS ENUM ('running', 'team_sport', 'crossfit', 'physical_job'); -- v2
CREATE TYPE activity_effort   AS ENUM ('easy', 'moderate', 'hard');                      -- v2
CREATE TYPE screening_status  AS ENUM ('cleared', 'limited');                            -- v2
CREATE TYPE clearance_kind    AS ENUM ('general', 'obstetric');                          -- v2
CREATE TYPE biological_sex    AS ENUM ('male', 'female', 'other', 'unspecified');
CREATE TYPE locale_code       AS ENUM ('es', 'en');
CREATE TYPE workout_type      AS ENUM ('strength', 'cardio', 'sport', 'other');
CREATE TYPE recovery_band     AS ENUM ('green', 'yellow', 'red');
CREATE TYPE confidence_level  AS ENUM ('high', 'medium', 'low');
CREATE TYPE coach_role        AS ENUM ('user', 'assistant', 'system');
CREATE TYPE ruleset_status    AS ENUM ('draft', 'active', 'archived');
CREATE TYPE push_platform     AS ENUM ('android', 'ios');
```

### 5.1 v3 enumerations **[v3]** (catalog, not executable; one revision each, see §10.1)

```sql
-- migration 0007 (profile, units, setup)
CREATE TYPE unit_system       AS ENUM ('imperial', 'metric');
CREATE TYPE weight_unit       AS ENUM ('kg', 'lb');
CREATE TYPE height_unit       AS ENUM ('cm', 'in');                  -- imperial height is stored as total inches
CREATE TYPE training_place    AS ENUM ('gym', 'home');
-- migration 0008 (inventory)
CREATE TYPE equipment_package AS ENUM ('full_gym');
-- migration 0010a (alone in its revision)
ALTER TYPE session_outcome ADD VALUE 'partial';                      -- built enum from 0003 (done, adjusted, skipped, replaced)
-- migration 0009 (walk / complementary)
ALTER TYPE session_kind ADD VALUE 'complementary';                   -- built enum from 0003 (strength, cardio, recovery, recurring_block, deload); ADD VALUE kept in its own transaction, not used in the same revision
-- migration 0010 (per-set logs, session)
CREATE TYPE set_type          AS ENUM ('approach', 'probe', 'working');
CREATE TYPE set_state         AS ENUM ('done', 'skipped', 'couldnt');
CREATE TYPE load_kind         AS ENUM ('weight', 'bodyweight', 'band');
CREATE TYPE band_level        AS ENUM ('light', 'medium', 'heavy');
CREATE TYPE substitution_reason AS ENUM ('pain', 'equipment', 'cannot', 'dislike');
CREATE TYPE session_type      AS ENUM ('normal', 'deload', 'yellow', 'red', 'minimal', 'limited');
-- migration 0011 (reviews, proposals origin)
CREATE TYPE review_kind       AS ENUM ('week2', 'closing');
CREATE TYPE review_decision   AS ENUM ('keep_repeat_insufficient_data', 'keep_progress', 'add_sets_stalled', 'raise_load_or_effort',
                                       'cut_volume_or_deload', 'replace_exercise', 'reduce_days_or_minutes', 'add_day', 'reactive_deload', 'swap_for_pain');
CREATE TYPE proposal_origin   AS ENUM ('coach', 'system_closing', 'system_review', 'system_place_change');
```

- `biological_sex` is **unchanged** (`male`, `female`, `other`, `unspecified`): v3 API and UI accept only `female` / `male`; `unspecified` is kept so the PO decision on "prefer not to say" (Q-V3-12, **open**) needs **no migration** (flag `sex_prefer_not_to_say`).
- `equipment_access` (v2: `full_gym`, `home_dumbbells`, `bodyweight`) is **superseded** by `training_place` + `equipment_inventories`; kept as a derived mirror until `0013`.
- Columns that are small closed sets without enum treatment (`walk_logs.state`, `walk_logs.input_mode`, `complementary_logs.state`, `health_screenings.answered_in`, `equipment_inventories.source`) use `TEXT` + `CHECK`, so a PO decision does not need `ALTER TYPE`.
- `ALTER TYPE … ADD VALUE` cannot be used in the transaction that adds it: both additions are alone in their revisions (`0009` adds `complementary` and uses it only in later code; `0010a` adds `partial`).

### 5.2 v4 enumerations **[v4]** (catalog, not executable; see §10.2)

```sql
-- migration 0015_v4_beginner (this statement alone in the revision)
ALTER TYPE training_experience ADD VALUE 'beginner';
-- migration 0016_v4_body_measurements (created before the table that uses it)
CREATE TYPE body_measurement_unit AS ENUM ('cm', 'in');
```

- `training_experience` stays `novice`, `intermediate`, `advanced`, plus `beginner`. No other value moves.
- `body_measurement_unit` is new. Waist does not reuse `height_unit`, so a later height change cannot widen a waist check.
- `0015` does not add a column. `rir` stays a nullable `SMALLINT` 0–6 (TRD §18.5: null is already accepted). No `day_mode` column and no route table.

> **Adherence & scales:** short 1–5 scales use `SMALLINT` with `CHECK` constraints rather than enums (numeric, index-friendly, easy to feed the ruleset). Nutrition adherence uses a 1–3 scale (`poorly / okay / well`, app-flow §7.3) — kept as `SMALLINT CHECK (1..3)` for future extension to 1–5 without a type migration.

---

## 6. Entity–relationship overview

```mermaid
erDiagram
    users ||--|| user_profiles : "has"
    users ||--o{ refresh_tokens : "issues"
    users ||--o{ verification_codes : "requests"
    users ||--o{ consents : "grants"
    users ||--o{ sleep_logs : "logs"
    users ||--o{ workout_logs : "logs"
    users ||--o{ daily_checkins : "logs"
    users ||--o{ nutrition_checkins : "logs"
    users ||--o{ recovery_scores : "has"
    users ||--o{ coach_messages : "chats"
    users ||--o{ coach_usage_daily : "consumes"
    users ||--|| notification_preferences : "configures"
    users ||--o{ push_tokens : "registers"
    ruleset_versions ||--o{ recovery_scores : "versions"

    users {
        uuid id PK
        string identifier UK "email or phone, normalized"
        enum identifier_type
        enum status
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
    user_profiles {
        uuid user_id PK,FK
        string display_name "nullable"
        smallint birth_year "nullable (v3 Option B: the age field, see 12.1)"
        enum biological_sex
        enum goal
        smallint training_days_per_week "0-7"
        numeric target_sleep_hours "baseline"
        string country "ISO-3166, default CO"
        enum locale
        timestamptz updated_at
    }
    refresh_tokens {
        uuid id PK
        uuid user_id FK
        string token_hash UK
        string device_label "nullable"
        timestamptz expires_at
        timestamptz revoked_at "nullable"
        timestamptz created_at
    }
    verification_codes {
        uuid id PK
        uuid user_id FK
        string code_hash
        enum purpose
        smallint attempts
        timestamptz expires_at
        timestamptz consumed_at "nullable"
        timestamptz created_at
    }
    consents {
        uuid id PK
        uuid user_id FK
        enum type
        string version
        timestamptz granted_at
        timestamptz revoked_at "nullable"
    }
    sleep_logs {
        uuid id PK
        uuid user_id FK
        uuid client_id "dedup key"
        date date
        numeric hours
        smallint quality "1-5"
        timestamptz updated_at "client LWW"
        timestamptz server_updated_at "pull cursor"
        timestamptz deleted_at "tombstone"
    }
    workout_logs {
        uuid id PK
        uuid user_id FK
        uuid client_id
        date date
        enum type
        smallint duration_min
        smallint rpe "1-10"
        timestamptz updated_at
        timestamptz server_updated_at
        timestamptz deleted_at
    }
    daily_checkins {
        uuid id PK
        uuid user_id FK
        uuid client_id
        date date
        smallint energy "1-5"
        smallint mood "1-5"
        smallint soreness "1-5"
        timestamptz updated_at
        timestamptz server_updated_at
        timestamptz deleted_at
    }
    nutrition_checkins {
        uuid id PK
        uuid user_id FK
        uuid client_id
        date date
        smallint adherence "1-3"
        smallint hydration "nullable"
        timestamptz updated_at
        timestamptz server_updated_at
        timestamptz deleted_at
    }
    recovery_scores {
        uuid id PK
        uuid user_id FK
        date date
        smallint value "0-100"
        enum band
        jsonb factors
        enum confidence
        string ruleset_version FK
        timestamptz computed_at
        timestamptz server_updated_at
    }
    coach_messages {
        uuid id PK
        uuid user_id FK
        enum role
        text content
        int tokens "nullable"
        timestamptz created_at
    }
    coach_usage_daily {
        uuid id PK
        uuid user_id FK
        date date
        smallint message_count
    }
    notification_preferences {
        uuid user_id PK,FK
        boolean checkin_reminder_enabled
        time checkin_reminder_time
        boolean band_alerts_enabled
        string timezone "IANA, e.g. America/Bogota"
        timestamptz updated_at
    }
    push_tokens {
        uuid id PK
        uuid user_id FK
        string expo_token UK
        enum platform
        timestamptz created_at
        timestamptz revoked_at "nullable"
    }
    ruleset_versions {
        string version PK "semver, e.g. 1.0.0"
        enum status
        jsonb weights
        jsonb thresholds
        jsonb band_texts "es + en"
        smallint message_cap_per_day
        string checksum "sha256 of payload"
        timestamptz created_at
        timestamptz activated_at "nullable"
    }
```

### Cardinality summary

| Relationship                           | Cardinality | Notes                                                                         |
| -------------------------------------- | ----------- | ----------------------------------------------------------------------------- |
| `users` → `user_profiles`              | 1 : 1       | Created together at registration; profile row is mandatory.                   |
| `users` → `refresh_tokens`             | 1 : N       | One active per device; rotated on refresh, old ones revoked.                  |
| `users` → `verification_codes`         | 1 : N       | Short-lived; consumed or expired.                                             |
| `users` → `consents`                   | 1 : N       | One row per consent type+version; append-only history.                        |
| `users` → `*_logs` / `*_checkins`      | 1 : N       | One row per `(user_id, date)` per type (business rule); dedup by `client_id`. |
| `users` → `recovery_scores`            | 1 : N       | One per `(user_id, date)`; recomputed and overwritten on sync.                |
| `ruleset_versions` → `recovery_scores` | 1 : N       | Each score pins the version used → recompute history on recalibration.        |
| `users` → `notification_preferences`   | 1 : 1       | Defaults created at registration.                                             |
| `users` → `coach_usage_daily`          | 1 : N       | One row per `(user_id, date)` — the daily cap counter.                        |

### 6.1 v3 entities and relationships **[v3]**

The diagram shows only what v3 adds or changes; v1/v2 tables above and those built in migrations `0003`–`0006` (`training_plans`, `plan_sessions`, `exercise_logs`, `pain_areas`, `body_weight_logs`, `plan_proposals`) keep their relations.

```mermaid
erDiagram
    users ||--|| user_profiles : "has (v3 columns)"
    users ||--o| equipment_inventories : "owns (one current)"
    users ||--o| health_screenings : "one current, answered_in"
    users ||--o| food_setups : "one current, encrypted"
    users ||--o{ walk_logs : "logs"
    users ||--o{ complementary_logs : "logs"
    users ||--o{ rest_logs : "logs"
    users ||--o{ plan_reviews : "receives"
    training_plans ||--o{ plan_reviews : "week2 / closing"
    plan_reviews ||--o| plan_proposals : "may produce"
    training_plans ||--o{ plan_sessions : "contains (kind adds complementary)"
    workout_logs ||--o{ exercise_logs : "one row per set"
    pain_areas ||--o{ exercise_logs : "pain_area_client_id (reference only)"

    user_profiles {
        enum unit_system
        numeric weight_value
        enum weight_unit
        numeric height_value
        enum height_unit
        enum training_place
        timestamptz training_setup_completed_at
        timestamptz food_setup_completed_at
        timestamptz sleep_setup_completed_at
        smallint training_setup_step
        smallint food_setup_step
        smallint sleep_setup_step
        time usual_bedtime
        time usual_wake_time
        smallint sleep_quality_baseline
    }
    equipment_inventories {
        uuid user_id PK,FK
        enum place
        enum package "full_gym or null"
        jsonb items "strict schema, weights with own unit"
        boolean weights_known
        text source "user or migrated_v2"
        int revision
    }
    exercise_logs {
        smallint exercise_order
        enum set_type
        enum load_kind
        numeric load_value
        enum load_unit
        smallint reps
        smallint seconds
        smallint rir
        enum state
        boolean pain_flag
        uuid pain_area_client_id
        smallint rest_seconds
        text substituted_for_exercise_id
        enum substitution_reason
    }
    workout_logs {
        enum outcome "adds partial"
        enum session_type
        enum place
        smallint sets_done
        smallint sets_planned
        smallint substitution_count
    }
    walk_logs {
        date date
        text state "done or skipped"
        text input_mode "minutes or steps"
        smallint minutes
        int steps
        smallint level_applied
    }
    complementary_logs {
        date date
        text state "done, partial, skipped"
        jsonb items "exercise_id and state only"
    }
    rest_logs {
        date date
    }
    plan_reviews {
        enum kind
        text function_version
        enum decision_code
        jsonb inputs_summary
        boolean handoff_required
        enum server_decision_code
    }
    food_setups {
        uuid user_id PK,FK
        bytea answers_ciphertext
        text encryption_key_id
        text food_setup_version
    }
    training_plans {
        enum place
        smallint mesocycle_index
        smallint walk_level
        jsonb day_kinds "NULL for pre-v3 plans"
    }
    plan_proposals {
        enum origin
    }
```

Cardinality notes: `equipment_inventories` and `food_setups` are **one current row per user** (primary key `user_id`); the plan keeps its own inventory **snapshot** (revision + hash in `inputs_snapshot`), so history survives edits. `plan_reviews` is unique per `(user_id, plan_id, kind)`. The weekly **walk-day count and routine item status are derived, never stored**.

---

## 7. Table catalog (DDL)

Representative PostgreSQL DDL. SQLAlchemy 2.0 (async) models mirror these; Alembic owns the actual migrations (§10). `NOW()` = `now() AT TIME ZONE 'utc'` semantics via `timestamptz`.

### 7.1 `auth` module

```sql
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    identifier      TEXT NOT NULL,                    -- normalized email or E.164 phone
    identifier_type identifier_type NOT NULL,
    status          user_status NOT NULL DEFAULT 'pending',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at      TIMESTAMPTZ
);
-- One active identity per identifier (case-insensitive email handled at app layer / normalized).
CREATE UNIQUE INDEX uq_users_identifier ON users (identifier) WHERE deleted_at IS NULL;

CREATE TABLE refresh_tokens (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    token_hash   TEXT NOT NULL,                       -- SHA-256 of the opaque refresh token
    device_label TEXT,
    expires_at   TIMESTAMPTZ NOT NULL,
    revoked_at   TIMESTAMPTZ,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX uq_refresh_tokens_hash ON refresh_tokens (token_hash);
CREATE INDEX ix_refresh_tokens_user ON refresh_tokens (user_id) WHERE revoked_at IS NULL;

CREATE TABLE verification_codes (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    code_hash  TEXT NOT NULL,                          -- never store the plaintext OTP
    purpose    verification_purpose NOT NULL,
    attempts   SMALLINT NOT NULL DEFAULT 0,
    expires_at TIMESTAMPTZ NOT NULL,
    consumed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ix_verification_codes_user ON verification_codes (user_id, created_at DESC);

CREATE TABLE consents (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    type       consent_type NOT NULL,
    version    TEXT NOT NULL,                          -- policy version accepted
    granted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    revoked_at TIMESTAMPTZ
);
CREATE INDEX ix_consents_user ON consents (user_id, type);
```

### 7.2 `profile` module

```sql
CREATE TABLE user_profiles (
    user_id               UUID PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    display_name          TEXT,
    birth_year            SMALLINT CHECK (birth_year BETWEEN 1900 AND 2100),
    biological_sex        biological_sex NOT NULL DEFAULT 'unspecified',
    goal                  user_goal NOT NULL DEFAULT 'health',   -- v2 default (0002)
    training_days_per_week SMALLINT NOT NULL DEFAULT 3 CHECK (training_days_per_week BETWEEN 0 AND 7),
    target_sleep_hours    NUMERIC(3,1) NOT NULL DEFAULT 7.0 CHECK (target_sleep_hours BETWEEN 3 AND 14),
    country               TEXT NOT NULL DEFAULT 'CO',   -- ISO-3166 alpha-2
    locale                locale_code NOT NULL DEFAULT 'es',
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

> **Baseline modeling:** TRD §15 sketched `baseline` as `json`. We normalize the _essential_ baseline (goal, training days, target sleep) into typed columns for queryability and CHECK validation, since these feed the ruleset directly. Any future non-essential, sparse profiling data can be added as columns or a small `profile_extras JSONB` without breaking the interpreter contract.

> **v3:** the DDL above is the v1 shape. `birth_year` **stays** as the age field (Option B, §7.9.1, §12.1; there is no `birth_date` column); v2 added the onboarding, weight, height and equipment columns (§7.8), and v3 supersedes `weight_kg`, `height_cm`, `equipment` and `onboarding_variant` (kept as derived mirrors until `0013`).

### 7.3 `logs` module

All four log tables share the same **sync skeleton**. `sleep_logs` shown in full; the others list only their payload columns.

```sql
CREATE TABLE sleep_logs (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id           UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    client_id         UUID NOT NULL,                    -- device-generated dedup key (§8)
    date              DATE NOT NULL,
    hours             NUMERIC(3,1) NOT NULL CHECK (hours BETWEEN 0 AND 24),
    quality           SMALLINT NOT NULL CHECK (quality BETWEEN 1 AND 5),
    updated_at        TIMESTAMPTZ NOT NULL,             -- client-authored (last-write-wins)
    server_updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),-- pull cursor (server clock)
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at        TIMESTAMPTZ                       -- tombstone for pull
);
-- Idempotent upsert key for push (§8):
CREATE UNIQUE INDEX uq_sleep_logs_client ON sleep_logs (user_id, client_id);
-- Business rule: one sleep log per day per user (partial, ignores tombstones):
CREATE UNIQUE INDEX uq_sleep_logs_day ON sleep_logs (user_id, date) WHERE deleted_at IS NULL;
-- History reads (7–14 days):
CREATE INDEX ix_sleep_logs_user_date ON sleep_logs (user_id, date DESC);
-- Incremental pull (changes since cursor):
CREATE INDEX ix_sleep_logs_pull ON sleep_logs (user_id, server_updated_at);

-- workout_logs payload:
--   type workout_type NOT NULL,
--   duration_min SMALLINT NOT NULL CHECK (duration_min BETWEEN 0 AND 1440),
--   rpe SMALLINT NOT NULL CHECK (rpe BETWEEN 1 AND 10)
--   + same sync skeleton & indexes

-- daily_checkins payload:
--   energy SMALLINT NOT NULL CHECK (energy BETWEEN 1 AND 5),
--   mood SMALLINT NOT NULL CHECK (mood BETWEEN 1 AND 5),
--   soreness SMALLINT NOT NULL CHECK (soreness BETWEEN 1 AND 5)
--   + same sync skeleton & indexes

-- nutrition_checkins payload:
--   adherence SMALLINT NOT NULL CHECK (adherence BETWEEN 1 AND 3),
--   hydration SMALLINT CHECK (hydration BETWEEN 0 AND 20)  -- optional glasses of water
--   + same sync skeleton & indexes
```

> **"Didn't train today" / skipped logs:** the client either omits the record or sends an explicit `duration_min = 0`. The recommendation is to **omit** (no row) so the load window naturally reflects the rest day; the ruleset treats missing days as zero load with reduced confidence.

### 7.4 `recovery` module

```sql
CREATE TABLE recovery_scores (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id           UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    date              DATE NOT NULL,
    value             SMALLINT NOT NULL CHECK (value BETWEEN 0 AND 100),
    band              recovery_band NOT NULL,
    factors           JSONB NOT NULL DEFAULT '{}'::jsonb,  -- per-factor contributions for the explanation
    confidence        confidence_level NOT NULL,
    ruleset_version   TEXT NOT NULL REFERENCES ruleset_versions (version),
    computed_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    server_updated_at TIMESTAMPTZ NOT NULL DEFAULT now()  -- so scores flow down on pull
);
-- One authoritative score per day; recompute overwrites via upsert:
CREATE UNIQUE INDEX uq_recovery_scores_day ON recovery_scores (user_id, date);
CREATE INDEX ix_recovery_scores_user_date ON recovery_scores (user_id, date DESC);
CREATE INDEX ix_recovery_scores_pull ON recovery_scores (user_id, server_updated_at);
```

> `factors` JSONB example: `{"sleep": 0.31, "load": -0.12, "checkin": 0.08, "nutrition": 0.05}` — drives the one-sentence explanation (PRD §4.3.3) without a rigid schema, letting the ruleset evolve which factors it reports.

### 7.5 `coach` module

```sql
CREATE TABLE coach_messages (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    role       coach_role NOT NULL,
    content    TEXT NOT NULL,
    tokens     INTEGER,                                 -- cost/telemetry (nullable)
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ix_coach_messages_user ON coach_messages (user_id, created_at DESC);

-- Daily cap counter (rate limit per user/day, TRD §9):
CREATE TABLE coach_usage_daily (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    date          DATE NOT NULL,
    message_count SMALLINT NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX uq_coach_usage_day ON coach_usage_daily (user_id, date);
```

> The cap is enforced with an atomic `INSERT ... ON CONFLICT (user_id, date) DO UPDATE SET message_count = coach_usage_daily.message_count + 1 RETURNING message_count`, compared against `ruleset_versions.message_cap_per_day` (config). This avoids counting `coach_messages` rows on every request.

### 7.6 `notifications` module

```sql
CREATE TABLE notification_preferences (
    user_id                  UUID PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    checkin_reminder_enabled BOOLEAN NOT NULL DEFAULT true,
    checkin_reminder_time    TIME NOT NULL DEFAULT '20:00',
    band_alerts_enabled      BOOLEAN NOT NULL DEFAULT true,
    timezone                 TEXT NOT NULL DEFAULT 'America/Bogota',  -- IANA tz
    updated_at               TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE push_tokens (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    expo_token TEXT NOT NULL,
    platform   push_platform NOT NULL DEFAULT 'android',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    revoked_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX uq_push_tokens_token ON push_tokens (expo_token);
CREATE INDEX ix_push_tokens_user ON push_tokens (user_id) WHERE revoked_at IS NULL;
```

### 7.7 `config` module

```sql
CREATE TABLE ruleset_versions (
    version             TEXT PRIMARY KEY,                 -- semver, e.g. '1.0.0'
    status              ruleset_status NOT NULL DEFAULT 'draft',
    weights             JSONB NOT NULL,                   -- per-factor weights
    thresholds          JSONB NOT NULL,                   -- band cutoffs + confidence rules
    band_texts          JSONB NOT NULL,                   -- localized: { "es": {...}, "en": {...} }
    message_cap_per_day SMALLINT NOT NULL DEFAULT 5,
    checksum            TEXT NOT NULL,                    -- sha256 of the canonical payload
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    activated_at        TIMESTAMPTZ
);
-- Exactly one active ruleset at a time:
CREATE UNIQUE INDEX uq_ruleset_active ON ruleset_versions (status) WHERE status = 'active';
```

### 7.8 v2 Slice A additions (migration `0002_slice_a_onboarding`)

Full DDL, constraints and downgrade: **`TRD.md` v2 §6.2** (authoritative). Summary:

| Table / column | Owner module | Purpose |
| -------------- | ------------ | ------- |
| `users.analytics_id UUID NOT NULL UNIQUE` | auth | Opaque PostHog distinct id; unlinkable after account deletion |
| `user_profiles` + `onboarding_step`, `onboarding_completed_at`, `onboarding_variant`, `age_confirmed_at`, `blocked_at`, `weight_kg`, `height_cm`, `training_experience`, `session_minutes`, `equipment`, `training_weekdays SMALLINT[]` (ISO 1–7), `weight_tracking_enabled` | onboarding / profile | Server-side onboarding state and v2 profile. `biological_sex`, `training_days_per_week`, `target_sleep_hours` are reused (API names `sex`, `days_per_week`, `sleep_baseline_hours`) |
| `consents.policy_locale` + partial unique `(user_id, type, version) WHERE revoked_at IS NULL` | onboarding | Consent recorded only by `POST /onboarding/consent` (no longer in `/auth/verify`) |
| `health_screenings` | screening | One current row per user (`superseded_at IS NULL`); `status` plaintext for gating; answers in `answers_ciphertext BYTEA` (AES-256-GCM, app-level, key from settings, TRD §8); clearance as `clearance_kind` + `clearance_confirmed_at` |
| `recurring_activities` | profile | `kind`, `weekdays SMALLINT[]`, `minutes`, `effort` + sync skeleton; one non-deleted row per kind |

Derived on read (never stored): `account_state`, `effective_screening_status`, `other_activities`, `training_status`, `mesocycle_weeks` (TRD §6.4).

> The full ruleset payload is the same JSON shape shipped to the client via `GET /config/ruleset` and embedded in `rulesets/recovery_ruleset.json` for parity fixtures (TRD §6). `checksum` lets the client cache and skip re-downloads; `uq_ruleset_active` guarantees a single source of active weights.

### 7.9 v3 additions and changes (migrations `0007`–`0013`) **[v3]**

Authoritative detail: `TRD.md` v3 §6.9–§6.14. This section is the column catalog; nothing here is executed. All new columns are nullable or defaulted (expand phase). Sync skeleton for new log tables: `id`, `user_id` (cascade), `client_id`, `updated_at` (client LWW), `server_updated_at`, `created_at`, `deleted_at`; unique `(user_id, client_id)`; pull index `(user_id, server_updated_at)`.

#### 7.9.1 `user_profiles` (changed; migration `0007`)

| Column | Type | Default / null | Notes |
| ------ | ---- | -------------- | ----- |
| ~~`birth_date`~~ | **not created** | — | **Option B (PO, 2026-11-11), §12.1.** The date is API **input only**: used once on the server UTC date for the 18+ gate (before any write), then discarded |
| `birth_year` | `SMALLINT` | NULL | **The age field** (not a mirror, not dropped in `0013`); year of the typed date, 1900 … current UTC year. Approximate age bounds `[Y − birth_year − 1, Y − birth_year]` (`age_bounds.v1`) |
| `age_confirmed_at` | `TIMESTAMPTZ` | NULL | Set to the server clock when 18+ is confirmed; the v2 `ck_user_profiles_completed_needs_age` keeps requiring it for a completed onboarding |
| `region_source` | `TEXT` check (`device`, `legacy_default`) | NULL | **New (V3-018).** `legacy_default` on backfilled v2 rows; `device` when written from a valid device region |
| `unit_system` | `unit_system` | NOT NULL `metric` | Client default from the device region; user choice wins; never rewrites stored values |
| `weight_value`, `weight_unit` | `NUMERIC(6,1)`, `weight_unit` | NULL; both or neither | kg 30.0–250.0 · **lb 66.2–551.1** (kg limits converted **inward** so the mirror cannot fail the v2 CHECK; V3-016) |
| `height_value`, `height_unit` | `NUMERIC(5,1)`, `height_unit` | NULL; both or neither | cm 120–230 · **in 48–90** (total inches, converted inward; V3-016) |
| `weight_kg`, `height_cm` | exist | NULL | **Superseded**; derived mirrors (clamped into the v2 range on write), never read by v3 code, dropped in `0013` |
| `training_place` | `training_place` | NULL | Set in Training setup |
| `training_setup_completed_at`, `food_setup_completed_at`, `sleep_setup_completed_at` | `TIMESTAMPTZ` | NULL | Server clock, idempotent (first instant kept). Food completes at F4 (T18 to confirm) |
| `training_setup_step`, `food_setup_step`, `sleep_setup_step` | `SMALLINT` | NOT NULL 0, check 0–12 | Next screen id per block; never lowered by edits |
| `onboarding_step`, `onboarding_completed_at` | exist | — | v3: step 0 consent, 1 data screen, 2 complete; `onboarding_completed_at` is set when the **data screen** is saved |
| `onboarding_variant` | exists | — | **Obsolete**, frozen at `full`; dropped in `0013` |
| `usual_bedtime`, `usual_wake_time` | `TIME` | NULL | Sleep setup; `target_sleep_hours` is derived from them (0.5 rounding, check 3.0–14.0 unchanged) |
| `sleep_quality_baseline` | `SMALLINT` | NULL, check 1–5 | — |
| `country` | `TEXT` | exists; **`DEFAULT 'CO'` dropped in `0007`, nullable** (V3-018) | **Semantics:** device region (ISO alpha-2 from the fixed list), no GPS. Null or `region_source = 'legacy_default'` = unknown region, never "Colombia" |
| `biological_sex`, `goal`, `training_experience`, `session_minutes`, `training_weekdays` | exist | — | `goal` and the health check are **shared** between Training and Food (written by whichever opens first) |
| `weight_tracking_locked_at`, `guardrail_reason_ciphertext`, `guardrail_reason_encryption_key_id` | exist | — | Reused for the Food result; the encrypted reason is a **trigger code**, never free text |

#### 7.9.2 `equipment_inventories` (new; `0008`; module `inventory`)

| Column | Type | Notes |
| ------ | ---- | ----- |
| `user_id` | `UUID` PK, FK → `users` cascade | One current inventory |
| `client_id` | `UUID` | Last write idempotency |
| `place` | `training_place` | Mirrors the profile |
| `package` | `equipment_package` NULL | `full_gym` implies the full set |
| `items` | `JSONB` NOT NULL | `equipment_inventory.schema.json` (`additionalProperties: false`, bounded arrays, each weight `{v, u}` with its own unit, 0.5–500) |
| `weights_known` | `BOOLEAN` default true | False only for `source = migrated_v2` |
| `source` | `TEXT` check (`user`, `migrated_v2`) | — |
| `revision` | `INTEGER` | Plan snapshot stores revision + hash |
| `updated_at`, `server_updated_at`, `created_at` | `TIMESTAMPTZ` | LWW on `updated_at` |

Personal data, not special-category. Excluded from analytics and from coach grounding except `place` and capability booleans.

#### 7.9.3 `health_screenings` (changed; `0008`)

`answered_in TEXT NOT NULL DEFAULT 'onboarding_v2'` with check (`training`, `food`, `onboarding_v2`) — audit only, no rule reads it. One current row per user; **Training and Food share it and never ask Q1–Q7 twice**. Everything else unchanged (encrypted answers, plaintext `status`, clearance pair, 365-day purge of superseded rows).

#### 7.9.4 `exercise_logs` (changed; `0010`) — one row per set

| Column | Type | Notes |
| ------ | ---- | ----- |
| `exercise_order` | `SMALLINT` | Final order of the exercise in the session |
| `set_type` | `set_type` | `approach`, `probe` (not effective), `working` (counts for outcome, progression, closing) |
| `load_kind` | `load_kind` | `weight`, `bodyweight`, `band` |
| `load_value`, `load_unit` | `NUMERIC(6,1)`, `weight_unit` | NULL unless `load_kind = weight`; unit as typed |
| `load_kg` | exists | **Superseded**; frozen, dual-written when the unit is kg, dropped in `0013` |
| `band_level` | `band_level` | NULL unless `load_kind = band` |
| `reps`, `seconds` | `SMALLINT` | When `state = 'done'` exactly one is non-null |
| `rir` | `SMALLINT` | 0–6 |
| `state` | `set_state` | `done`, `skipped`, `couldnt` |
| `pain_flag` | `BOOLEAN` default false | Boolean only |
| `pain_area_client_id` | `UUID` NULL | Reference to `pain_areas` (encrypted area); requires `pain_flag = true` (DB `CHECK`); composite FK `(user_id, pain_area_client_id) → pain_areas (user_id, client_id)`; **the area is never copied**. The whole row is special-category (plaintext exercise + flag can imply a region): no logs, analytics, LLM or per-user operator aggregates (V3-006) |
| `rest_seconds` | `SMALLINT` NULL | Real rest, 0–1800 |
| `substituted_for_exercise_id`, `substitution_reason` | `TEXT`, `substitution_reason` | Reason is a code; required with the original id |

Existing columns kept: `workout_log_client_id`, `exercise_id`, `set_index`, `reps`, `rir`. New index `(user_id, exercise_id, server_updated_at)`. Set rows without a parent `workout_logs` row are rejected (`workout_log_missing`, never parked). Sync write guards (V3-011): LWW clock clamp (`min(client, server + 5 min)`, > 24 h ahead rejected), per-user quotas, date window `[today − 400 d, today + 1 d]`, parent tombstone cascades to sets, same-tenant composite FKs for every `*_client_id` reference (TRD §7.18).

#### 7.9.5 `workout_logs` (changed; `0010a`, `0010`)

`outcome` gains **`partial`** (`done`/`adjusted` need ≥ 60 % of effective sets, the server recomputes and flags mismatches). New columns: `session_type` (`session_type`, NULL), `place` (`training_place`, NULL, place of this session), `sets_done`, `sets_planned` (`SMALLINT`, NULL), `substitution_count` (`SMALLINT` default 0). Load stays `RPE × duration` and `partial` counts as load like `done` / `adjusted` (the **recovery ruleset is unchanged**).

#### 7.9.6 `body_weight_logs` (changed; `0007`)

`weight_value NUMERIC(6,1)` + `weight_unit` replace `weight_kg` (dual-write until `0013`); ranges as `user_profiles`; unique-day index unchanged.

#### 7.9.7 `walk_logs`, `complementary_logs`, `rest_logs` (new; `0009`; module `logs`)

| Table | Columns (besides the sync skeleton) | Rules |
| ----- | ----------------------------------- | ----- |
| `walk_logs` | `date`, `state` (`done`/`skipped`), `input_mode` (`minutes`/`steps`, NULL if skipped), `minutes` (1–600), `steps` (1–60000), `level_applied` (1–3, **always the plan's `walk_level`** for `done` rows, never NULL as a function of Food flags; V3-005), `plan_session_client_id` NULL | `state = 'done'` ⇒ exactly the column matching `input_mode`. **The other value is never stored**; the 1 min ≈ 100 steps estimate is form-only and never feeds "steps of the day". **No kcal, "burned" or "earned" column exists** |
| `complementary_logs` | `date`, `state` (`done`/`partial`/`skipped`), `items` JSONB (≤ 8 of `{exercise_id, state}`), `plan_session_client_id` NULL | Not a strength session for adherence or closing |
| `rest_logs` | `date` | One non-deleted row per `(user_id, date)` |

Derived, **not stored**: routine item status, "Day closed", the weekly walk-day count (ISO week, from `walk_logs`), rest by band.

#### 7.9.8 `training_plans`, `plan_sessions` (changed; `0009`, `0011`)

`training_plans`: `place` (`training_place`), `mesocycle_index` (`SMALLINT`, 1 for the first mesocycle), `walk_level` (`SMALLINT` 1–3 default 2; outside `output_hash`; mutable in place, validated against the walk ruleset), `day_kinds` (`JSONB`, `{"1".."7": strength | complementary | walk | rest}`; exactly one `rest`; number of `strength` = days asked 2–4; NULL for pre-v3 and ActiveLimited plans; inside `output_hash`). `inputs_snapshot` gains `unit_system`, `place`, `inventory` + `inventory_revision` + `inventory_hash`, `days_per_week` (max 4), `pain_area_codes` (codes only), `walk_level`, `test_mode`. `template_version = plan_templates.v2`, `generator_version = 2.0.0`. `plan_sessions.kind` gains `complementary`.

#### 7.9.9 `plan_reviews` (new; `0011`; module `proposals`)

| Column | Type | Notes |
| ------ | ---- | ----- |
| `id`, `user_id`, `client_id` | — | Idempotent by `client_id` |
| `plan_id` | `UUID` FK → `training_plans` cascade | — |
| `kind` | `review_kind` | `week2` (four outcomes) or `closing` |
| `function_version` | `TEXT` | `closing.v1` function version |
| `decision_code` | `review_decision` | One per row of the app-flow decision table (+ week-2 subset) |
| `inputs_summary` | `JSONB` | Counts and rates the card shows, quantities as `{v, u}`, pain content only `{pain_events_total, pain_substitutions}` (**no area codes**), strict schema with `additionalProperties: false`, bounded size, no free text (V3-006) |
| `proposal_id` | `UUID` NULL FK → `plan_proposals` | Card produced, if any |
| `handoff_required`, `handoff_reasons` | `BOOLEAN`, `TEXT[]` | Runtime meaning open (TRD T20) |
| `server_decision_code`, `server_verified_at`, `created_at` | — | Server recompute; **server wins** on mismatch |

Unique `(user_id, plan_id, kind)` **and** unique `(user_id, client_id)` (V3-012); composite FK `(user_id, plan_id) → training_plans (user_id, id)` (V3-002). `(user_id, id)` is unique on `training_plans` and `plan_reviews` to support the composite FKs. Eligibility (`review_not_due`) is computed from the server clock and plan dates, not stored.

#### 7.9.10 `plan_proposals` (changed; `0011`)

`origin proposal_origin NOT NULL DEFAULT 'coach'`. Pending limit: partial unique `(user_id) WHERE status = 'pending' AND origin = 'coach'` (FR-E07 unchanged, created **before** the old index is dropped) plus `(user_id, origin) WHERE status = 'pending' AND origin <> 'coach'`. `diff` validated against `diff.schema.v1` **1.1.0** (adds `change_days`, `change_equipment`, `new_mesocycle`; `set_walk_level` rejected until implemented). **System-origin diffs are built by the server** from a verified review (client sends `{client_id, origin, plan_id, review_id}` only; V3-002): add `review_id UUID NULL` with composite FK `(user_id, review_id) → plan_reviews (user_id, id)` (required for `system_closing` / `system_review`), unique `(user_id, client_id)`, and unique `(user_id, version)` on `training_plans` so two devices cannot create two versions. Closing and review cards are their own metric series.

#### 7.9.11 `food_setups` (new; `0012`; module `nutrition`)

| Column | Type | Notes |
| ------ | ---- | ----- |
| `user_id` | `UUID` PK, FK cascade | Current record only |
| `client_id` | `UUID` | Idempotency |
| `revision` | `INTEGER` NOT NULL | Incremented on every overwrite; part of the AAD so an older ciphertext cannot be restored (V3-019) |
| `answers_ciphertext`, `encryption_key_id` | `BYTEA`, `TEXT` | AES-256-GCM, AAD `food_setups:<user_id>:<revision>`. F1 (foods not eaten as codes + an `other` boolean; **no free text**, V3-009)–F3, F4 **trigger codes only** (rows answered Yes or "Prefer not to say"; "No" is not stored), derived `branches[]`, `branch_table_version`, **`lock_sources[]`** (`food_ed`, `food_lowea`, `screening_obstetric`, …; V3-014) |
| `food_setup_version` | `TEXT` | — |
| `answered_at`, `updated_at`, `server_updated_at`, `created_at` | `TIMESTAMPTZ` | — |

Plaintext on the server: only `user_profiles.food_setup_completed_at` and `weight_tracking_locked_at`. The flags Training reads (`ed_signals`, `low_ea_signals`, `obstetric_or_lactation`, `clinical_exclusion`) are derived from the envelope (**ruling D3: no plaintext flag columns, now or later**). `weight_tracking_locked_at` is set while `lock_sources` is non-empty and cleared only when it is empty. Redo overwrites; no history (ruling D2).

### 7.10 v4 additions (migrations `0015`, `0016`) **[v4]**

Authority: `TRD.md` §18.7. Not executed. Module `logs` owns the new table. `0015` touches no table.

#### 7.10.1 `training_experience` (changed; `0015`)

`ALTER TYPE training_experience ADD VALUE 'beginner'` alone in `0015_v4_beginner` (`down_revision = 0014_sleep_schedule_times`). The revision does not insert a row and does not read the new value. Downgrade leaves the value in place; the docstring says so. Profile and setup accept the value only after the Python enum grows in the same slice (Step 177). There is no `beginner_mode` column: the Profile toggle is this enum value.

#### 7.10.2 `body_measurements` (new; `0016`; module `logs`)

`0016_v4_body_measurements`, `down_revision = 0015_v4_beginner`. One row per logical day per kind. This cycle the only kind is waist (cintura).

```sql
CREATE TYPE body_measurement_unit AS ENUM ('cm', 'in');

CREATE TABLE body_measurements (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id           UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    client_id         UUID NOT NULL,
    kind              TEXT NOT NULL CHECK (kind IN ('waist')),
    value             NUMERIC(5,1) NOT NULL,
    unit              body_measurement_unit NOT NULL,
    measured_on       DATE NOT NULL,                 -- logical date (client day boundary 04:00)
    updated_at        TIMESTAMPTZ NOT NULL,          -- client-authored (last-write-wins)
    server_updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at        TIMESTAMPTZ,
    CONSTRAINT ck_body_measurements_range CHECK (
        (unit = 'cm' AND value BETWEEN 40.0 AND 200.0) OR
        (unit = 'in' AND value BETWEEN 15.8 AND 78.7)
    )
);
CREATE UNIQUE INDEX uq_body_measurements_client ON body_measurements (user_id, client_id);
CREATE UNIQUE INDEX uq_body_measurements_day ON body_measurements (user_id, kind, measured_on) WHERE deleted_at IS NULL;
CREATE INDEX ix_body_measurements_pull ON body_measurements (user_id, server_updated_at);
```

| Rule | Specification |
| ---- | ------------- |
| Stored form | Value + unit **as typed**. No conversion before the write. The inch bounds are the cm bounds converted inward (factor 2.54) |
| Bounds | Sanity check, not a clinical target and not a goal band. Nutrition Coach may change the numbers before Agent 13 writes the file (TRD §18.15) |
| Sync key | `(user_id, client_id)`, same as `body_weight_logs` |
| One per day | Partial unique `(user_id, kind, measured_on) WHERE deleted_at IS NULL` |
| Lock (V4-D6) | No lock column on this table. Writes are refused while `user_profiles.weight_tracking_locked_at` is set. Sources, unchanged: `food_ed`, `food_lowea`, `screening_obstetric`. A self-declared ActiveLimited exit does not clear the lock |
| Write guards | TRD §7.18 clock clamp, date window and batch caps. Quota ≤ 3 rows per user per logical day. Rejection code `weight_tracking_locked`, **including tombstones**. The rest of the push batch is applied. Do not copy the silent return in `upsert_body_weight` |
| Pull | While the lock is set, `body_measurements` is omitted from pull. Export still returns the owner's rows |
| Grounding | Trend direction only (`up` / `down` / `flat`) when two weekly averages exist and the lock is off. Otherwise the key is absent. No value in the prompt |
| Export / delete / retention | Export `format_version` **3** adds the table (owner only). `DELETE /account` cascades. Rows live until the account is deleted |
| Downgrade | Drops the table and the enum. Waist rows are lost; the docstring says so |

---

## 8. Offline-first sync design (persistence view)

Implements TRD §8. Only the `logs` module tables are client-writable and thus syncable; `recovery_scores` are **pull-only** (server-authored).

### 8.1 Push (`POST /sync/push`)

- Body groups records per table, each carrying `client_id`, `date`, payload, `updated_at`, and optional `deleted_at`.
- Each record is **upserted** on the `(user_id, client_id)` unique key:

```sql
INSERT INTO sleep_logs (id, user_id, client_id, date, hours, quality, updated_at, deleted_at)
VALUES (:id, :user_id, :client_id, :date, :hours, :quality, :updated_at, :deleted_at)
ON CONFLICT (user_id, client_id) DO UPDATE
SET date       = EXCLUDED.date,
    hours      = EXCLUDED.hours,
    quality    = EXCLUDED.quality,
    updated_at = EXCLUDED.updated_at,
    deleted_at = EXCLUDED.deleted_at,
    server_updated_at = now()
WHERE EXCLUDED.updated_at >= sleep_logs.updated_at;   -- last-write-wins
```

- **Idempotency:** retrying the same push is a no-op (same `client_id`, `updated_at` not newer). No duplicates (PRD acceptance criterion).
- **Conflict:** last-write-wins by client `updated_at`; the `WHERE` guard drops stale writes.
- **After push:** the backend recomputes affected `recovery_scores` (Python interpreter, active ruleset) for each touched `date` and its dependent load window, then returns the fresh scores in the response and/or the next pull.

### 8.2 Pull (`GET /sync/pull?since=<server_updated_at>`)

- Returns, per table, all rows where `user_id = current_user AND server_updated_at > :since` — **including tombstones** (`deleted_at IS NOT NULL`) so other devices delete locally.
- Returns a new server cursor (`max(server_updated_at)` or `now()`), which the client stores as its next `since`.
- `recovery_scores` are included in the pull so the device replaces its optimistic offline value with the authoritative one.

> **Why a separate `server_updated_at`:** client clocks drift. `updated_at` (client) is trusted only for LWW _ordering of user edits_; the **pull cursor must be a server-monotonic clock** so no change is skipped due to a device with a wrong clock. This is the standard WatermelonDB pull-safe pattern.

### 8.3 Sync sequence

```mermaid
sequenceDiagram
    participant C as Client (RN + WatermelonDB)
    participant API as FastAPI (logs + recovery)
    participant DB as PostgreSQL
    C->>API: POST /sync/push (records: client_id, updated_at, deleted_at)
    API->>DB: UPSERT ON (user_id, client_id) with LWW guard
    API->>API: recompute RecoveryScore(date) via Python ruleset
    API->>DB: UPSERT recovery_scores ON (user_id, date)
    API-->>C: accepted (+ recomputed scores)
    C->>API: GET /sync/pull?since=cursor
    API->>DB: SELECT changes WHERE server_updated_at > cursor (incl. tombstones)
    API-->>C: changes + new cursor
    C->>C: apply changes, replace optimistic index
```

---

## 9. Repository ports (domain contracts)

Every table is reached only through a `Protocol` port declared in `domain/ports/`. Adapters (SQLAlchemy) live in `infrastructure/persistence/`. Representative signatures (Python 3.12, async):

```python
# modules/logs/domain/ports/sleep_log_repository.py
from typing import Protocol
from datetime import date, datetime
from uuid import UUID
from ..entities import SleepLog

class SleepLogRepository(Protocol):
    async def upsert_by_client_id(self, log: SleepLog) -> SleepLog: ...
    async def list_changes(self, user_id: UUID, since: datetime) -> list[SleepLog]: ...
    async def list_range(self, user_id: UUID, start: date, end: date) -> list[SleepLog]: ...
    async def get_for_load_window(self, user_id: UUID, end: date, days: int) -> list[SleepLog]: ...

# modules/recovery/domain/ports/recovery_repository.py
class RecoveryRepository(Protocol):
    async def upsert_score(self, score: RecoveryScore) -> RecoveryScore: ...
    async def get_history(self, user_id: UUID, start: date, end: date) -> list[RecoveryScore]: ...

# modules/recovery/domain/ports/ruleset_provider.py
class RulesetProvider(Protocol):
    async def get_active(self) -> Ruleset: ...          # weights/thresholds/texts/version
    async def get_by_version(self, version: str) -> Ruleset: ...

# modules/coach/domain/ports/llm_provider.py  (adapter deferred, TRD §9)
class LlmProvider(Protocol):
    async def complete(self, system: str, messages: list[CoachTurn], locale: str) -> LlmResult: ...

# modules/auth/domain/ports/token_service.py
class TokenService(Protocol):
    def issue_access(self, user_id: UUID) -> str: ...
    def issue_refresh(self) -> tuple[str, str]: ...     # (plaintext, hash)
    def verify_access(self, token: str) -> UUID: ...
```

These ports let the domain and application layers be unit-tested with in-memory fakes; integration tests exercise the SQLAlchemy adapters against a real Postgres (Testcontainers/Neon branch).

---

## 10. Migrations (Alembic)

- **Single migration history** for the whole monolith under `alembic/versions/`; each module contributes tables but shares one linear revision chain.
- `alembic/env.py` imports every module's `infrastructure/persistence/models.py` so `--autogenerate` sees all metadata via one shared `DeclarativeBase`.
- **Naming convention** wired into `MetaData` so constraint names are deterministic and diffs are stable:

```python
NAMING_CONVENTION = {
    "ix": "ix_%(table_name)s_%(column_0_N_name)s",
    "uq": "uq_%(table_name)s_%(column_0_N_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}
```

- **Migration 0001** creates enums + all MVP tables. Enums are created before the tables that reference them and dropped in reverse on downgrade.
- **No manual schema changes** in any environment (TRD §7.3). Neon branching provides ephemeral DBs per PR/preview.
- **Partitioning migrations** (§11) are additive and deferred until volume justifies them — the table shapes above are already partition-ready (all carry `date` / `server_updated_at`).

### 10.1 v3 migration and backfill plan (planned, **not executed**) **[v3]**

**[v4]** The heading is the November 2026 status. Those revisions are now files in `back/alembic/versions/` (`0007` through `0014_sleep_schedule_times`). The table below stays as the record of what they added. v4 continues at §10.2.

Principles: **expand → backfill → contract**, additive, transactional; nothing existing is dropped until `0013`, so every slice flag can be reverted without data loss. Each revision is written by Agent 13 from `TRD.md` §6.8 and reviewed by Agent 17 before merge. Names are proposals continuing the built chain (`0006_slice_e_proposals`).

| Revision | Slice | Adds |
| -------- | ----- | ---- |
| `0007_v3_profile_units_setup` | 1 | `user_profiles` v3 columns (§7.9.1; **no `birth_date`**), `unit_system`, `weight_unit`, `height_unit`, `training_place` enums; `country` made nullable with no default + `region_source`; `body_weight_logs` value + unit; mirrors for weight / height / equipment only; the profile backfills below |
| `0008_v3_training_setup_inventory` | 2 | `equipment_package`, `equipment_inventories`, `health_screenings.answered_in`; inventory backfill |
| `0009_v3_walk_complementary_rest` | 3 | `walk_logs`, `complementary_logs`, `rest_logs`; `session_kind` + `complementary`; `training_plans.walk_level`, `day_kinds` |
| `0010a_v3_session_outcome_partial` | 4 | `ALTER TYPE session_outcome ADD VALUE 'partial'` **alone** |
| `0010_v3_set_logs_session` | 4 | Per-set `exercise_logs` columns and enums; `workout_logs` session columns |
| `0011_v3_plan_reviews_origin` | 5 | `plan_reviews`, `review_kind`, `review_decision`, `proposal_origin`, `plan_proposals.origin`, rebuilt pending indexes (new index created before the old one is dropped), `training_plans.place`, `mesocycle_index` |
| `0012_v3_food_setup` | 6 | `food_setups` |
| `0013_v3_contract` | 7 (after one stable release) | Drops `weight_kg`, `height_cm`, `equipment`, `equipment_access`, `onboarding_variant`, `exercise_logs.load_kg`, `body_weight_logs.weight_kg`; relaxes the v2 `onboarding_step` and variant checks. **Gate:** Agent 17 sign-off, no client older than the v3 build, contract checklist green. **No downgrade** (restore from backup) |

**Backfill rules** (decisions recorded in `TRD.md` §6.8 and §15):

| Source (v2) | Target (v3) | Rule |
| ----------- | ----------- | ---- |
| `birth_year`, `age_confirmed_at` | (unchanged) | **Nothing to migrate (Option B).** No `birth_date` column, no mirror, no backfill and no "Complete your data" screen. v2 users keep both fields |
| `country` (v2 default `'CO'`) | `country`, `region_source` | Existing values are kept and flagged `region_source = 'legacy_default'` (treated as an **unknown** region until a valid device region is written); the column default is dropped and the column becomes nullable (V3-018) |
| `weight_kg`, `height_cm` | `weight_value` + `weight_unit = 'kg'`, `height_value` + `height_unit = 'cm'` | Direct copy, nothing converted |
| (none) | `unit_system` | `metric` for every existing user |
| `equipment = full_gym` | `training_place = 'gym'`, inventory `package = 'full_gym'` | Direct |
| `equipment = home_dumbbells` | `training_place = 'home'`, inventory with a dumbbell entry, `weights_known = false`, `source = 'migrated_v2'` | **Weights are never invented**; the app asks for them before the next regeneration or mesocycle |
| `equipment = bodyweight` | `training_place = 'home'`, inventory with bodyweight only, `source = 'migrated_v2'` | Chair, step, bar and table were never asked; asked once before the next regeneration |
| `onboarding_completed_at` | `training_setup_completed_at` | Same instant **only** for users with an active plan **and** (`full_gym` or a complete inventory); others meet the Training setup (the existing health check and goal are not re-asked) |
| `onboarding_completed_at` + variant `full` | `sleep_setup_completed_at` | Same instant; variant `short` stays NULL |
| (none) | `food_setup_completed_at` | **NULL for everyone** (F3 / F4 were never asked): anchors, weight target and weight tracking stay hidden until F4 — a deliberate regression for beta testers (TRD T17) |
| existing `health_screenings` | `answered_in` | `'onboarding_v2'` |
| `exercise_logs.load_kg` | `load_value` + `load_unit = 'kg'`, `load_kind = 'weight'` | Direct |
| `body_weight_logs.weight_kg` | `weight_value` + `weight_unit = 'kg'` | Direct |
| `training_plans.inputs_snapshot.equipment` | `training_plans.place` | `gym` or `home` |
| in-progress v2 onboarding | — | Finishes on the v2 path if the flag was off at consent; else `step ≤ 1 → 1`, `step ≥ 2 →` completed only if all v2 required fields exist, otherwise restart at the data screen |
| `goal`, `training_experience`, `recurring_activities`, `target_sleep_hours`, `pain_areas`, existing `workout_logs.outcome` | unchanged | `partial` is new; no historical row changes |

**Dual-write (expand phase).** The server writes the **derived** legacy mirrors from v3 inputs (`weight_kg` / `height_cm` converted with the exact factor 0.45359237 / 2.54 and **clamped into the v2 CHECK range**; the v3 lb / in bounds convert inward so the clamp is a safety net, V3-016; `equipment` from the inventory: gym → `full_gym`; home with at least one dumbbell → `home_dumbbells`; otherwise `bodyweight`). v3 code never reads a mirror (lint test). Cost: one extra write path; alternative: freeze rollback after the first v3 account.

**Downgrades.** `0007`–`0012` drop only what they added; data entered **only** in v3 shapes (inventory weights, per-set loads in lb, walk logs, reviews, Food answers) is lost on downgrade and the docstrings must say so. The two `ADD VALUE` revisions are not reversible in Postgres without recreating the enum: their downgrade leaves the unused value in place.

**Verification (QA, in `tests/migrations/test_0007_0013.py`):** seeded v2 users per `equipment` value and variant; every backfill row above; no `birth_date` column exists and `birth_year` is untouched; edge values (66.2 / 551.1 lb, 48 / 90 in) pass the mirror; mirrors equal after dual-write; `0013` refused while mirrors differ; cascade delete covers every new table.

### 10.2 v4 migrations (planned, **not executed**) **[v4]**

Head at specification time: `0014_sleep_schedule_times`. One linear chain. Slice 11 may be implemented beside Slice 10; it merges only as `0016` on top of `0015`.

| Revision | `down_revision` | Slice | Adds |
| -------- | --------------- | ----- | ---- |
| `0015_v4_beginner` | `0014_sleep_schedule_times` | 10 (Step 177) | `ALTER TYPE training_experience ADD VALUE 'beginner'` **alone**. No table, no backfill |
| `0016_v4_body_measurements` | `0015_v4_beginner` | 11 (Step 180) | Enum `body_measurement_unit`; table `body_measurements` (§7.10.2) |

**Downgrades.** `0015` cannot remove an enum value; the value stays and the docstring says so. `0016` drops the table and the enum and **loses waist rows**; the docstring says so. Product rollback is the v4 flags (TRD §18.14), not these downgrades.

**Verification (QA, in `tests/migrations/test_0015_0016.py`):** upgrade from `0014`; `beginner` is an accepted enum label and is not inserted by `0015`; a second `body_measurements` row for the same user, kind and `measured_on` fails while the first is live; a tombstoned day can be written again; 39.9 cm, 200.1 cm, 15.7 in and 78.8 in fail the check; 40.0 cm, 200.0 cm, 15.8 in and 78.7 in pass; cascade delete from `users` removes the rows; downgrade of `0016` drops the table.

---

## 11. Indexing, partitioning & scaling path

| Concern                | MVP decision                                                    | Scale step (TRD §7.2)                                                             |
| ---------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| History reads (7–14 d) | `ix_*_user_date (user_id, date DESC)` on all log & score tables | Read replicas for history/analytics                                               |
| Incremental pull       | `ix_*_pull (user_id, server_updated_at)`                        | Unchanged; replica-friendly                                                       |
| Idempotent push        | `uq_*_client (user_id, client_id)`                              | Unchanged                                                                         |
| Daily uniqueness       | partial `uq_*_day (user_id, date) WHERE deleted_at IS NULL`     | Unchanged                                                                         |
| Time-series volume     | plain tables (beta volume is small: ~4–6 rows/user/day)         | **Range-partition by month** on `date`; then **TimescaleDB hypertables**          |
| Write scale / region   | single primary                                                  | Migrate to **CockroachDB/Yugabyte** (Postgres-compatible) behind repository ports |
| Coach isolation        | in-monolith module                                              | Extract `coach` to a worker/queue first (highest latency/cost)                    |

Because all persistence sits behind repository ports, none of these steps touch domain or application code — only the adapter and migrations.

---

## 12. Security & privacy at the data layer

Implements TRD §11 for persistence:

- **Secrets:** hash-only storage — `refresh_tokens.token_hash` (SHA-256), `verification_codes.code_hash`. Plaintext OTP/refresh tokens are never persisted.
- **No passwords in MVP** (passwordless preferred); if added later, Argon2/bcrypt in a `password_hash` column on `users`.
- **Encryption at rest** via the managed provider (Neon/Supabase); TLS in transit everywhere. **v2:** special-category health data (`health_screenings` answers, later `pain_areas`) is additionally encrypted at application level with AES-256-GCM (TRD §8).
- **Data minimization:** no free-text health notes, no body photos, no location. `country` at ISO level only (device region, no GPS, no default). `birth_year` only, never the full date of birth: **v3 keeps this (Option B, PO decision 2026-11-11, §12.1)**; the UI asks the full date but the server uses it once and discards it.
- **Consent:** `consents` is append-only and auditable (type + policy version + timestamps).
- **Account & data deletion (`DELETE /account`):** a single transaction hard-deletes the `users` row; `ON DELETE CASCADE` removes every child row across all modules. (Alternatively, a two-phase soft delete → purge job; MVP uses cascade delete for simplicity and the "right to be forgotten".)
- **No PII in logs:** structlog carries `request_id` and `user_id` (UUID) only — never identifiers or health values.
- **Rate limiting:** `coach_usage_daily` enforces the LLM cap; auth endpoints are rate-limited at the API layer to protect verification.

### 12.1 Date of birth minimization — **Decided: B** (PO, 2026-11-11) **[v3]**

**Decision.** Agent 17 finding BSEC-V3-001 ruled Option B and the PO accepted it. The UI **always asks the full date of birth**; the server uses it **once** (server UTC date, evaluated **before any write**) to confirm 18+, then persists only **`birth_year` + `age_confirmed_at`** and discards the date. There is **no `birth_date` column, no `birth_year` mirror, no backfill and no "Complete your data" screen**. Under 18, only `blocked_at` is persisted. Editing the date in Profile means typing the full date again and re-running the gate. Approximate-age rules are conservative: show P1 when the minimum possible age is ≤ 50 and the ≥ 45 prompt when the maximum possible age is ≥ 45 (bounds `[Y − birth_year − 1, Y − birth_year]`; TRD §6.9.1, ruleset `age_bounds.v1`). The table below is the history of the options that were considered.

| Option | Stored | Gate | Cost |
| ------ | ------ | ---- | ---- |
| ~~**A — full date**~~ *(rejected)* | `birth_date DATE` | Exact; edits supported; supports P1 (18–50) and the ≥ 45 prompt exactly | Higher breach/export sensitivity. **Controls required:** never in logs, analytics, Sentry or coach grounding (age **band** only); nulled when Blocked; exported to the owner only; kept out of the unencrypted client SQLite (SecureStore only); deleted with the account |
| **B — year + derived "is 18+"** *(decided)* | `birth_year` + `age_confirmed_at`; the full date is used **once at input** to run the gate and is not persisted | Exact **at input**; afterwards only ±1 year | Boundary cases (turning 18 or 50, 45 vs 46) must follow "conservative when in doubt"; an edit of the date needs the full date typed again; a later rule needing exact age forces a re-ask. **Cheapest to build**: the v2 columns and API already exist |
| ~~**C — year + month**~~ *(rejected)* | `birth_year` + `birth_month` | Month-accurate | Middle ground; one more column; same re-ask cost for exact needs |

**Consequences for the schema.** `0007` creates no `birth_date`; `0013` does not drop `birth_year`; the date never reaches logs, 422 bodies, Sentry (`STRIP_KEYS`), client SQLite or SecureStore, analytics, LLM grounding or export (year only). Moving to a stored date later would need a re-ask of every user. A rule that needs the exact age is a documented re-ask.

---

## 13. Mapping to API contracts (TRD §16)

| Endpoint                             | Tables touched                                                                          | Notes                                                    |
| ------------------------------------ | --------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `POST /auth/register`                | `users`, `verification_codes`, (`user_profiles` init)                                   | Creates pending user + sends code (verification adapter) |
| `POST /auth/verify`                  | `users`, `verification_codes`, `consents`                                               | Activates user, records consent                          |
| `POST /auth/login`                   | `users`, `verification_codes`, `refresh_tokens`                                         | Passwordless code → issues access + refresh              |
| `POST /auth/refresh`                 | `refresh_tokens`                                                                        | Rotates refresh (revoke old, issue new)                  |
| `GET/PUT /profile`                   | `user_profiles`                                                                         | Baseline & progressive profiling                         |
| `POST /sync/push`                    | `sleep_logs`, `workout_logs`, `daily_checkins`, `nutrition_checkins`, `recovery_scores` | Upsert by `client_id` + recompute score                  |
| `GET /sync/pull?since=`              | all log tables + `recovery_scores`                                                      | Changes since server cursor (incl. tombstones)           |
| `GET /recovery/scores?from=&to=`     | `recovery_scores`                                                                       | 7–14 day history                                         |
| `GET /config/ruleset`                | `ruleset_versions`                                                                      | Active ruleset (weights/thresholds/texts + checksum)     |
| `POST /coach/messages`               | `coach_usage_daily`, `coach_messages`                                                   | Cap check → LLM proxy → persist turn                     |
| `GET /coach/messages`                | `coach_messages`                                                                        | Conversation history                                     |
| `GET/PUT /notifications/preferences` | `notification_preferences`, `push_tokens`                                               | Prefs + device push registration                         |
| `DELETE /account`                    | `users` (+ cascade)                                                                     | Full data deletion                                       |
| `POST /auth/start` (v2)              | `users`, `verification_codes`                                                           | Single-path auth; replaces register/login                |
| `GET/PATCH /onboarding`, `POST /onboarding/consent`, `POST /onboarding/complete` (v2) | `user_profiles`, `consents`, `recurring_activities`, `health_screenings` (read) | Server-side onboarding state (TRD §7.3) |
| `POST /health-screenings`, `GET /health-screenings/current`, `POST /health-screenings/current/clearance` (v2) | `health_screenings`, `user_profiles` | Encrypted answers; status-only response (TRD §7.4) |
| `GET/PUT /recurring-activities`, `PATCH/DELETE /recurring-activities/{id}` (v2) | `recurring_activities` | Profile edits (TRD §7.5) |
| `GET /account/export` (v2)           | all user-owned tables                                                                   | Data export incl. decrypted screening (TRD §7.7)         |
| `GET /config/flags` (v2)             | — (settings)                                                                            | Per-slice feature flags (TRD §11)                        |
| `PATCH /onboarding` (**v3**), `POST /onboarding/consent` | `user_profiles`, `consents` | Data screen (sex, full date of birth as **input only**, weight, height, `unit_system`, device region); persists `birth_year` + `age_confirmed_at`, never the date; completes onboarding. `POST /onboarding/complete` is a deprecated no-op (TRD §7.13) |
| `GET /setup`, `PATCH /setup/{block}`, `POST /setup/training/complete` (**v3**) | `user_profiles`, `training_plans`, `plan_sessions`, `recurring_activities`, `pain_areas`, `food_setups` (Food steps) | Per-block step pointers and completion; Training completion creates plan v1 (TRD §7.14) |
| `GET /food-setup/status` (**v3**) | `user_profiles`, `food_setups` (decrypt, owner only) | Booleans and flags only (TRD §7.14; Agent 17 review point) |
| `GET/PUT /equipment-inventory` (**v3**) | `equipment_inventories`, `user_profiles.training_place` | Inventory + feasibility; revision conflict → 409 (TRD §7.16) |
| `POST /health-screenings` (**v3**) | `health_screenings` | Adds `answered_in`; shared between Training and Food (TRD §7.15) |
| `POST /sync/push`, `GET /sync/pull` (**v3**) | adds `exercise_logs` (v3 columns), `walk_logs`, `complementary_logs`, `rest_logs`, `body_weight_logs`, `equipment_inventories` as needed | New table keys, `payload_version`, caps (TRD §7.18); set rows only with their parent (`workout_log_missing`) |
| `POST /plan-reviews`, `GET /plan-reviews/current` (**v3**) | `plan_reviews`, `workout_logs`, `exercise_logs` (server recompute) | Server wins on mismatch (TRD §7.19) |
| `POST /proposals/system`, `GET /proposals`, `POST /proposals/{id}/decision` (**v3**) | `plan_proposals` (`origin`), `plan_reviews`, `training_plans`, `plan_sessions` | No LLM on system origins; validator 2.0.0 (TRD §13.6) |
| `GET /account/export` (**v3**), `DELETE /account` | all user-owned tables incl. every v3 table | `format_version = 2`; decrypted `food_setups`; cascade (TRD §6.14) |
| `POST /sync/push`, `GET /sync/pull` (**[v4]**) | `body_measurements` | Sync key `(user_id, client_id)`; unique logical day; rejected with `weight_tracking_locked` while the weight lock is set; pull omits the table while locked (TRD §18.7) |
| `GET /account/export` (**[v4]**), `DELETE /account` | `body_measurements` | `format_version = 3` (additive); cascade |

---

## 14. Seed & bootstrap data

- **Ruleset v1:** insert one `ruleset_versions` row (`version = '1.0.0'`, `status = 'active'`) mirroring `rulesets/recovery_ruleset.json`, so `recovery_scores.ruleset_version` always has a valid FK and `/config/ruleset` returns a payload from day 1.
- **On registration:** create `users` (+ pending), and after verification create `user_profiles` (defaults from onboarding, TRD/app-flow) and `notification_preferences` (defaults). This guarantees the 1:1 relations always hold.

---

## 15. Open decisions (backend data layer)

Tied to TRD §15 (risks). The v4 schema choices are closed in §7.10 and TRD §18; the open bounds are TRD §18.15. Resolve before/during the beta:

1. **UUIDv7 app-side vs `gen_random_uuid()`** — recommend UUIDv7 (index locality on time-ordered log inserts); confirm library.
2. **Verification provider** (email-first) — decides `verification_codes` delivery adapter; schema is provider-agnostic.
3. **Hard cascade delete vs soft-delete + purge job** for `DELETE /account` — MVP leans cascade; revisit if audit/retention rules require a grace period.
4. **Nutrition adherence scale (1–3 vs 1–5)** — kept as `SMALLINT` (no enum) so recalibration with beta data needs no type migration.
5. **When to partition** `*_logs` / `recovery_scores` — trigger on volume, not date; shapes are already partition-ready.
6. **Supabase vs custom backend + Neon** (TRD §18.6) — if Supabase, `auth`/`users` may be delegated to Supabase Auth and this schema's `auth` tables shrink to a profile-link; the rest of the schema is unchanged.

### 15.1 v3 open decisions **[v3]**

| # | Decision | Owner | Default until decided |
| - | -------- | ----- | --------------------- |
| D1 | ~~Full `birth_date` versus year + "is 18+"~~ | **Decided: B** (PO, 2026-11-11; V3-001) | Closed (§12.1) |
| D2 | Retention of Food ED / low-EA / medical answers and of superseded screenings | **Decided** (Agent 17 ruling) | `food_setups` current row only; superseded screening ciphertext purged after 30 days; backup / WAL window open (V3-013) |
| D3 | Food flags derived from the envelope versus plaintext columns | **Decided** (Agent 17 ruling) | Derived from the envelope, no plaintext flag columns now or later |
| D4 | `health_screenings.status` plaintext and `GET /food-setup/status` exposure | **Decided** (Agent 17 ruling) | Plaintext `status` accepted: owner-only, `no-store`, never logged with an id, never in analytics |
| D5 | Inventory storage: JSONB document with unit-bearing weights versus normalized rows | **Decided** (Agent 17 ruling) | JSONB plaintext with CHECKs (`jsonb_typeof = 'object'`, size ≤ 4096), canonical hash |
| D6 | Sex "prefer not to say" (Q-V3-12) | **Founder** | Binary; enum keeps `unspecified`; flag reserved |
| D7 | Food completion at F4 versus F6 (T18) | Nutrition Coach | F4 |
| D8 | Rollback by dual-write versus freeze after first v3 account | Founder | Dual-write |
| D9 | Contract revision `0013` timing | Agent 17 + founder | After one stable beta cycle with v3 flags on |
| D10 | Small-cell suppression threshold for aggregated safety counts | **Decided** (Agent 17 ruling) | k ≥ 10 for health cells, k ≥ 5 others, complementary suppression |
| D11 | Can an ED-source lock be lifted by one-step self-report? (V3-014) | Nutrition Coach | Open; `lock_sources` tracked in the envelope, lifts counted |

---

## 16. Next step

**v3 (current):** Agent 13 writes `0007` first (Slice 1 of `implementation-plan.md`) (D1 decided: Option B, no `birth_date`; gate G1 of the security report applies); each later revision follows its slice. §16 below is the **superseded** v1 handoff, kept as history (it is built).

**Handoff to backend implementation (Slice 2) — v1, superseded:** scaffold `back/` per §2, define the SQLAlchemy models + `DeclarativeBase` with the naming convention (§10), generate **Alembic migration 0001** (enums + all tables of §7), implement the `logs` and `recovery` repository ports/adapters (§9), and wire `POST /sync/push` + `GET /sync/pull` with the idempotent upsert and score recompute (§8). Seed ruleset v1 (§14) so the Python interpreter and parity fixtures (TRD §6) run against a real active version from the first migration.
