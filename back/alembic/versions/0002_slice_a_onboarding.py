"""Slice A — onboarding, health screening, recurring activities (TRD v2 §6.2).

Upgrade is fully transactional (the goal enum is rebuilt, never ALTER TYPE ... ADD VALUE).

Downgrade is LOSSY for `user_profiles.goal`: v2 values collapse onto the v1 enum
(health -> recover_better, performance|build_muscle|recomposition -> perform_more,
fat_loss -> maintain). It also drops all health screenings (encrypted answers) and
recurring activities, and the v2 profile columns.
"""

from collections.abc import Sequence

from alembic import op

revision: str = "0002_slice_a_onboarding"
down_revision: str | None = "0001_initial"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # 1. New enum types
    op.execute("CREATE TYPE training_experience AS ENUM ('novice', 'intermediate', 'advanced')")
    op.execute("CREATE TYPE equipment_access AS ENUM ('full_gym', 'home_dumbbells', 'bodyweight')")
    op.execute(
        "CREATE TYPE activity_kind AS ENUM ('running', 'team_sport', 'crossfit', 'physical_job')"
    )
    op.execute("CREATE TYPE activity_effort AS ENUM ('easy', 'moderate', 'hard')")
    op.execute("CREATE TYPE screening_status AS ENUM ('cleared', 'limited')")
    op.execute("CREATE TYPE clearance_kind AS ENUM ('general', 'obstetric')")

    # 2. Goal enum v2
    op.execute(
        "CREATE TYPE user_goal_v2 AS ENUM "
        "('build_muscle', 'recomposition', 'fat_loss', 'health', 'performance')"
    )
    op.execute("ALTER TABLE user_profiles ALTER COLUMN goal DROP DEFAULT")
    op.execute(
        """
        ALTER TABLE user_profiles ALTER COLUMN goal TYPE user_goal_v2 USING (
          CASE goal::text
            WHEN 'recover_better' THEN 'health'
            WHEN 'perform_more'   THEN 'performance'
            WHEN 'maintain'       THEN 'fat_loss'
          END
        )::user_goal_v2
        """
    )
    op.execute("DROP TYPE user_goal")
    op.execute("ALTER TYPE user_goal_v2 RENAME TO user_goal")
    op.execute("ALTER TABLE user_profiles ALTER COLUMN goal SET DEFAULT 'health'")

    # 3. users.analytics_id
    op.execute("ALTER TABLE users ADD COLUMN analytics_id UUID NOT NULL DEFAULT gen_random_uuid()")
    op.execute("CREATE UNIQUE INDEX uq_users_analytics_id ON users (analytics_id)")

    # 4. user_profiles v2 columns
    op.execute(
        """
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
          ADD CONSTRAINT ck_user_profiles_onboarding_step
            CHECK (onboarding_step BETWEEN 0 AND 8),
          ADD CONSTRAINT ck_user_profiles_onboarding_variant
            CHECK (onboarding_variant IN ('full', 'short')),
          ADD CONSTRAINT ck_user_profiles_weight_kg
            CHECK (weight_kg IS NULL OR weight_kg BETWEEN 30 AND 250),
          ADD CONSTRAINT ck_user_profiles_height_cm
            CHECK (height_cm IS NULL OR height_cm BETWEEN 120 AND 230),
          ADD CONSTRAINT ck_user_profiles_session_minutes
            CHECK (session_minutes IS NULL OR session_minutes IN (30, 45, 60, 75)),
          ADD CONSTRAINT ck_user_profiles_training_weekdays CHECK (
                training_weekdays IS NULL
                OR (cardinality(training_weekdays) BETWEEN 1 AND 7
                    AND training_weekdays <@ ARRAY[1,2,3,4,5,6,7]::SMALLINT[])),
          ADD CONSTRAINT ck_user_profiles_completed_needs_age
            CHECK (onboarding_completed_at IS NULL OR age_confirmed_at IS NOT NULL),
          ADD CONSTRAINT ck_user_profiles_blocked_not_completed
            CHECK (NOT (blocked_at IS NOT NULL AND onboarding_completed_at IS NOT NULL))
        """
    )

    # 5. consents
    op.execute("ALTER TABLE consents ADD COLUMN policy_locale locale_code")
    op.execute(
        "CREATE UNIQUE INDEX uq_consents_user_type_version "
        "ON consents (user_id, type, version) WHERE revoked_at IS NULL"
    )

    # 6. health_screenings (special-category; answers encrypted at application level)
    op.execute(
        """
        CREATE TABLE health_screenings (
          id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id                 UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
          client_id               UUID NOT NULL,
          questionnaire_version   TEXT NOT NULL,
          status                  screening_status NOT NULL,
          answers_ciphertext      BYTEA NOT NULL,
          encryption_key_id       TEXT NOT NULL,
          answered_at             TIMESTAMPTZ NOT NULL,
          clearance_kind          clearance_kind,
          clearance_confirmed_at  TIMESTAMPTZ,
          superseded_at           TIMESTAMPTZ,
          created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
          CONSTRAINT ck_health_screenings_clearance_pair
            CHECK ((clearance_kind IS NULL) = (clearance_confirmed_at IS NULL)),
          CONSTRAINT ck_health_screenings_clearance_only_limited
            CHECK (clearance_confirmed_at IS NULL OR status = 'limited')
        )
        """
    )
    op.execute(
        "CREATE UNIQUE INDEX uq_health_screenings_client "
        "ON health_screenings (user_id, client_id)"
    )
    op.execute(
        "CREATE UNIQUE INDEX uq_health_screenings_current "
        "ON health_screenings (user_id) WHERE superseded_at IS NULL"
    )
    op.execute(
        "CREATE INDEX ix_health_screenings_superseded "
        "ON health_screenings (superseded_at) WHERE superseded_at IS NOT NULL"
    )

    # 7. recurring_activities
    op.execute(
        """
        CREATE TABLE recurring_activities (
          id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id            UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
          client_id          UUID NOT NULL,
          kind               activity_kind NOT NULL,
          weekdays           SMALLINT[] NOT NULL,
          minutes            SMALLINT NOT NULL,
          effort             activity_effort NOT NULL,
          updated_at         TIMESTAMPTZ NOT NULL,
          server_updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
          created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
          deleted_at         TIMESTAMPTZ,
          CONSTRAINT ck_recurring_activities_weekdays CHECK (
            cardinality(weekdays) BETWEEN 1 AND 7
            AND weekdays <@ ARRAY[1,2,3,4,5,6,7]::SMALLINT[]),
          CONSTRAINT ck_recurring_activities_minutes CHECK (minutes BETWEEN 10 AND 720)
        )
        """
    )
    op.execute(
        "CREATE UNIQUE INDEX uq_recurring_activities_client "
        "ON recurring_activities (user_id, client_id)"
    )
    op.execute(
        "CREATE UNIQUE INDEX uq_recurring_activities_kind "
        "ON recurring_activities (user_id, kind) WHERE deleted_at IS NULL"
    )
    op.execute(
        "CREATE INDEX ix_recurring_activities_pull "
        "ON recurring_activities (user_id, server_updated_at)"
    )


def downgrade() -> None:
    # 7, 6. New tables (indexes drop with them)
    op.execute("DROP TABLE recurring_activities")
    op.execute("DROP TABLE health_screenings")

    # 5. consents
    op.execute("DROP INDEX uq_consents_user_type_version")
    op.execute("ALTER TABLE consents DROP COLUMN policy_locale")

    # 4. user_profiles v2 columns
    op.execute(
        """
        ALTER TABLE user_profiles
          DROP CONSTRAINT ck_user_profiles_blocked_not_completed,
          DROP CONSTRAINT ck_user_profiles_completed_needs_age,
          DROP CONSTRAINT ck_user_profiles_training_weekdays,
          DROP CONSTRAINT ck_user_profiles_session_minutes,
          DROP CONSTRAINT ck_user_profiles_height_cm,
          DROP CONSTRAINT ck_user_profiles_weight_kg,
          DROP CONSTRAINT ck_user_profiles_onboarding_variant,
          DROP CONSTRAINT ck_user_profiles_onboarding_step,
          DROP COLUMN weight_tracking_enabled,
          DROP COLUMN training_weekdays,
          DROP COLUMN equipment,
          DROP COLUMN session_minutes,
          DROP COLUMN training_experience,
          DROP COLUMN height_cm,
          DROP COLUMN weight_kg,
          DROP COLUMN blocked_at,
          DROP COLUMN age_confirmed_at,
          DROP COLUMN onboarding_variant,
          DROP COLUMN onboarding_completed_at,
          DROP COLUMN onboarding_step
        """
    )

    # 3. users.analytics_id
    op.execute("DROP INDEX uq_users_analytics_id")
    op.execute("ALTER TABLE users DROP COLUMN analytics_id")

    # 2. Goal enum back to v1 (lossy, see module docstring)
    op.execute("CREATE TYPE user_goal_v1 AS ENUM ('recover_better', 'perform_more', 'maintain')")
    op.execute("ALTER TABLE user_profiles ALTER COLUMN goal DROP DEFAULT")
    op.execute(
        """
        ALTER TABLE user_profiles ALTER COLUMN goal TYPE user_goal_v1 USING (
          CASE goal::text
            WHEN 'health'        THEN 'recover_better'
            WHEN 'performance'   THEN 'perform_more'
            WHEN 'build_muscle'  THEN 'perform_more'
            WHEN 'recomposition' THEN 'perform_more'
            WHEN 'fat_loss'      THEN 'maintain'
          END
        )::user_goal_v1
        """
    )
    op.execute("DROP TYPE user_goal")
    op.execute("ALTER TYPE user_goal_v1 RENAME TO user_goal")
    op.execute("ALTER TABLE user_profiles ALTER COLUMN goal SET DEFAULT 'recover_better'")

    # 1. New enum types
    op.execute("DROP TYPE clearance_kind")
    op.execute("DROP TYPE screening_status")
    op.execute("DROP TYPE activity_effort")
    op.execute("DROP TYPE activity_kind")
    op.execute("DROP TYPE equipment_access")
    op.execute("DROP TYPE training_experience")
