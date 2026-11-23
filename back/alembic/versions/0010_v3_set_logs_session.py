"""v3 Slice 4 — per-set exercise_logs columns and workout_logs session fields (TRD §6.11).

Depends on 0010a (`partial` on session_outcome) but does not reference that enum value in SQL here.
"""

from collections.abc import Sequence

from alembic import op

revision: str = "0010_v3_set_logs_session"
down_revision: str | None = "0010a_v3_session_outcome_partial"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute("CREATE TYPE set_type AS ENUM ('approach', 'probe', 'working')")
    op.execute("CREATE TYPE set_state AS ENUM ('done', 'skipped', 'couldnt')")
    op.execute("CREATE TYPE load_kind AS ENUM ('weight', 'bodyweight', 'band')")
    op.execute("CREATE TYPE band_level AS ENUM ('light', 'medium', 'heavy')")
    op.execute(
        "CREATE TYPE substitution_reason AS ENUM ('pain', 'equipment', 'cannot', 'dislike')"
    )
    op.execute(
        "CREATE TYPE session_type AS ENUM ('normal', 'deload', 'yellow', 'red', 'minimal', 'limited')"
    )

    op.execute(
        """
        ALTER TABLE exercise_logs
          ADD COLUMN exercise_order SMALLINT NULL,
          ADD COLUMN set_type set_type NULL,
          ADD COLUMN load_kind load_kind NULL,
          ADD COLUMN load_value NUMERIC(6,1) NULL,
          ADD COLUMN load_unit weight_unit NULL,
          ADD COLUMN band_level band_level NULL,
          ADD COLUMN seconds SMALLINT NULL,
          ADD COLUMN state set_state NULL,
          ADD COLUMN pain_flag BOOLEAN NOT NULL DEFAULT false,
          ADD COLUMN pain_area_client_id UUID NULL,
          ADD COLUMN rest_seconds SMALLINT NULL,
          ADD COLUMN substituted_for_exercise_id TEXT NULL,
          ADD COLUMN substitution_reason substitution_reason NULL
        """
    )

    op.execute(
        """
        ALTER TABLE exercise_logs
          ADD CONSTRAINT ck_exercise_logs_load_weight
            CHECK (
              load_kind IS DISTINCT FROM 'weight'
              OR (load_value IS NOT NULL AND load_unit IS NOT NULL)
            ),
          ADD CONSTRAINT ck_exercise_logs_load_band
            CHECK (
              load_kind IS DISTINCT FROM 'band'
              OR band_level IS NOT NULL
            ),
          ADD CONSTRAINT ck_exercise_logs_done_shape
            CHECK (
              state IS DISTINCT FROM 'done'
              OR ((reps IS NOT NULL) <> (seconds IS NOT NULL))
            ),
          ADD CONSTRAINT ck_exercise_logs_pain_area
            CHECK (
              (pain_area_client_id IS NULL) OR (pain_flag = true)
            ),
          ADD CONSTRAINT ck_exercise_logs_substitution
            CHECK (
              (substituted_for_exercise_id IS NULL)
              = (substitution_reason IS NULL)
            ),
          ADD CONSTRAINT ck_exercise_logs_rir
            CHECK (rir IS NULL OR (rir BETWEEN 0 AND 6)),
          ADD CONSTRAINT ck_exercise_logs_rest_seconds
            CHECK (rest_seconds IS NULL OR (rest_seconds BETWEEN 0 AND 1800))
        """
    )

    op.execute(
        """
        ALTER TABLE exercise_logs
          ADD CONSTRAINT fk_exercise_logs_pain_area
            FOREIGN KEY (user_id, pain_area_client_id)
            REFERENCES pain_areas (user_id, client_id)
            ON DELETE SET NULL
        """
    )

    op.execute(
        """
        CREATE INDEX ix_exercise_logs_user_exercise_pull
          ON exercise_logs (user_id, exercise_id, server_updated_at)
        """
    )

    op.execute(
        """
        ALTER TABLE workout_logs
          ADD COLUMN session_type session_type NULL,
          ADD COLUMN place training_place NULL,
          ADD COLUMN sets_done SMALLINT NULL,
          ADD COLUMN sets_planned SMALLINT NULL,
          ADD COLUMN substitution_count SMALLINT NOT NULL DEFAULT 0
        """
    )

    op.execute(
        """
        ALTER TABLE workout_logs
          ADD CONSTRAINT ck_workout_logs_sets_counts
            CHECK (
              (sets_done IS NULL AND sets_planned IS NULL)
              OR (sets_done IS NOT NULL AND sets_planned IS NOT NULL)
            )
        """
    )


def downgrade() -> None:
    op.execute(
        """
        ALTER TABLE workout_logs
          DROP CONSTRAINT IF EXISTS ck_workout_logs_sets_counts,
          DROP COLUMN IF EXISTS substitution_count,
          DROP COLUMN IF EXISTS sets_planned,
          DROP COLUMN IF EXISTS sets_done,
          DROP COLUMN IF EXISTS place,
          DROP COLUMN IF EXISTS session_type
        """
    )
    op.execute("DROP INDEX IF EXISTS ix_exercise_logs_user_exercise_pull")
    op.execute(
        """
        ALTER TABLE exercise_logs
          DROP CONSTRAINT IF EXISTS fk_exercise_logs_pain_area,
          DROP CONSTRAINT IF EXISTS ck_exercise_logs_rest_seconds,
          DROP CONSTRAINT IF EXISTS ck_exercise_logs_rir,
          DROP CONSTRAINT IF EXISTS ck_exercise_logs_substitution,
          DROP CONSTRAINT IF EXISTS ck_exercise_logs_pain_area,
          DROP CONSTRAINT IF EXISTS ck_exercise_logs_done_shape,
          DROP CONSTRAINT IF EXISTS ck_exercise_logs_load_band,
          DROP CONSTRAINT IF EXISTS ck_exercise_logs_load_weight,
          DROP COLUMN IF EXISTS substitution_reason,
          DROP COLUMN IF EXISTS substituted_for_exercise_id,
          DROP COLUMN IF EXISTS rest_seconds,
          DROP COLUMN IF EXISTS pain_area_client_id,
          DROP COLUMN IF EXISTS pain_flag,
          DROP COLUMN IF EXISTS state,
          DROP COLUMN IF EXISTS seconds,
          DROP COLUMN IF EXISTS band_level,
          DROP COLUMN IF EXISTS load_unit,
          DROP COLUMN IF EXISTS load_value,
          DROP COLUMN IF EXISTS load_kind,
          DROP COLUMN IF EXISTS set_type,
          DROP COLUMN IF EXISTS exercise_order
        """
    )
    op.execute("DROP TYPE IF EXISTS session_type")
    op.execute("DROP TYPE IF EXISTS substitution_reason")
    op.execute("DROP TYPE IF EXISTS band_level")
    op.execute("DROP TYPE IF EXISTS load_kind")
    op.execute("DROP TYPE IF EXISTS set_state")
    op.execute("DROP TYPE IF EXISTS set_type")