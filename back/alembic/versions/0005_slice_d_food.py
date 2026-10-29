"""Slice D — body weight sync and weight-tracking guardrails (TRD §13.3)."""

from collections.abc import Sequence

from alembic import op

revision: str = "0005_slice_d_food"
down_revision: str | None = "0004_slice_c_today"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute(
        """
        ALTER TABLE user_profiles
        ADD COLUMN weight_tracking_locked_at TIMESTAMPTZ,
        ADD COLUMN guardrail_reason_ciphertext BYTEA,
        ADD COLUMN guardrail_reason_encryption_key_id TEXT
        """
    )
    op.execute(
        """
        ALTER TABLE user_profiles
        ADD CONSTRAINT guardrail_envelope CHECK (
          (guardrail_reason_ciphertext IS NULL)
          = (guardrail_reason_encryption_key_id IS NULL)
        )
        """
    )
    op.execute(
        """
        CREATE TABLE body_weight_logs (
          id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id           UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
          client_id         UUID NOT NULL,
          measured_on       DATE NOT NULL,
          weight_kg         NUMERIC(4, 1) NOT NULL,
          updated_at        TIMESTAMPTZ NOT NULL,
          server_updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
          deleted_at        TIMESTAMPTZ,
          CONSTRAINT body_weight_kg CHECK (weight_kg BETWEEN 30 AND 250)
        )
        """
    )
    op.execute(
        "CREATE UNIQUE INDEX uq_body_weight_logs_client ON body_weight_logs (user_id, client_id)"
    )
    op.execute(
        """
        CREATE UNIQUE INDEX uq_body_weight_logs_day
        ON body_weight_logs (user_id, measured_on)
        WHERE deleted_at IS NULL
        """
    )
    op.execute(
        "CREATE INDEX ix_body_weight_logs_pull ON body_weight_logs (user_id, server_updated_at)"
    )


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS body_weight_logs")
    op.execute(
        """
        ALTER TABLE user_profiles
        DROP CONSTRAINT IF EXISTS guardrail_envelope,
        DROP COLUMN IF EXISTS guardrail_reason_encryption_key_id,
        DROP COLUMN IF EXISTS guardrail_reason_ciphertext,
        DROP COLUMN IF EXISTS weight_tracking_locked_at
        """
    )
