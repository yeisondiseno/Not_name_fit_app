"""Sleep: nightly bed/wake times and a 7–9 h target (investigation/08 §13).

- `sleep_logs.bed_time` / `wake_time`: nullable, so older clients keep syncing.
- `user_profiles.target_sleep_hours`: existing values are clamped into 7–9 h
  (the evidence floor is 7 h; the old setup could save 3–14 h of time in bed).
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0014_sleep_schedule_times"
down_revision: str | None = "0013_v3_contract"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("sleep_logs", sa.Column("bed_time", sa.Time(), nullable=True))
    op.add_column("sleep_logs", sa.Column("wake_time", sa.Time(), nullable=True))
    op.execute(
        """
        UPDATE user_profiles
        SET target_sleep_hours = LEAST(GREATEST(target_sleep_hours, 7.0), 9.0)
        WHERE target_sleep_hours < 7.0 OR target_sleep_hours > 9.0
        """
    )


def downgrade() -> None:
    # The clamped targets are not restored: the old values were below the evidence floor.
    op.drop_column("sleep_logs", "wake_time")
    op.drop_column("sleep_logs", "bed_time")
