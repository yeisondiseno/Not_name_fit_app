"""Sleep module — wake time, sunlight, sleep reminders."""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0002_sleep_module"
down_revision: Union[str, None] = "0001_initial"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("user_profiles", sa.Column("desired_wake_time", sa.Time(), nullable=True))
    op.add_column("sleep_logs", sa.Column("saw_sunlight", sa.Boolean(), nullable=True))
    op.add_column(
        "notification_preferences",
        sa.Column("bedtime_reminder_enabled", sa.Boolean(), nullable=False, server_default="false"),
    )
    op.add_column(
        "notification_preferences",
        sa.Column("bedtime_reminder_time", sa.Time(), nullable=True),
    )
    op.add_column(
        "notification_preferences",
        sa.Column("wake_reminder_enabled", sa.Boolean(), nullable=False, server_default="false"),
    )
    op.add_column(
        "notification_preferences",
        sa.Column("wake_reminder_time", sa.Time(), nullable=True),
    )
    op.add_column(
        "notification_preferences",
        sa.Column("night_mode_auto_enabled", sa.Boolean(), nullable=False, server_default="true"),
    )


def downgrade() -> None:
    op.drop_column("notification_preferences", "night_mode_auto_enabled")
    op.drop_column("notification_preferences", "wake_reminder_time")
    op.drop_column("notification_preferences", "wake_reminder_enabled")
    op.drop_column("notification_preferences", "bedtime_reminder_time")
    op.drop_column("notification_preferences", "bedtime_reminder_enabled")
    op.drop_column("sleep_logs", "saw_sunlight")
    op.drop_column("user_profiles", "desired_wake_time")
