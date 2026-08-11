# Database Security Report

## Migration review — `0001_initial`

| Check | Status | Detail |
| ----- | ------ | ------ |
| Secrets in migration | **Pass** | Static DDL only |
| Destructive ops | **Pass** | Clean initial migration; downgrade defined |
| Parameterized execution | **Pass** | Alembic `op.create_table` / static SQL |
| Least-privilege DB roles | **Fail** | Single `DATABASE_URL`; no separate migration vs app role |
| RLS policies | **Fail** | Not enabled on any table |
| Sensitive column protection | **Partial** | `code_hash`, `token_hash` hashed; identifiers plaintext (expected) |
| Indexes for auth lookups | **Partial** | No unique on `users.identifier` |
| FK cascades on delete | **Pass** | User delete cascades to child tables |
| pgcrypto extension | **Pass** | `gen_random_uuid()` for PKs |

## Migration review — `0002_sleep_module` (sleep extension)

| Check | Status | Detail |
| ----- | ------ | ------ |
| Secrets in migration | **Pass** | Static DDL only |
| Destructive ops | **Pass** | Additive columns only; downgrade drops columns |
| Data integrity | **Pass** | Booleans use `server_default`; nullable time columns safe for existing rows |
| New columns | **Pass** | `user_profiles.desired_wake_time`, `sleep_logs.saw_sunlight`, notification pref fields |
| RLS | **N/A (unchanged fail)** | Still no RLS on affected tables |

## Schema — notification tables (updated)

| Table | Sensitivity | App access pattern |
| ----- | ----------- | ------------------ |
| `notification_preferences` | Medium | User-scoped GET/PUT; new bedtime/wake/night_mode columns |
| `sleep_logs` | Medium | User-scoped sync; new `saw_sunlight` boolean (nullable) |
| `user_profiles` | Medium | User-scoped profile; new `desired_wake_time` |
| `push_tokens` | **High** | User registers token; **bulk read via internal job** |
| `scheduled_notifications` | Medium | Written by scheduler; read by internal job globally |

**Risk:** `process_due_notifications` selects all due rows without tenant filter — acceptable for batch job **only if** job trigger is strongly authenticated.

## Query patterns (Agent 14)

- **Recovery recompute:** `insert().on_conflict_do_update` with bound values — safe
- **Sync upserts:** ORM/Core with UUID/date parsing — no SQLi; validation gaps possible (type errors)
- **Scheduler:** Standard `select().where(user_id=...)` for band alerts

## Recommendations (Agent 13)

1. Add partial unique index: `CREATE UNIQUE INDEX uq_users_identifier_active ON users (identifier) WHERE deleted_at IS NULL`
2. Enable RLS on `sleep_logs`, `workout_logs`, `daily_checkins`, `nutrition_checkins`, `recovery_scores`, `push_tokens`, `notification_preferences`, `coach_messages`
3. Separate DB roles: `fit_app` (DML only) vs `fit_migrate` (DDL)
4. Audit table optional for ruleset activation (`publish_ruleset.py`)

## Backup / PITR

Not in repo scope — flag for ops: health data requires encrypted backups and tested restore.
