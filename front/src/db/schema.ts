/**
 * Local SQLite schema.
 * Structured for future WatermelonDB migration — table/column names mirror back-schema.md.
 */
export const DB_NAME = "not_name_fit.db";
export const SCHEMA_VERSION = 14;

export const MIGRATION_V1_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY NOT NULL,
    client_id TEXT NOT NULL UNIQUE,
    identifier TEXT,
    goal TEXT NOT NULL DEFAULT 'performance',
    training_days_per_week INTEGER NOT NULL DEFAULT 4,
    target_sleep_hours REAL NOT NULL DEFAULT 7,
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

export const MIGRATION_V3_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS training_plans (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL,
    client_id TEXT NOT NULL,
    version INTEGER NOT NULL,
    status TEXT NOT NULL,
    template_version TEXT NOT NULL,
    generator_version TEXT NOT NULL,
    inputs_snapshot TEXT NOT NULL,
    inputs_hash TEXT NOT NULL,
    output_hash TEXT NOT NULL,
    mesocycle_weeks INTEGER NOT NULL,
    starts_on TEXT NOT NULL,
    ends_on TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_training_plans_client ON training_plans (user_id, client_id);`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_training_plans_active ON training_plans (user_id) WHERE status = 'active' AND deleted_at IS NULL;`,
  `CREATE TABLE IF NOT EXISTS plan_sessions (
    id TEXT PRIMARY KEY NOT NULL,
    plan_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    client_id TEXT NOT NULL,
    week_index INTEGER NOT NULL,
    day_index INTEGER NOT NULL,
    weekday INTEGER NOT NULL CHECK (weekday BETWEEN 1 AND 7),
    scheduled_on TEXT NOT NULL,
    kind TEXT NOT NULL,
    name_key TEXT NOT NULL,
    planned_minutes INTEGER NOT NULL,
    exercises TEXT NOT NULL DEFAULT '[]',
    recurring_activity_id TEXT,
    priority INTEGER NOT NULL DEFAULT 0,
    moved_from TEXT,
    updated_at TEXT NOT NULL,
    deleted_at TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (plan_id) REFERENCES training_plans(id)
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_plan_sessions_client ON plan_sessions (user_id, client_id);`,
  `CREATE INDEX IF NOT EXISTS ix_plan_sessions_user_scheduled ON plan_sessions (user_id, scheduled_on);`,
  `CREATE TABLE IF NOT EXISTS exercise_logs (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL,
    client_id TEXT NOT NULL,
    workout_log_client_id TEXT NOT NULL,
    exercise_id TEXT NOT NULL,
    set_index INTEGER NOT NULL,
    load_kg REAL,
    reps INTEGER,
    rir INTEGER,
    updated_at TEXT NOT NULL,
    deleted_at TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_exercise_logs_client ON exercise_logs (user_id, client_id);`,
  `CREATE INDEX IF NOT EXISTS ix_exercise_logs_workout ON exercise_logs (user_id, workout_log_client_id);`,
  `ALTER TABLE workout_logs ADD COLUMN plan_session_client_id TEXT;`,
  `ALTER TABLE workout_logs ADD COLUMN outcome TEXT;`,
  `ALTER TABLE workout_logs ADD COLUMN band_applied TEXT CHECK (band_applied IS NULL OR band_applied IN ('green', 'yellow', 'red'));`,
  `ALTER TABLE workout_logs ADD COLUMN source TEXT NOT NULL DEFAULT 'free';`,
  `DROP INDEX IF EXISTS uq_workout_logs_day;`,
] as const;

/** Slice C — pain areas + check-in pain flag. Notification prefs remain server-only. */
export const MIGRATION_V4_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS pain_areas (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL,
    client_id TEXT NOT NULL,
    area_ciphertext BLOB NOT NULL,
    encryption_key_id TEXT NOT NULL,
    reported_on TEXT NOT NULL,
    cleared_on TEXT,
    evaluation_prompted_at TEXT,
    updated_at TEXT NOT NULL,
    server_updated_at TEXT,
    created_at TEXT NOT NULL,
    deleted_at TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_pain_areas_client ON pain_areas (user_id, client_id);`,
  `CREATE INDEX IF NOT EXISTS ix_pain_areas_pull ON pain_areas (user_id, server_updated_at);`,
  `ALTER TABLE daily_checkins ADD COLUMN pain_reported INTEGER NOT NULL DEFAULT 0;`,
] as const;

/** Slice D — body weight sync + profile guardrail columns (mirror server `user_profiles`). */
export const MIGRATION_V5_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS body_weight_logs (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL,
    client_id TEXT NOT NULL,
    measured_on TEXT NOT NULL,
    weight_kg REAL NOT NULL CHECK (weight_kg BETWEEN 30 AND 250),
    updated_at TEXT NOT NULL,
    server_updated_at TEXT,
    created_at TEXT NOT NULL,
    deleted_at TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_body_weight_logs_client ON body_weight_logs (user_id, client_id);`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_body_weight_logs_day ON body_weight_logs (user_id, measured_on) WHERE deleted_at IS NULL;`,
  `CREATE INDEX IF NOT EXISTS ix_body_weight_logs_pull ON body_weight_logs (user_id, server_updated_at);`,
  `ALTER TABLE users ADD COLUMN weight_tracking_locked_at TEXT;`,
  `ALTER TABLE users ADD COLUMN guardrail_reason_ciphertext BLOB;`,
  `ALTER TABLE users ADD COLUMN guardrail_reason_encryption_key_id TEXT;`,
] as const;

/** Slice E — coach plan proposals (server-generated; cached locally for offline UI). */
export const MIGRATION_V6_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS plan_proposals (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL,
    plan_id TEXT NOT NULL,
    base_plan_version INTEGER NOT NULL,
    diff_json TEXT NOT NULL,
    reason_key TEXT NOT NULL,
    reason_params_json TEXT NOT NULL DEFAULT '{}',
    status TEXT NOT NULL CHECK (status IN (
      'pending', 'accepted', 'dismissed', 'rejected_invalid', 'expired'
    )),
    validator_version TEXT NOT NULL,
    created_at TEXT NOT NULL,
    decided_at TEXT,
    decision_client_id TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (plan_id) REFERENCES training_plans(id)
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_plan_proposals_pending ON plan_proposals (user_id) WHERE status = 'pending';`,
  `CREATE INDEX IF NOT EXISTS ix_plan_proposals_user_created ON plan_proposals (user_id, created_at);`,
] as const;

/** v3 Slice 1 — marker row only; v3 quantities stay in `profile_json` until later slices. */
export const MIGRATION_V7_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS slice_meta (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );`,
  `INSERT OR IGNORE INTO slice_meta (key, value) VALUES ('v3_onboarding_minimal', '1');`,
] as const;

/** v3 Slice 2 — setup pointers and equipment inventory cache (TRD §9.8). */
export const MIGRATION_V8_STATEMENTS = [
  `ALTER TABLE users ADD COLUMN training_setup_step INTEGER NOT NULL DEFAULT 0;`,
  `ALTER TABLE users ADD COLUMN training_setup_completed_at TEXT;`,
  `ALTER TABLE users ADD COLUMN food_setup_step INTEGER NOT NULL DEFAULT 0;`,
  `ALTER TABLE users ADD COLUMN food_setup_completed_at TEXT;`,
  `ALTER TABLE users ADD COLUMN sleep_setup_step INTEGER NOT NULL DEFAULT 0;`,
  `ALTER TABLE users ADD COLUMN sleep_setup_completed_at TEXT;`,
  `CREATE TABLE IF NOT EXISTS equipment_inventory (
    user_id TEXT PRIMARY KEY NOT NULL,
    place TEXT NOT NULL,
    package TEXT,
    items_json TEXT NOT NULL,
    revision INTEGER NOT NULL DEFAULT 0,
    hash TEXT,
    weights_known INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );`,
  `INSERT OR IGNORE INTO slice_meta (key, value) VALUES ('v3_training_setup', '1');`,
] as const;

/** v3 Slice 3 — routine logs and plan walk fields. */
export const MIGRATION_V9_STATEMENTS = [
  `ALTER TABLE training_plans ADD COLUMN walk_level INTEGER NOT NULL DEFAULT 2;`,
  `ALTER TABLE training_plans ADD COLUMN day_kinds_json TEXT;`,
  `CREATE TABLE IF NOT EXISTS walk_logs (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL,
    client_id TEXT NOT NULL,
    date TEXT NOT NULL,
    state TEXT NOT NULL CHECK (state IN ('done', 'skipped')),
    input_mode TEXT CHECK (input_mode IS NULL OR input_mode IN ('minutes', 'steps')),
    minutes INTEGER,
    steps INTEGER,
    level_applied INTEGER,
    plan_session_client_id TEXT,
    updated_at TEXT NOT NULL,
    server_updated_at TEXT,
    deleted_at TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_walk_logs_client ON walk_logs (user_id, client_id);`,
  `CREATE INDEX IF NOT EXISTS ix_walk_logs_user_date ON walk_logs (user_id, date);`,
  `CREATE TABLE IF NOT EXISTS complementary_logs (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL,
    client_id TEXT NOT NULL,
    date TEXT NOT NULL,
    state TEXT NOT NULL CHECK (state IN ('done', 'partial', 'skipped')),
    items_json TEXT NOT NULL DEFAULT '[]',
    plan_session_client_id TEXT,
    updated_at TEXT NOT NULL,
    server_updated_at TEXT,
    deleted_at TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_complementary_logs_client ON complementary_logs (user_id, client_id);`,
  `CREATE TABLE IF NOT EXISTS rest_logs (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL,
    client_id TEXT NOT NULL,
    date TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    server_updated_at TEXT,
    deleted_at TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_rest_logs_client ON rest_logs (user_id, client_id);`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_rest_logs_day ON rest_logs (user_id, date) WHERE deleted_at IS NULL;`,
  `INSERT OR IGNORE INTO slice_meta (key, value) VALUES ('v3_today_routine', 'schema');`,
] as const;

/** v3 Slice 4 — per-set logs, workout session fields, resumable drafts (local only). */
export const MIGRATION_V10_STATEMENTS = [
  `ALTER TABLE exercise_logs ADD COLUMN exercise_order INTEGER;`,
  `ALTER TABLE exercise_logs ADD COLUMN set_type TEXT;`,
  `ALTER TABLE exercise_logs ADD COLUMN load_kind TEXT;`,
  `ALTER TABLE exercise_logs ADD COLUMN load_value REAL;`,
  `ALTER TABLE exercise_logs ADD COLUMN load_unit TEXT;`,
  `ALTER TABLE exercise_logs ADD COLUMN band_level TEXT;`,
  `ALTER TABLE exercise_logs ADD COLUMN seconds INTEGER;`,
  `ALTER TABLE exercise_logs ADD COLUMN set_state TEXT;`,
  `ALTER TABLE exercise_logs ADD COLUMN pain_flag INTEGER NOT NULL DEFAULT 0;`,
  `ALTER TABLE exercise_logs ADD COLUMN pain_area_client_id TEXT;`,
  `ALTER TABLE exercise_logs ADD COLUMN rest_seconds INTEGER;`,
  `ALTER TABLE exercise_logs ADD COLUMN substituted_for_exercise_id TEXT;`,
  `ALTER TABLE exercise_logs ADD COLUMN substitution_reason TEXT;`,
  `ALTER TABLE workout_logs ADD COLUMN session_type TEXT;`,
  `ALTER TABLE workout_logs ADD COLUMN place TEXT;`,
  `ALTER TABLE workout_logs ADD COLUMN sets_done INTEGER;`,
  `ALTER TABLE workout_logs ADD COLUMN sets_planned INTEGER;`,
  `ALTER TABLE workout_logs ADD COLUMN substitution_count INTEGER NOT NULL DEFAULT 0;`,
  `CREATE TABLE IF NOT EXISTS session_drafts (
    user_id TEXT NOT NULL,
    plan_session_client_id TEXT NOT NULL,
    workout_log_client_id TEXT,
    logical_date TEXT NOT NULL,
    draft_json TEXT NOT NULL,
    started_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (user_id, plan_session_client_id),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );`,
  `INSERT OR IGNORE INTO slice_meta (key, value) VALUES ('v3_guided_session', 'schema');`,
] as const;

/** v3 Slice 5 — plan reviews cache + system proposal origin (TRD §6.12). */
export const MIGRATION_V11_STATEMENTS = [
  `ALTER TABLE plan_proposals ADD COLUMN origin TEXT NOT NULL DEFAULT 'coach';`,
  `ALTER TABLE plan_proposals ADD COLUMN review_id TEXT;`,
  `CREATE TABLE IF NOT EXISTS plan_reviews (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL,
    client_id TEXT NOT NULL,
    plan_id TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('week2', 'closing')),
    function_version TEXT NOT NULL,
    decision_code TEXT NOT NULL,
    inputs_summary_json TEXT NOT NULL,
    proposal_id TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_plan_reviews_client ON plan_reviews (user_id, client_id);`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_plan_reviews_plan_kind ON plan_reviews (user_id, plan_id, kind);`,
  `INSERT OR IGNORE INTO slice_meta (key, value) VALUES ('v3_mesocycle_closing', 'schema');`,
] as const;

/** v3 Slice 6 — Food/Sleep setup flags marker. */
export const MIGRATION_V12_STATEMENTS = [
  `INSERT OR IGNORE INTO slice_meta (key, value) VALUES ('v3_food_setup', 'schema');`,
  `INSERT OR IGNORE INTO slice_meta (key, value) VALUES ('v3_sleep_setup', 'schema');`,
] as const;

/** Sleep schedule (investigation/08 §13): nightly bed/wake times, wake anchor, reminders, 7–9 h target. */
export const MIGRATION_V13_STATEMENTS = [
  `ALTER TABLE sleep_logs ADD COLUMN bed_time TEXT;`,
  `ALTER TABLE sleep_logs ADD COLUMN wake_time TEXT;`,
  `ALTER TABLE users ADD COLUMN sleep_wake_time TEXT;`,
  `ALTER TABLE users ADD COLUMN wind_down_lead_min INTEGER;`,
  `ALTER TABLE users ADD COLUMN wake_alarm_saved_at TEXT;`,
  `UPDATE users SET target_sleep_hours = MIN(MAX(target_sleep_hours, 7), 9);`,
] as const;

/** Meal log (planing/nutrition-flow-coaching.md §2.2). Local only for now. */
export const MIGRATION_V14_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS meal_logs (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL,
    client_id TEXT NOT NULL,
    date TEXT NOT NULL,
    slot TEXT NOT NULL,
    outcome TEXT NOT NULL,
    recipe_id TEXT,
    ingredient_codes TEXT,
    plate_match INTEGER,
    catalog_version TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_meal_logs_slot ON meal_logs (user_id, date, slot) WHERE deleted_at IS NULL;`,
  `ALTER TABLE nutrition_checkins ADD COLUMN adherence_source TEXT;`,
] as const;

export const MIGRATIONS: Record<number, readonly string[]> = {
  1: MIGRATION_V1_STATEMENTS,
  2: MIGRATION_V2_STATEMENTS,
  3: MIGRATION_V3_STATEMENTS,
  4: MIGRATION_V4_STATEMENTS,
  5: MIGRATION_V5_STATEMENTS,
  6: MIGRATION_V6_STATEMENTS,
  7: MIGRATION_V7_STATEMENTS,
  8: MIGRATION_V8_STATEMENTS,
  9: MIGRATION_V9_STATEMENTS,
  10: MIGRATION_V10_STATEMENTS,
  11: MIGRATION_V11_STATEMENTS,
  12: MIGRATION_V12_STATEMENTS,
  13: MIGRATION_V13_STATEMENTS,
  14: MIGRATION_V14_STATEMENTS,
};

// Must exist before any migration-version check runs, so it is created
// outside MIGRATION_V1_STATEMENTS rather than as part of the versioned batch.
export const SCHEMA_MIGRATIONS_TABLE_STATEMENT = `CREATE TABLE IF NOT EXISTS schema_migrations (
    version INTEGER PRIMARY KEY NOT NULL
  );`;
