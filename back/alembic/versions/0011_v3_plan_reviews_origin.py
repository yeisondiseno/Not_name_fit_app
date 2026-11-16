"""v3 Slice 5 — plan reviews, proposal origins, plan columns."""

from collections.abc import Sequence

from alembic import op

revision: str = "0011_v3_plan_reviews_origin"
down_revision: str | None = "0010_v3_set_logs_session"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute(
        """
        CREATE TYPE review_kind AS ENUM ('week2', 'closing')
        """
    )
    op.execute(
        """
        CREATE TYPE review_decision AS ENUM (
          'keep_repeat_insufficient_data',
          'keep_progress',
          'add_sets_stalled',
          'raise_load_or_effort',
          'cut_volume_or_deload',
          'replace_exercise',
          'reduce_days_or_minutes',
          'add_day',
          'reactive_deload',
          'swap_for_pain'
        )
        """
    )
    op.execute(
        """
        CREATE TYPE proposal_origin AS ENUM (
          'coach',
          'system_closing',
          'system_review',
          'system_place_change'
        )
        """
    )

    op.execute(
        """
        ALTER TABLE training_plans
          ADD COLUMN place training_place,
          ADD COLUMN mesocycle_index SMALLINT NOT NULL DEFAULT 1
        """
    )
    op.execute(
        """
        CREATE UNIQUE INDEX IF NOT EXISTS uq_training_plans_user_version
        ON training_plans (user_id, version)
        """
    )
    op.execute(
        """
        CREATE UNIQUE INDEX uq_training_plans_user_id
        ON training_plans (user_id, id)
        """
    )

    op.execute(
        """
        CREATE TABLE plan_reviews (
          id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id                 UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
          client_id               UUID NOT NULL,
          plan_id                 UUID NOT NULL,
          kind                    review_kind NOT NULL,
          function_version        TEXT NOT NULL,
          decision_code           review_decision NOT NULL,
          inputs_summary          JSONB NOT NULL DEFAULT '{}'::jsonb,
          proposal_id             UUID NULL,
          handoff_required        BOOLEAN NOT NULL DEFAULT false,
          handoff_reasons         TEXT[] NOT NULL DEFAULT '{}',
          server_decision_code    review_decision NULL,
          server_verified_at      TIMESTAMPTZ NULL,
          created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
          CONSTRAINT fk_plan_reviews_plan
            FOREIGN KEY (user_id, plan_id)
            REFERENCES training_plans (user_id, id)
            ON DELETE CASCADE
        )
        """
    )
    op.execute(
        "CREATE UNIQUE INDEX uq_plan_reviews_client ON plan_reviews (user_id, client_id)"
    )
    op.execute(
        """
        CREATE UNIQUE INDEX uq_plan_reviews_plan_kind
        ON plan_reviews (user_id, plan_id, kind)
        """
    )
    op.execute(
        """
        CREATE UNIQUE INDEX uq_plan_reviews_user_id
        ON plan_reviews (user_id, id)
        """
    )

    op.execute(
        """
        ALTER TABLE plan_proposals
          ADD COLUMN origin proposal_origin NOT NULL DEFAULT 'coach',
          ADD COLUMN review_id UUID NULL,
          ADD COLUMN client_id UUID
        """
    )
    op.execute(
        """
        UPDATE plan_proposals
        SET client_id = gen_random_uuid()
        WHERE client_id IS NULL
        """
    )
    op.execute("ALTER TABLE plan_proposals ALTER COLUMN client_id SET NOT NULL")
    op.execute(
        """
        CREATE UNIQUE INDEX uq_plan_proposals_client
        ON plan_proposals (user_id, client_id)
        """
    )
    op.execute(
        """
        CREATE UNIQUE INDEX uq_plan_proposals_pending_coach
        ON plan_proposals (user_id)
        WHERE status = 'pending' AND origin = 'coach'
        """
    )
    op.execute("DROP INDEX IF EXISTS uq_plan_proposals_pending")
    op.execute(
        """
        CREATE UNIQUE INDEX uq_plan_proposals_pending_origin
        ON plan_proposals (user_id, origin)
        WHERE status = 'pending' AND origin <> 'coach'
        """
    )
    op.execute(
        """
        ALTER TABLE plan_proposals
          ADD CONSTRAINT fk_plan_proposals_review
          FOREIGN KEY (user_id, review_id)
          REFERENCES plan_reviews (user_id, id)
          ON DELETE SET NULL
        """
    )


def downgrade() -> None:
    op.execute("ALTER TABLE plan_proposals DROP CONSTRAINT IF EXISTS fk_plan_proposals_review")
    op.execute("DROP INDEX IF EXISTS uq_plan_proposals_pending_origin")
    op.execute(
        """
        CREATE UNIQUE INDEX uq_plan_proposals_pending
        ON plan_proposals (user_id)
        WHERE status = 'pending'
        """
    )
    op.execute("DROP INDEX IF EXISTS uq_plan_proposals_pending_coach")
    op.execute("DROP INDEX IF EXISTS uq_plan_proposals_client")
    op.execute("ALTER TABLE plan_proposals DROP COLUMN IF EXISTS client_id")
    op.execute("ALTER TABLE plan_proposals DROP COLUMN IF EXISTS review_id")
    op.execute("ALTER TABLE plan_proposals DROP COLUMN IF EXISTS origin")

    op.execute("DROP TABLE IF EXISTS plan_reviews")

    op.execute("DROP INDEX IF EXISTS uq_training_plans_user_id")
    op.execute("DROP INDEX IF EXISTS uq_training_plans_user_version")
    op.execute(
        """
        ALTER TABLE training_plans
          DROP COLUMN IF EXISTS mesocycle_index,
          DROP COLUMN IF EXISTS place
        """
    )

    op.execute("DROP TYPE IF EXISTS proposal_origin")
    op.execute("DROP TYPE IF EXISTS review_decision")
    op.execute("DROP TYPE IF EXISTS review_kind")