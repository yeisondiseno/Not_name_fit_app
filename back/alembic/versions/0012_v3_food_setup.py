"""v3 Slice 6 — encrypted food_setups."""

from collections.abc import Sequence

from alembic import op

revision: str = "0012_v3_food_setup"
down_revision: str | None = "0011_v3_plan_reviews_origin"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute(
        """
        CREATE TABLE food_setups (
          user_id               UUID PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
          revision              INTEGER NOT NULL DEFAULT 1,
          food_setup_version    TEXT NOT NULL,
          answers_ciphertext      BYTEA NOT NULL,
          encryption_key_id     TEXT NOT NULL,
          client_updated_at     TIMESTAMPTZ NOT NULL,
          server_updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
          CONSTRAINT ck_food_setups_revision_positive CHECK (revision >= 1)
        )
        """
    )
    op.execute(
        """
        CREATE INDEX ix_food_setups_server_updated
        ON food_setups (server_updated_at)
        """
    )


def downgrade() -> None:
    op.execute("DROP TABLE IF EXISTS food_setups")