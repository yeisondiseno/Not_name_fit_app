# TRD — Not_name_fit_app

**Technical Requirements Document (MVP)**

| Field             | Value                                                                                                 |
| ----------------- | ----------------------------------------------------------------------------------------------------- |
| **Product**       | Not_name_fit_app — Recovery and body composition coach for LatAm                                      |
| **Date**          | July 22, 2026                                                                                         |
| **Author / role** | Architecture (handoff from `planing/PRD.md`)                                                          |
| **Based on**      | `planing/PRD.md`, `investigation/01_reporte_investigacion.md`, `investigation/02_plan_de_negocios.md` |
| **Roadmap phase** | MVP (months 2–6), Android-only, closed beta 100–300 users in Colombia                                 |
| **Repo status**   | Greenfield (no code)                                                                                  |

> **Document objective:** translate the functional and non-functional requirements from the PRD into **executable technical decisions**: a centralized and scalable architecture, a React Native frontend, a hexagonal backend split by modules, and database options that allow scaling. Each decision includes its _trade-off_ and, when applicable, a deferred decision for after the beta.

---

## 1. Technical objectives and constraints (derived from the PRD)

| PRD requirement                                                                       | Technical implication                                                                                                                                                     |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Offline-first, low connectivity, mid-range devices (Android 9+)                       | Local storage + deferred sync layer; compact payloads; the index is computed on the device                                                                                |
| Recovery index executable **locally and on the server**, with versioned rules/weights | **Single source of index logic** as a declarative, versioned ruleset evaluated by thin interpreters on client and backend; externalized weight configuration              |
| AI coach with a **message cap** and hidden LLM key                                    | LLM proxy on the backend; rate limiting per user/day; graceful degradation (the index does not depend on the LLM)                                                         |
| Cold start < 3 s; instant index calculation                                           | Lightweight bundle, lazy loading, local computation without round-trip                                                                                                    |
| Health data privacy, explicit consent                                                 | Encryption in transit and at rest, data minimization, per-user deletion                                                                                                   |
| Spanish (es-CO) and English (en) from day 1, i18n ready for more locales              | i18n with namespaces both in the frontend and in backend content; two complete locales shipped at launch (`es`, `en`), device-language detection + in-app language switch |
| Architecture ready for iOS without a rewrite                                          | Cross-platform React Native; avoid Android-only dependencies                                                                                                              |
| Iterate index weights/thresholds **without releases**                                 | Rules and weights as versioned configuration served by the backend (remote config)                                                                                        |

**Anti-objectives (MVP):** microservices, multi-country, integrations with wearables/Health Connect, payments, and any premature optimization for massive scale. We scale once retention validates the product.

---

## 2. Architecture principles

1. **Centralized but modular.** A single backend (modular monolith) as the source of truth, with modules isolated by domain. It is "centralized" for the small team and the beta, and "scalable" because each module can be extracted into an independent service when a bottleneck justifies it.
2. **Hexagonal architecture (Ports & Adapters).** The domain (business rules) knows nothing about the framework or the database. Infrastructure (HTTP, DB, LLM, push) connects through _ports_ and _adapters_. This makes it possible to test the domain without infrastructure and to switch providers (DB, LLM) without touching the logic.
3. **Real offline-first.** The device is autonomous for logging and index calculation. The network is optional except for the AI coach.
4. **A single source of index logic.** The scoring logic lives in one declarative, versioned ruleset evaluated by thin interpreters that behave identically on client and server, guaranteed by parity tests (see §6). The server is the source of truth; the client computes locally for offline use and reconciles on sync.
5. **Configuration over deployment.** Weights, thresholds, message cap, and band texts live in versioned configuration, not in the binary.
6. **Graceful degradation.** If the LLM or the network fails, the user keeps the index, history, and logging.
7. **Sufficiency.** Only the infrastructure the beta needs. No Kubernetes or event sourcing in the MVP.

---

## 3. Architecture overview

```mermaid
graph TD
    subgraph Cliente["Mobile app (React Native)"]
        UI[UI / Tab navigation]
        LocalDB[(Local SQLite\noffline-first)]
        Engine1[Index ruleset\ninterpreter TS]
        SyncC[Sync engine]
        UI --> LocalDB
        UI --> Engine1
        LocalDB --> SyncC
    end

    subgraph Backend["Backend — Hexagonal modular monolith"]
        GW[HTTP API / Auth middleware]
        subgraph Modulos["Domain modules"]
            MAuth[auth]
            MProfile[profile / baseline]
            MLogs[logs: sleep / workout / checkin]
            MRecovery[recovery: index engine]
            MCoach[coach: LLM proxy + cap]
            MNotif[notifications]
        end
        Config[Remote config\nweights/thresholds/texts]
        GW --> Modulos
        Modulos --> Config
    end

    DB[(PostgreSQL\nmanaged)]
    LLM[(LLM provider)]
    Push[(FCM / Expo Push)]
    Mail[(Email/SMS verification)]

    SyncC -->|HTTPS REST/JSON| GW
    UI -->|chat| GW
    Modulos --> DB
    MCoach --> LLM
    MNotif --> Push
    MAuth --> Mail
```

**Key flow (offline index):** the user logs sleep/workout/check-in → it is saved in local SQLite → the local TS interpreter evaluates the ruleset and computes the index instantly → when there is network, the sync engine uploads the logs and the backend recomputes the index (Python interpreter, same ruleset) as the source of truth and returns the ruleset version used.

---

## 4. Frontend — React Native

### 4.1 Decision: Expo (managed workflow)

**Recommended: Expo + EAS Build.**

| Advantage                      | Why it matters here                                                                                      |
| ------------------------------ | -------------------------------------------------------------------------------------------------------- |
| EAS Build / Submit             | Publish to the Play Store without a local native build chain                                             |
| **OTA updates (expo-updates)** | Iterate band texts and JS tweaks without going through store review — key for "iterate without releases" |
| Expo Notifications             | Meets the PRD's push notification requirement                                                            |
| Frictionless path to iOS       | The PRD asks for "ready for iOS without a rewrite"                                                       |

**Trade-off:** the managed workflow limits some native modules, but the MVP does not need them (no wearables, no camera for composition). If Phase 2 requires an unsupported native module, we migrate to _prebuild_/CNG without rewriting the app.

### 4.2 Frontend stack

| Layer                        | Choice                                                                                                                                                                                                                             | Alternative                |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| Language                     | TypeScript (strict)                                                                                                                                                                                                                | —                          |
| Navigation                   | React Navigation (bottom tabs around the 3 pillars: Today, Sleep, Exercise, Nutrition; Profile from the Today header, Coach as an action in Today)                                                                                 | Expo Router                |
| UI state                     | Zustand (lightweight)                                                                                                                                                                                                              | Redux Toolkit              |
| Server state / cache         | TanStack Query                                                                                                                                                                                                                     | RTK Query                  |
| **Local DB (offline-first)** | **WatermelonDB** (on top of SQLite)                                                                                                                                                                                                | expo-sqlite + custom layer |
| Forms/validation             | React Hook Form + Zod                                                                                                                                                                                                              | Formik + Yup               |
| i18n                         | i18next + react-i18next; locales `es` + `en` from launch, namespaces (`onboarding`, `today`, `sleep`, `exercise`, `nutrition`, `coach`, `profile`); `expo-localization` for device-language detection + manual override in Profile | —                          |
| Notifications                | expo-notifications                                                                                                                                                                                                                 | —                          |
| Secure storage (tokens)      | expo-secure-store                                                                                                                                                                                                                  | —                          |

**Why WatermelonDB:** it is designed for offline-first with many records, has an incremental sync protocol (pull/push by timestamp) that fits "sync on reconnect without duplicates" (§8), and is _lazy_ (it does not load everything into memory, good for mid-range devices). If simplicity is preferred, `expo-sqlite` with a custom `sync_queue` table is valid but requires writing the reconciliation by hand.

### 4.3 Folder structure (front/)

```
front/
├── app/                    # screens and navigation (by feature)
│   ├── onboarding/
│   ├── today/              # recovery index + check-in + coach entry
│   ├── sleep/              # sleep pillar: log, trend, baseline
│   ├── exercise/           # exercise pillar: log, history, load
│   ├── nutrition/          # nutrition pillar: adherence check-in, hydration
│   ├── coach/              # AI chat
│   └── profile/            # progressive profiling, settings, history
├── src/
│   ├── domain/             # local models (User, SleepLog, ...)
│   ├── db/                 # WatermelonDB schema + migrations
│   ├── sync/               # sync engine
│   ├── recovery/           # TS ruleset interpreter (see §6)
│   ├── api/                # HTTP client + TanStack Query hooks
│   ├── i18n/               # es + en locales + namespaces
│   └── ui/                 # accessible components (AA, touch targets)
```

---

## 5. Backend — Hexagonal architecture by modules

### 5.1 Language decision: FastAPI + Python (chosen)

**Decision: FastAPI + Python.** The backend is built with FastAPI, chosen for its strength in AI/data workloads, its async performance, and team familiarity with Python.

The underlying question was: **does the backend share the index engine's language with the client?** Since the client (React Native) is TypeScript and the backend is Python, the index engine is **not** shared as a single package. Instead, it is expressed as a **language-neutral declarative ruleset** (versioned JSON) interpreted identically in TS (client) and Python (server), backed by a **parity test** suite that guarantees "local == server" (see §6).

- **Chosen — FastAPI + Python.** Excellent for AI/data and familiar for the team. Fits hexagonal naturally: Pydantic models for domain/DTOs, dependency injection via `Depends` and provider protocols as ports, and clear module boundaries.
- **Considered — NestJS + TypeScript.** Would have allowed reusing a single TS engine package on client and server. Rejected in favor of Python's data/AI ergonomics; the "single source of index logic" requirement is met instead via the declarative ruleset + parity tests (§6.3).

**Trade-off accepted:** the index logic lives as a declarative ruleset with two thin interpreters (TS + Python) instead of one shared code package. This is the explicit cost of choosing Python for the backend, mitigated by keeping the ruleset small and covering it with cross-language parity tests.

### 5.2 Domain modules (bounded contexts)

| Module                   | Responsibility                                                                        | Main entities                                                |
| ------------------------ | ------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `auth`                   | Email or phone registration/login, verification, session, refresh tokens              | `User` (credentials)                                         |
| `profile`                | Baseline, goal, country, data editing                                                 | `User` (profile, baseline)                                   |
| `logs`                   | Create/edit sleep, workout, nutrition adherence, check-in; idempotency by `client_id` | `SleepLog`, `WorkoutLog`, `NutritionCheckin`, `DailyCheckin` |
| `recovery`               | Index calculation and persistence (source of truth); rules versioning                 | `RecoveryScore`                                              |
| `coach`                  | LLM proxy, prompt construction with user data, daily cap, safeguards                  | `CoachMessage`                                               |
| `notifications`          | Check-in reminders and band alerts; scheduling                                        | `NotificationPreference`                                     |
| `config` (cross-cutting) | Remote config of weights, thresholds, band texts, message cap                         | `RulesetVersion`                                             |

> In FastAPI, each module is a Python package with its own router, domain, application, and infrastructure layers; modules are wired together in the app factory. Ports are declared as `Protocol`/ABC interfaces in the domain and provided via FastAPI dependency injection.

### 5.3 Hexagonal structure per module

Each module repeats the same anatomy, isolating the domain from infrastructure:

```
back/
├── app/
│   ├── modules/
│   │   └── recovery/
│   │       ├── domain/                 # entities, value objects, pure rules
│   │       │   ├── recovery_score.py
│   │       │   └── ports/              # interfaces (Protocol/ABC ports)
│   │       │       ├── recovery_repository.py
│   │       │       └── ruleset_provider.py
│   │       ├── application/            # use cases (orchestration)
│   │       │   ├── compute_score.py
│   │       │   └── get_history.py
│   │       └── infrastructure/         # adapters
│   │           ├── http/              # FastAPI routers
│   │           ├── persistence/       # repos (SQLAlchemy)
│   │           └── mappers/
│   ├── shared/                         # kernel: errors, result, logging
│   └── main.py                         # app factory (wires modules/routers)
├── rulesets/ -> recovery_ruleset.json  # declarative ruleset + interpreter (§6)
├── pyproject.toml                      # deps (uv/Poetry)
└── alembic/                            # versioned migrations
```

**Dependency rule:** `infrastructure → application → domain`. The domain imports nothing from infrastructure; adapters implement the ports (Python `Protocol`/ABC) defined in the domain. This makes the domain 100% testable without DB or HTTP and allows switching ORM, DB, or LLM provider without touching the logic.

### 5.4 Backend scaling path

1. **MVP:** modular monolith, 1–2 instances behind a load balancer, stateless horizontal autoscaling (JWT, no in-memory session).
2. **Growth:** extract the `coach` module into a separate worker/service (it has the highest latency and variable cost) and queue its calls.
3. **Scale:** extract hot modules into independent services reusing their already-defined ports/contracts. Hexagonality makes "extracting a module" a matter of moving a folder + exposing a contract, not rewriting.

---

## 6. Recovery index engine (single source of logic)

This is the heart of the product and the point where "centralized and scalable" is put to the test: the logic must be **identical** on the device (offline) and on the server (source of truth). Because the client is TypeScript and the backend is Python (§5.1), the "single source of logic" is achieved through a **language-neutral declarative ruleset**, not a shared code package.

### 6.1 Design — declarative ruleset + thin interpreters

- The scoring logic is a **pure function** conceptually: `computeScore(inputs, ruleset) → { value: 0–100, band, factors[], confidence }`.
  - `inputs`: sleep (hours vs baseline + quality), recent load (RPE × duration, 3–7 day window), check-in (energy, mood, soreness), nutrition adherence (lightweight daily signal).
  - `ruleset`: **declarative JSON** with weights + thresholds + **localized band texts (`es` + `en`)** + simple expressions, **versioned** (`RulesetVersion`). The interpreter returns the text for the active locale (falling back to `es`).
  - `confidence`: if data is missing, it returns a low-confidence estimate, not an exact number (PRD requirement §4.3.4).
- Two **thin interpreters** evaluate the same ruleset:
  - **Client:** a TypeScript interpreter in the RN app (`src/recovery/` — runs offline, no round-trip).
  - **Server:** a Python interpreter in the `recovery` module (source of truth).
- Both interpreters are intentionally minimal (they only need to read weights, apply thresholds, and evaluate the simple expressions defined by the ruleset), which keeps the two implementations easy to keep in sync.

### 6.2 Rules versioning (iterate without releases)

- The `ruleset` is served from the backend (`config` / remote config) and cached locally.
- Each `RecoveryScore` persists the `ruleset_version` used → traceability and the ability to recompute historical data when recalibrating with beta data.
- Changing weights = publishing a new `RulesetVersion`, without a store build (combinable with OTA for the TS interpreter/texts).

### 6.3 Parity guarantee (local == server)

Since the logic exists in two languages, a **parity test** suite is the contract that keeps them identical: a shared set of fixtures (`inputs + ruleset → expected output`) runs in both the TS and Python test suites and must produce the same `value`, `band`, and `confidence`. These fixtures run in CI on every PR (§13), so any divergence between the client and server implementations fails the build before release.

---

## 7. Database — options that allow scaling

The product's data profile: clear relational entities (`User` and its logs), **daily time series** (sleep/workout/checkin/score, ~4–6 records per user/day), writes concentrated in morning/evening check-ins, and history reads of 7–14 days. It is a **relational + lightweight time-series** pattern, with modest volume in the beta but with a need to scale reads.

### 7.1 Options comparison

| Option                                         | Model                                 | How it scales                                     | Pros for this product                                                 | Cons                                                    | Verdict                                 |
| ---------------------------------------------- | ------------------------------------- | ------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------- | --------------------------------------- |
| **Managed PostgreSQL** (Neon / Supabase / RDS) | Relational                            | Vertical + read replicas; time-based partitioning | Integrity, mature SQL, fits the entities, low cost in beta, easy exit | Horizontal write scaling requires extra work (sharding) | ✅ **Recommended MVP**                  |
| **PostgreSQL + TimescaleDB**                   | Relational + time-series hypertables  | Compression + automatic time-based partitions     | Ideal for daily logs/score and longitudinal trends (Phase 2)          | Additional extension to operate                         | ✅ **When the series grow**             |
| **CockroachDB / YugabyteDB**                   | Distributed SQL (Postgres-compatible) | **Automatic horizontal**, multi-region            | Scales without manual sharding; same syntax as Postgres               | More expensive/complex; overkill for a beta             | 🔵 Future scaling path                  |
| **MongoDB Atlas**                              | Document                              | Horizontal sharding                               | Flexible schema, offline sync (Atlas Device Sync)                     | Less relational integrity; history joins more awkward   | 🟡 BaaS alternative                     |
| **Firestore / Supabase Realtime**              | Document / BaaS                       | Managed, autoscaling                              | Offline sync and auth "out of the box", very fast MVP                 | Less control, possible lock-in, per-read costs at scale | 🟡 If speed is prioritized over control |

### 7.2 Recommendation

- **MVP: managed PostgreSQL** (e.g., **Neon** for its serverless scaling and branching for environments, or **Supabase** if you also want managed auth + storage). It covers integrity, low cost, and development speed.
- **Scaling strategy (without rewriting):**
  1. Proper indexes + **date-based partitioning** on logs/score tables.
  2. **Read replicas** for history and analytics.
  3. Add **TimescaleDB** when daily series dominate the volume (Phase 2, longitudinal trends).
  4. If horizontal write scale or multi-region is required → migrate to **CockroachDB/Yugabyte** (Postgres-compatible, low-risk migration).
- **Isolation key:** thanks to the hexagonal architecture, the DB is behind a _repository port_. Switching from Postgres to Cockroach or adding Timescale **does not touch the domain**, only the persistence adapter.

### 7.3 Data access

- **ORM:** SQLAlchemy 2.0 (async, with `asyncpg`) as the persistence adapter behind each repository port. Pydantic v2 for validation/serialization at the HTTP boundary.
- **Migrations:** Alembic, **versioned** in the repository; no manual schema changes.

---

## 8. Offline-first synchronization

Critical PRD requirement: "logs created offline sync without duplicates on reconnect".

- **Incremental pull/push model** (fits WatermelonDB):
  - **Push:** the client sends records with `client_id` (UUID generated on the device) + `updated_at`.
  - **Pull:** the client requests changes since its last `last_pulled_at`.
- **Idempotency:** the backend uses `client_id` as a deduplication key (upsert). Retrying a push never duplicates.
- **Conflict resolution:** _last-write-wins_ by `updated_at` at the record level (sufficient because each log belongs to a single user and is editable the same day). Document the rule.
- **Index recomputation:** upon receiving logs, the backend recomputes `RecoveryScore` as the source of truth and returns it in the next pull; the client replaces its optimistic local value.
- **Sync queue:** retries with exponential backoff; the app works fully without network except for the coach.

---

## 9. AI Coach (LLM proxy with cap)

- **Backend proxy (module `coach`):** the client never sees the LLM key; every call goes through the backend.
- **Configurable daily cap** (e.g., 5/day) via `config`; when reached, it responds with an explanatory message (basis for the future upsell). Rate limit per `user_id` + date.
- **Grounding:** the prompt is built on the backend with the user's real data (today's index, sleep trend, latest workouts). Compact prompts to control cost (PRD NFR).
- **Language:** the user's active locale (`es`/`en`) is passed to the backend and the system prompt instructs the LLM to reply in that language; the cap/explanatory messages are also localized.
- **`LlmProvider` port:** domain interface; the concrete adapter (OpenAI, Anthropic, Gemini, or a low-cost model) is decided after the beta without touching the logic. **Deferred decision** (PRD §7).
- **Safeguards:** system prompt with safety limits (no medical diagnosis, refer to a professional for acute pain, non-aversive language, do not reinforce extreme goals). Output validation.
- **Degradation:** if the LLM/network fails, the index and base recommendations remain available (they do not depend on the LLM).
- **Cost:** bounded per-user budget; token metrics per conversation.

---

## 10. Notifications

- **Provider:** Expo Push Notifications over FCM (Android). iOS ready via APNs when published.
- **Types:** check-in reminder (configurable time) and proactive alerts when crossing into the red band (rest) or green after days of load.
- **Scheduling:** scheduled job on the backend (cron/worker) that evaluates preferences and bands; batched sending.
- Per-user preferences (`NotificationPreference`): schedule, enable/disable by type.

---

## 11. Authentication and security

| Aspect                 | Decision                                                                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Registration/login     | Minimal sign-up: single identifier (email or phone) with simple verification (code); passwordless (magic link/code) preferred; persistent session |
| Session                | Short-lived access JWT + refresh token; stateless backend (facilitates horizontal scaling)                                                        |
| Token storage (client) | `expo-secure-store` (Android Keystore)                                                                                                            |
| Passwords              | Passwordless preferred in the MVP; if a password is used, hashing with Argon2/bcrypt                                                              |
| Transport              | HTTPS/TLS everywhere; HSTS                                                                                                                        |
| Health data at rest    | DB-level encryption (managed provider) + data minimization                                                                                        |
| Consent                | Explicit consent in onboarding; clear data policy in both Spanish and English                                                                     |
| Deletion               | Account and data deletion endpoint (user right)                                                                                                   |
| Email/SMS verification | Transactional provider (e.g., Resend/SES for email; Twilio for SMS) — **deferred decision** due to SMS cost in LatAm                              |
| Secrets                | Provider's secrets manager / environment variables; never in the repo or the client                                                               |
| Rate limiting          | Global + per user (protects the LLM proxy and auth)                                                                                               |

---

## 12. Non-functional requirements and scalability

| NFR (PRD)                             | How it is met                                                                                                                    |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Cold start < 3 s on mid-range devices | Optimized bundle (Hermes engine), lazy loading of screens, avoid work at startup                                                 |
| Instant index                         | Local calculation with the TS ruleset interpreter, no round-trip                                                                 |
| Low connectivity / offline-first      | Local SQLite + deferred sync; only the coach requires network                                                                    |
| Backend scalability                   | Stateless + horizontal autoscaling; extractable modules; DB read replicas                                                        |
| Controlled AI cost                    | Message cap, compact prompts, per-user budget                                                                                    |
| Privacy                               | Encryption, consent, no body photos in the MVP                                                                                   |
| Wellbeing                             | Reviewed copy, healthy ranges, non-aversive language (content review)                                                            |
| Accessibility                         | Adequate touch targets, AA contrast, legible text                                                                                |
| i18n                                  | Spanish (es) + English (en) shipped day 1; device-language detection + in-app switch; namespace structure ready for more locales |

---

## 13. Infrastructure and deployment (minimal DevOps)

- **Repo layout:** `front/` (RN/Expo, TypeScript) and `back/` (FastAPI, Python) in one repository, plus a shared `rulesets/` directory (versioned JSON ruleset + parity fixtures consumed by both sides). Each side keeps its own toolchain (pnpm for front, uv/Poetry for back).
- **Backend hosting:** PaaS platform with autoscaling (Railway, Render, Fly.io) for the MVP; Docker container (Uvicorn/Gunicorn workers) for portability to AWS/GCP later.
- **DB:** managed Postgres (Neon/Supabase) with automatic backups.
- **App:** EAS Build + Submit to the Play Store (internal/closed beta); expo-updates for OTA.
- **CI/CD:** GitHub Actions —
  - **Frontend:** ESLint + `tsc` typecheck + Jest (incl. the **TS ruleset parity fixtures**).
  - **Backend:** Ruff (lint/format) + mypy (typecheck) + pytest (incl. the **Python ruleset parity fixtures**).
  - App build on merge to `main`.
- **Environments:** `dev`, `staging` (beta), `prod`. DB branching (Neon) for ephemeral environments.

---

## 14. Observability

- **Errors:** Sentry (RN frontend + FastAPI backend via the Sentry Python SDK).
- **Structured logs** on the backend (structlog / standard `logging` with JSON formatter) with `request_id` and `user_id` (no sensitive health data in logs).
- **Product metrics** (PRD North Star): completed check-ins, index viewed, adherence, D30/D90 retention. Event instrumentation with a lightweight tool (self-hosted PostHog or similar).
- **Technical metrics:** API latency, error rate, LLM cost/latency, sync success.

---

## 15. Data model (minimal schema)

```mermaid
erDiagram
    User ||--o{ SleepLog : logs
    User ||--o{ WorkoutLog : logs
    User ||--o{ DailyCheckin : logs
    User ||--o{ NutritionCheckin : logs
    User ||--o{ RecoveryScore : has
    User ||--o{ CoachMessage : chats
    User ||--|| NotificationPreference : configures
    RulesetVersion ||--o{ RecoveryScore : versions

    User {
        uuid id PK
        string email_or_phone
        string password_hash
        json baseline
        string goal
        string country
        timestamp created_at
    }
    SleepLog {
        uuid id PK
        uuid user_id FK
        uuid client_id
        date date
        float hours
        int quality
        timestamp updated_at
    }
    WorkoutLog {
        uuid id PK
        uuid user_id FK
        uuid client_id
        date date
        string type
        int duration_min
        int rpe
        timestamp updated_at
    }
    DailyCheckin {
        uuid id PK
        uuid user_id FK
        uuid client_id
        date date
        int energy
        int mood
        int soreness
        timestamp updated_at
    }
    NutritionCheckin {
        uuid id PK
        uuid user_id FK
        uuid client_id
        date date
        int adherence
        int hydration
        timestamp updated_at
    }
    RecoveryScore {
        uuid id PK
        uuid user_id FK
        date date
        int value
        string band
        json factors
        string confidence
        string ruleset_version FK
    }
    CoachMessage {
        uuid id PK
        uuid user_id FK
        string role
        text content
        int daily_count
        timestamp created_at
    }
```

Notes: `client_id` on logs enables sync deduplication (§8). `RecoveryScore.ruleset_version` allows recomputing historical data when recalibrating weights.

---

## 16. API contracts (REST/JSON draft)

Base: `/api/v1`. Bearer JWT authentication except for public auth.

| Method  | Path                         | Module        | Description                                |
| ------- | ---------------------------- | ------------- | ------------------------------------------ |
| POST    | `/auth/register`             | auth          | Email/phone registration                   |
| POST    | `/auth/verify`               | auth          | Code verification                          |
| POST    | `/auth/login`                | auth          | Login → access + refresh                   |
| POST    | `/auth/refresh`              | auth          | Renew token                                |
| GET/PUT | `/profile`                   | profile       | Read/edit profile and baseline             |
| POST    | `/sync/push`                 | logs          | Upload logs (upsert by `client_id`)        |
| GET     | `/sync/pull?since=`          | logs          | Changes since `since`                      |
| GET     | `/recovery/scores?from=&to=` | recovery      | Index history (7–14 days)                  |
| GET     | `/config/ruleset`            | config        | Current ruleset (weights/thresholds/texts) |
| POST    | `/coach/messages`            | coach         | Send message (applies daily cap)           |
| GET     | `/coach/messages`            | coach         | Conversation history                       |
| GET/PUT | `/notifications/preferences` | notifications | Notification preferences                   |
| DELETE  | `/account`                   | profile       | Account and data deletion                  |

> Index calculation does **not** have a "compute" endpoint for the client: the client computes locally with the engine; the backend recomputes upon receiving logs via `/sync/push` and exposes the result at `/recovery/scores`.

---

## 17. Technical mapping to the PRD slices

| Slice (PRD §8)                                | Technical deliverable                                                                                                                                                                                                                                                                                                                                                                                |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1 — Logging + local index**                 | RN app + WatermelonDB + TS ruleset interpreter (`src/recovery/`) + **minimal onboarding (≤3 skippable steps)** + **3-pillar navigation (Sleep/Exercise/Nutrition) with a Today home** + initial embedded ruleset JSON + **i18n set up with both `es` and `en` locales** (device detection + Profile switch). Nutrition is a lightweight adherence check-in. No mandatory backend for the core value. |
| **2 — Persistence + history + notifications** | Hexagonal backend (auth, profile, logs, recovery), Postgres, `/sync/push` + `/sync/pull`, history, expo-notifications + scheduler.                                                                                                                                                                                                                                                                   |
| **3 — AI coach with cap**                     | `coach` module, `LlmProvider` port, proxy + rate limit + safeguards, grounding with user data.                                                                                                                                                                                                                                                                                                       |
| **4 — End-to-end beta**                       | Observability (Sentry + events), CI/CD, EAS to the Play Store, retention/adherence dashboards, ruleset recalibration with real data.                                                                                                                                                                                                                                                                 |

---

## 18. Open decisions (resolve before/during the beta)

1. ~~**Backend language:** NestJS/TS vs FastAPI/Python.~~ — **Resolved: FastAPI + Python** (§5.1); index engine as a declarative ruleset with TS + Python interpreters and parity tests (§6).
2. **LLM provider** and per-user budget. — _Deferred (PRD §7)._
3. **Verification provider** email/SMS (SMS cost in LatAm). — _Evaluate email-first._
4. **WatermelonDB vs custom expo-sqlite** for the offline layer. — _Prototype in Slice 1._
5. **Initial ruleset thresholds/weights** — calibrate with beta data.
6. **BaaS (Supabase) vs custom backend + Neon:** Supabase speeds up the MVP (auth + storage + Postgres); a custom backend gives more control over hexagonality and the LLM proxy. — _Decide based on speed vs control._

---

## 19. Recommended stack summary

| Layer                 | MVP choice                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------------------- |
| **Mobile**            | React Native + Expo (EAS + OTA), TypeScript                                                                   |
| **Client state/data** | Zustand + TanStack Query + WatermelonDB (SQLite)                                                              |
| **Index engine**      | Declarative versioned ruleset (JSON) + thin TS (client) & Python (server) interpreters, parity tests          |
| **Backend**           | FastAPI (Python), hexagonal architecture, modular monolith                                                    |
| **DB**                | Managed PostgreSQL (Neon/Supabase) → replicas/partitions → TimescaleDB → Cockroach for scale                  |
| **Data access**       | SQLAlchemy 2.0 (async) + Alembic migrations                                                                   |
| **AI**                | LLM proxy on the backend with cap, `LlmProvider` port (provider deferred)                                     |
| **Notifications**     | Expo Push over FCM                                                                                            |
| **Auth**              | JWT + refresh, expo-secure-store                                                                              |
| **Infra**             | Single repo (front pnpm / back uv-Poetry) + shared `rulesets/`, Docker, PaaS with autoscaling, GitHub Actions |
| **Observability**     | Sentry + structured logs (structlog) + product events                                                         |

---

## 20. Next step

**Handoff to implementation — Slice 1:** set up the repo (`front/` with Expo, `back/` with FastAPI, shared `rulesets/`), define the ruleset v1 JSON contract and the two thin interpreters (TS + Python) with their parity fixtures, and build the _onboarding → local logging → offline index_ loop without depending on the backend. The backend language is already settled (FastAPI/Python, §5.1), so the immediate focus is locking the ruleset schema so client and server interpreters stay in sync from day 1.
