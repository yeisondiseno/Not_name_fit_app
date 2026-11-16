"""v3 Slice 3 — walk/complementary/rest logs and plan day_kinds (TRD §6.11).

Adds `complementary` to `session_kind`, `training_plans.walk_level` + `day_kinds`,
and client-writable log tables with composite FKs to `plan_sessions`.
"""

from collections.abc import Sequence

from alembic import op

revision: str = "0009_v3_walk_complementary_rest"
down_revision: str | None = "0008_v3_training_setup_inventory"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # Enum addition must run outside the main migration transaction (PostgreSQL).
    with op.get_context().autocommit_block():
        op.execute("ALTER TYPE session_kind ADD VALUE IF NOT EXISTS 'complementary'")

    op.execute(
        """
        ALTER TABLE training_plans
          ADD COLUMN walk_level SMALLINT NOT NULL DEFAULT 2,
          ADD COLUMN day_kinds JSONB NULL,
          ADD CONSTRAINT ck_training_plans_walk_level
            CHECK (walk_level BETWEEN 1 AND 3)
        """
    )

    op.execute(
        """
        CREATE TABLE walk_logs (
          id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id               UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
          client_id             UUID NOT NULL,
          date                  DATE NOT NULL,
          state                 TEXT NOT NULL,
          input_mode            TEXT,
          minutes               SMALLINT,
          steps                 INTEGER,
          level_applied         SMALLINT,
          plan_session_client_id UUID,
          updated_at            TIMESTAMPTZ NOT NULL,
          server_updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
          created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
          deleted_at            TIMESTAMPTZ,
          CONSTRAINT ck_walk_logs_state
            CHECK (state IN ('done', 'skipped')),
          CONSTRAINT ck_walk_logs_input_mode
            CHECK (input_mode IS NULL OR input_mode IN ('minutes', 'steps')),
          CONSTRAINT ck_walk_logs_level_applied
            CHECK (level_applied IS NULL OR level_applied BETWEEN 1 AND 3),
          CONSTRAINT ck_walk_logs_minutes
            CHECK (minutes IS NULL OR minutes BETWEEN 1 AND 600),
          CONSTRAINT ck_walk_logs_steps
            CHECK (steps IS NULL OR steps BETWEEN 1 AND 60000),
          CONSTRAINT ck_walk_logs_done_shape CHECK (
            (state = 'skipped' AND input_mode IS NULL AND minutes IS NULL
             AND steps IS NULL AND level_applied IS NULL)
            OR (
              state = 'done'
              AND input_mode IN ('minutes', 'steps')
              AND level_applied BETWEEN 1 AND 3
              AND (
                (input_mode = 'minutes' AND minutes IS NOT NULL AND steps IS NULL)
                OR (input_mode = 'steps' AND steps IS NOT NULL AND minutes IS NULL)
              )
            )
          ),
          CONSTRAINT fk_walk_logs_plan_session
            FOREIGN KEY (user_id, plan_session_client_id)
            REFERENCES plan_sessions (user_id, client_id)
            ON DELETE SET NULL
        )
        """
    )
    op.execute(
        "CREATE UNIQUE INDEX uq_walk_logs_client ON walk_logs (user_id, client_id)"
    )
    op.execute(
        "CREATE INDEX ix_walk_logs_user_date ON walk_logs (user_id, date DESC)"
    )
    op.execute("CREATE INDEX ix_walk_logs_pull ON walk_logs (user_id, server_updated_at)")

    op.execute(
        """
        CREATE TABLE complementary_logs (
          id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id               UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
          client_id             UUID NOT NULL,
          date                  DATE NOT NULL,
          state                 TEXT NOT NULL,
          items                 JSONB NOT NULL DEFAULT '[]'::jsonb,
          plan_session_client_id UUID,
          updated_at            TIMESTAMPTZ NOT NULL,
          server_updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
          created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
          deleted_at            TIMESTAMPTZ,
          CONSTRAINT ck_complementary_logs_state
            CHECK (state IN ('done', 'partial', 'skipped')),
          CONSTRAINT fk_complementary_logs_plan_session
            FOREIGN KEY (user_id, plan_session_client_id)
            REFERENCES plan_sessions (user_id, client_id)
            ON DELETE SET NULL
        )
        """
    )
    op.execute(
        "CREATE UNIQUE INDEX uq_complementary_logs_client "
        "ON complementary_logs (user_id, client_id)"
    )
    op.execute(
        "CREATE INDEX ix_complementary_logs_user_date "
        "ON complementary_logs (user_id, date DESC)"
    )
    op.execute(
        "CREATE INDEX ix_complementary_logs_pull "
        "ON complementary_logs (user_id, server_updated_at)"
    )

    op.execute(
        """
        CREATE TABLE rest_logs (
          id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id           UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
          client_id         UUID NOT NULL,
          date              DATE NOT NULL,
          updated_at        TIMESTAMPTZ NOT NULL,
          server_updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
          deleted_at        TIMESTAMPTZ
        )
        """
    )
    op.execute("CREATE UNIQUE INDEX uq_rest_logs_client ON rest_logs (user_id, client_id)")
    op.execute(
        "CREATE UNIQUE INDEX uq_rest_logs_user_date "
        "ON rest_logs (user_id, date) WHERE deleted_at IS NULL"
    )
    op.execute("CREATE INDEX ix_rest_logs_pull ON rest_logs (user_id, server_updated_at)")


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS rest_logs")
    op.execute("DROP TABLE IF EXISTS complementary_logs")
    op.execute("DROP TABLE IF EXISTS walk_logs")
    op.execute(
        """
        ALTER TABLE training_plans
          DROP CONSTRAINT IF EXISTS ck_training_plans_walk_level,
          DROP COLUMN IF EXISTS day_kinds,
          DROP COLUMN IF EXISTS walk_level
        """
    )