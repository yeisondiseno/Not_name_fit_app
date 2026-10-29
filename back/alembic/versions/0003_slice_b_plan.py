"""Slice B — training plans, sessions, exercise logs (TRD v2 §13.1).

Upgrade is additive: new enums, `training_plans`, `plan_sessions`, `exercise_logs`,
and four columns on `workout_logs`. Existing `workout_logs` rows keep
`source = 'free'` via the column default (FR-B08 free-log path).

Downgrade is LOSSY for plan data: it drops `exercise_logs`, `plan_sessions`,
and `training_plans` (all versions, including superseded), and removes the
Slice B columns from `workout_logs` (`plan_session_client_id`, `outcome`,
`band_applied`, `source`). Pre-Slice-B workout log rows themselves are kept.
"""

from collections.abc import Sequence

from alembic import op

revision: str = "0003_slice_b_plan"
down_revision: str | None = "0002_slice_a_onboarding"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # 1. New enum types
    op.execute("CREATE TYPE plan_status AS ENUM ('active', 'superseded')")
    op.execute(
        "CREATE TYPE session_kind AS ENUM "
        "('strength', 'cardio', 'recovery', 'recurring_block', 'deload')"
    )
    op.execute("CREATE TYPE session_outcome AS ENUM ('done', 'adjusted', 'skipped', 'replaced')")
    op.execute("CREATE TYPE workout_source AS ENUM ('free', 'plan', 'recurring')")

    # 2. training_plans
    op.execute(
        """
        CREATE TABLE training_plans (
          id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id            UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
          client_id          UUID NOT NULL,
          version            INT NOT NULL,
          status             plan_status NOT NULL,
          template_version   TEXT NOT NULL,
          generator_version  TEXT NOT NULL,
          inputs_snapshot    JSONB NOT NULL,
          inputs_hash        TEXT NOT NULL,
          output_hash        TEXT NOT NULL,
          mesocycle_weeks    SMALLINT NOT NULL,
          starts_on          DATE NOT NULL,
          ends_on            DATE NOT NULL,
          updated_at         TIMESTAMPTZ NOT NULL,
          server_updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
          created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
          deleted_at         TIMESTAMPTZ
        )
        """
    )
    op.execute(
        "CREATE UNIQUE INDEX uq_training_plans_client ON training_plans (user_id, client_id)"
    )
    op.execute(
        "CREATE UNIQUE INDEX uq_training_plans_active "
        "ON training_plans (user_id) WHERE status = 'active' AND deleted_at IS NULL"
    )
    op.execute(
        "CREATE INDEX ix_training_plans_pull ON training_plans (user_id, server_updated_at)"
    )

    # 3. plan_sessions
    op.execute(
        """
        CREATE TABLE plan_sessions (
          id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          plan_id                 UUID NOT NULL REFERENCES training_plans (id) ON DELETE CASCADE,
          user_id                 UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
          client_id               UUID NOT NULL,
          week_index              SMALLINT NOT NULL,
          day_index               SMALLINT NOT NULL,
          weekday                 SMALLINT NOT NULL,
          scheduled_on            DATE NOT NULL,
          kind                    session_kind NOT NULL,
          name_key                TEXT NOT NULL,
          planned_minutes         SMALLINT NOT NULL,
          exercises               JSONB NOT NULL DEFAULT '[]'::jsonb,
          recurring_activity_id   UUID REFERENCES recurring_activities (id) ON DELETE SET NULL,
          priority                BOOLEAN NOT NULL DEFAULT false,
          moved_from              UUID,
          updated_at              TIMESTAMPTZ NOT NULL,
          server_updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
          created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
          deleted_at              TIMESTAMPTZ,
          CONSTRAINT ck_plan_sessions_weekday CHECK (weekday BETWEEN 1 AND 7)
        )
        """
    )
    op.execute(
        "CREATE UNIQUE INDEX uq_plan_sessions_client ON plan_sessions (user_id, client_id)"
    )
    op.execute(
        "CREATE INDEX ix_plan_sessions_user_scheduled ON plan_sessions (user_id, scheduled_on)"
    )
    op.execute(
        "CREATE INDEX ix_plan_sessions_pull ON plan_sessions (user_id, server_updated_at)"
    )

    # 4. workout_logs — plan columns. Existing rows keep source='free'.
    op.execute(
        """
        ALTER TABLE workout_logs
          ADD COLUMN plan_session_client_id UUID,
          ADD COLUMN outcome                session_outcome,
          ADD COLUMN band_applied           TEXT,
          ADD COLUMN source                 workout_source NOT NULL DEFAULT 'free',
          ADD CONSTRAINT ck_workout_logs_band_applied
            CHECK (band_applied IS NULL OR band_applied IN ('green', 'yellow', 'red'))
        """
    )

    # 5. exercise_logs (optional per-exercise detail, FR-B09)
    op.execute(
        """
        CREATE TABLE exercise_logs (
          id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id                 UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
          client_id               UUID NOT NULL,
          workout_log_client_id   UUID NOT NULL,
          exercise_id             TEXT NOT NULL,
          set_index               SMALLINT NOT NULL,
          load_kg                 NUMERIC(5,1),
          reps                    SMALLINT,
          rir                     SMALLINT,
          updated_at              TIMESTAMPTZ NOT NULL,
          server_updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
          created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
          deleted_at              TIMESTAMPTZ
        )
        """
    )
    op.execute(
        "CREATE UNIQUE INDEX uq_exercise_logs_client ON exercise_logs (user_id, client_id)"
    )
    op.execute(
        "CREATE INDEX ix_exercise_logs_workout "
        "ON exercise_logs (user_id, workout_log_client_id)"
    )


def downgrade() -> None:
    # 5. exercise_logs
    op.execute("DROP TABLE exercise_logs")

    # 4. workout_logs Slice B columns
    op.execute(
        """
        ALTER TABLE workout_logs
          DROP CONSTRAINT ck_workout_logs_band_applied,
          DROP COLUMN source,
          DROP COLUMN band_applied,
          DROP COLUMN outcome,
          DROP COLUMN plan_session_client_id
        """
    )

    # 3, 2. New tables (indexes drop with them)
    op.execute("DROP TABLE plan_sessions")
    op.execute("DROP TABLE training_plans")

    # 1. New enum types
    op.execute("DROP TYPE workout_source")
    op.execute("DROP TYPE session_outcome")
    op.execute("DROP TYPE session_kind")
    op.execute("DROP TYPE plan_status")
