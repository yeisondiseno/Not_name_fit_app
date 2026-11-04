# Backend Schema — Not_name_fit_app

**Backend structure, database design, and relationships (MVP)**

| Field             | Value                                                                                        |
| ----------------- | -------------------------------------------------------------------------------------------- |
| **Product**       | Not_name_fit_app — Recovery and body composition coach for LatAm                             |
| **Date**          | July 22, 2026                                                                                |
| **Author / role** | Architecture (`architect` agent)                                                             |
| **Based on**      | `planing/TRD.md` (source of truth), `planing/PRD.md`, `planing/app-flow.md`                  |
| **Scope**         | Backend only — `back/` (FastAPI), PostgreSQL schema, ports/adapters, migrations, sync design |
| **Roadmap phase** | MVP (months 2–6), Android-only closed beta 100–300 users in Colombia                         |
| **Repo status**   | v1 implemented in `back/` (migration `0001_initial`). v2 Slice A schema specified in `TRD.md` §6 (migration `0002_slice_a_onboarding`) |

> **v2 note (2026-10-29, Agent 04).** `planing/TRD.md` v2 §6 is authoritative for the Slice A schema (goal enum v2, onboarding columns, `health_screenings`, `recurring_activities`, `users.analytics_id`, `consents.policy_locale`). This catalog is updated in §5, §7.8 and §13 to match. Two differences from the original blueprint below are deliberate and reflect the code: ORM models live in one file (`back/app/db/models.py`) and modules are not split into domain/application/infrastructure layers (TRD v2 §3.3).
>
> | Date | Change |
> | ---- | ------ |
> | 2026-07-22 | v1 blueprint |
> | 2026-10-29 | v2: goal enum v2, Slice A tables and columns (§5, §7.8, §13); pointer to TRD v2 §6 |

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
        smallint birth_year "nullable"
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
- **Data minimization:** no free-text health notes, no body photos, no location. `country` at ISO level only; `birth_year` (not full DOB) for age bands.
- **Consent:** `consents` is append-only and auditable (type + policy version + timestamps).
- **Account & data deletion (`DELETE /account`):** a single transaction hard-deletes the `users` row; `ON DELETE CASCADE` removes every child row across all modules. (Alternatively, a two-phase soft delete → purge job; MVP uses cascade delete for simplicity and the "right to be forgotten".)
- **No PII in logs:** structlog carries `request_id` and `user_id` (UUID) only — never identifiers or health values.
- **Rate limiting:** `coach_usage_daily` enforces the LLM cap; auth endpoints are rate-limited at the API layer to protect verification.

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

---

## 14. Seed & bootstrap data

- **Ruleset v1:** insert one `ruleset_versions` row (`version = '1.0.0'`, `status = 'active'`) mirroring `rulesets/recovery_ruleset.json`, so `recovery_scores.ruleset_version` always has a valid FK and `/config/ruleset` returns a payload from day 1.
- **On registration:** create `users` (+ pending), and after verification create `user_profiles` (defaults from onboarding, TRD/app-flow) and `notification_preferences` (defaults). This guarantees the 1:1 relations always hold.

---

## 15. Open decisions (backend data layer)

Tied to TRD §18; resolve before/during the beta:

1. **UUIDv7 app-side vs `gen_random_uuid()`** — recommend UUIDv7 (index locality on time-ordered log inserts); confirm library.
2. **Verification provider** (email-first) — decides `verification_codes` delivery adapter; schema is provider-agnostic.
3. **Hard cascade delete vs soft-delete + purge job** for `DELETE /account` — MVP leans cascade; revisit if audit/retention rules require a grace period.
4. **Nutrition adherence scale (1–3 vs 1–5)** — kept as `SMALLINT` (no enum) so recalibration with beta data needs no type migration.
5. **When to partition** `*_logs` / `recovery_scores` — trigger on volume, not date; shapes are already partition-ready.
6. **Supabase vs custom backend + Neon** (TRD §18.6) — if Supabase, `auth`/`users` may be delegated to Supabase Auth and this schema's `auth` tables shrink to a profile-link; the rest of the schema is unchanged.

---

## 16. Next step

**Handoff to backend implementation (Slice 2):** scaffold `back/` per §2, define the SQLAlchemy models + `DeclarativeBase` with the naming convention (§10), generate **Alembic migration 0001** (enums + all tables of §7), implement the `logs` and `recovery` repository ports/adapters (§9), and wire `POST /sync/push` + `GET /sync/pull` with the idempotent upsert and score recompute (§8). Seed ruleset v1 (§14) so the Python interpreter and parity fixtures (TRD §6) run against a real active version from the first migration.
