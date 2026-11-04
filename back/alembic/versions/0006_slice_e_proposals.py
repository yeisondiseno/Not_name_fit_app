"""Slice E — plan proposals (TRD §13.4)."""

from collections.abc import Sequence

from alembic import op

revision: str = "0006_slice_e_proposals"
down_revision: str | None = "0005_slice_d_food"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute(
        """
        CREATE TYPE proposal_status AS ENUM (
          'pending',
          'accepted',
          'dismissed',
          'rejected_invalid',
          'expired'
        )
        """
    )
    op.execute(
        """
        CREATE TABLE plan_proposals (
          id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id              UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
          plan_id              UUID NOT NULL REFERENCES training_plans (id) ON DELETE CASCADE,
          base_plan_version    INTEGER NOT NULL,
          diff                 JSONB NOT NULL,
          reason_key           TEXT NOT NULL,
          reason_params        JSONB NOT NULL DEFAULT '{}'::jsonb,
          status               proposal_status NOT NULL,
          validator_version    TEXT NOT NULL,
          created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
          decided_at           TIMESTAMPTZ,
          decision_client_id   UUID
        )
        """
    )
    op.execute(
        """
        CREATE UNIQUE INDEX uq_plan_proposals_pending
        ON plan_proposals (user_id)
        WHERE status = 'pending'
        """
    )
    op.execute(
        "CREATE INDEX ix_plan_proposals_user_created ON plan_proposals (user_id, created_at DESC)"
    )


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS plan_proposals")
    op.execute("DROP TYPE IF EXISTS proposal_status")
