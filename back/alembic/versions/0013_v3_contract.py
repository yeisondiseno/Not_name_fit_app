"""v3 Slice 7 — contract migration (drops v2 mirror columns).

Apply only after ORM + API paths stop reading mirror columns (see `planing/slice-7-exit-status.md`).
Refuses to apply while profile mirrors drift from v3 quantities (TRD §6.8).
No downgrade — restore from backup.

NOT merged to test `head` until `back/app/db/models.py` is updated in the same commit.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0013_v3_contract"
down_revision: str | None = "0012_v3_food_setup"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    bind = op.get_bind()
    result = bind.execute(
        sa.text(
            """
            SELECT COUNT(*) AS n FROM user_profiles
            WHERE
              (weight_kg IS NOT NULL AND weight_value IS NOT NULL AND weight_unit = 'kg'
               AND weight_kg::numeric <> weight_value)
              OR (height_cm IS NOT NULL AND height_value IS NOT NULL AND height_unit = 'cm'
                  AND height_cm <> height_value::integer)
            """
        )
    )
    if int(result.scalar_one()) > 0:
        raise RuntimeError("0013_refused: profile mirror drift — fix dual-write before contract")

    op.execute("ALTER TABLE user_profiles DROP CONSTRAINT IF EXISTS onboarding_variant")
    op.execute("ALTER TABLE user_profiles DROP CONSTRAINT IF EXISTS weight_kg")
    op.execute("ALTER TABLE user_profiles DROP CONSTRAINT IF EXISTS height_cm")

    op.execute(
        """
        ALTER TABLE user_profiles
          DROP COLUMN IF EXISTS weight_kg,
          DROP COLUMN IF EXISTS height_cm,
          DROP COLUMN IF EXISTS equipment,
          DROP COLUMN IF EXISTS onboarding_variant
        """
    )

    op.execute("ALTER TABLE exercise_logs DROP CONSTRAINT IF EXISTS load_kg")
    op.execute("ALTER TABLE exercise_logs DROP COLUMN IF EXISTS load_kg")

    op.execute("ALTER TABLE body_weight_logs DROP CONSTRAINT IF EXISTS body_weight_kg")
    op.execute("ALTER TABLE body_weight_logs DROP COLUMN IF EXISTS weight_kg")


def downgrade() -> None:
    raise RuntimeError("0013_v3_contract has no downgrade — restore from backup")