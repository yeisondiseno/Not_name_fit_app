/**
 * Local SQLite schema.
 * Structured for future WatermelonDB migration — table/column names mirror back-schema.md.
 */
export const DB_NAME = "not_name_fit.db";
export const SCHEMA_VERSION = 2;

export const MIGRATION_V1_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY NOT NULL,
    client_id TEXT NOT NULL UNIQUE,
    identifier TEXT,
    goal TEXT NOT NULL DEFAULT 'performance',
    training_days_per_week INTEGER NOT NULL DEFAULT 4,
    target_sleep_hours REAL NOT NULL DEFAULT 8,
    locale TEXT NOT NULL DEFAULT 'es',
    theme_override TEXT NOT NULL DEFAULT 'dark',
    onboarding_complete INTEGER NOT NULL DEFAULT 0,
    consent_granted_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS sleep_logs (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL,
    client_id TEXT NOT NULL,
    date TEXT NOT NULL,
    hours REAL NOT NULL,
    quality INTEGER NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_sleep_logs_day ON sleep_logs (user_id, date) WHERE deleted_at IS NULL;`,
  `CREATE TABLE IF NOT EXISTS workout_logs (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL,
    client_id TEXT NOT NULL,
    date TEXT NOT NULL,
    type TEXT NOT NULL,
    duration_min INTEGER NOT NULL,
    rpe INTEGER NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_workout_logs_day ON workout_logs (user_id, date) WHERE deleted_at IS NULL;`,
  `CREATE TABLE IF NOT EXISTS daily_checkins (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL,
    client_id TEXT NOT NULL,
    date TEXT NOT NULL,
    energy INTEGER NOT NULL,
    mood INTEGER NOT NULL,
    soreness INTEGER NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_daily_checkins_day ON daily_checkins (user_id, date) WHERE deleted_at IS NULL;`,
  `CREATE TABLE IF NOT EXISTS nutrition_checkins (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL,
    client_id TEXT NOT NULL,
    date TEXT NOT NULL,
    adherence INTEGER NOT NULL,
    hydration INTEGER,
    updated_at TEXT NOT NULL,
    deleted_at TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_nutrition_checkins_day ON nutrition_checkins (user_id, date) WHERE deleted_at IS NULL;`,
  `CREATE TABLE IF NOT EXISTS recovery_scores (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL,
    date TEXT NOT NULL,
    value INTEGER NOT NULL,
    band TEXT NOT NULL,
    confidence TEXT NOT NULL,
    factors_json TEXT NOT NULL,
    ruleset_version TEXT NOT NULL,
    computed_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_recovery_scores_day ON recovery_scores (user_id, date);`,
  `CREATE TABLE IF NOT EXISTS sync_metadata (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );`,
] as const;

export const MIGRATION_V2_STATEMENTS = [
  `ALTER TABLE users ADD COLUMN account_state TEXT NOT NULL DEFAULT 'signed_out';`,
  `ALTER TABLE users ADD COLUMN onboarding_step INTEGER NOT NULL DEFAULT 0;`,
  `ALTER TABLE users ADD COLUMN onboarding_completed_at TEXT;`,
  `ALTER TABLE users ADD COLUMN onboarding_variant TEXT NOT NULL DEFAULT 'full';`,
  `ALTER TABLE users ADD COLUMN analytics_id TEXT;`,
  `ALTER TABLE users ADD COLUMN profile_json TEXT;`,
  `ALTER TABLE users ADD COLUMN server_fetched_at TEXT;`,
  `UPDATE users SET account_state = 'active', onboarding_completed_at = updated_at
    WHERE onboarding_complete = 1 AND onboarding_completed_at IS NULL;`,
  `CREATE TABLE IF NOT EXISTS onboarding_outbox (
    id TEXT PRIMARY KEY NOT NULL,
    seq INTEGER NOT NULL,
    op TEXT NOT NULL,
    payload_json TEXT NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    last_error_code TEXT,
    created_at TEXT NOT NULL
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_onboarding_outbox_seq ON onboarding_outbox (seq);`,
] as const;

export const MIGRATIONS: Record<number, readonly string[]> = {
  1: MIGRATION_V1_STATEMENTS,
  2: MIGRATION_V2_STATEMENTS,
};

// Must exist before any migration-version check runs, so it is created
// outside MIGRATION_V1_STATEMENTS rather than as part of the versioned batch.
export const SCHEMA_MIGRATIONS_TABLE_STATEMENT = `CREATE TABLE IF NOT EXISTS schema_migrations (
    version INTEGER PRIMARY KEY NOT NULL
  );`;
