"""Initial schema — mirrors app.db.models (Step 40)."""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "0001_initial"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute('CREATE EXTENSION IF NOT EXISTS "pgcrypto"')

    identifier_type = postgresql.ENUM("email", "phone", name="identifier_type", create_type=False)
    user_status = postgresql.ENUM("pending", "active", "deleted", name="user_status", create_type=False)
    verification_purpose = postgresql.ENUM(
        "register", "login", name="verification_purpose", create_type=False
    )
    consent_type = postgresql.ENUM(
        "health_data", "terms", "privacy", name="consent_type", create_type=False
    )
    user_goal = postgresql.ENUM(
        "recover_better", "perform_more", "maintain", name="user_goal", create_type=False
    )
    biological_sex = postgresql.ENUM(
        "male", "female", "other", "unspecified", name="biological_sex", create_type=False
    )
    locale_code = postgresql.ENUM("es", "en", name="locale_code", create_type=False)
    workout_type = postgresql.ENUM(
        "strength", "cardio", "sport", "other", name="workout_type", create_type=False
    )
    recovery_band = postgresql.ENUM("green", "yellow", "red", name="recovery_band", create_type=False)
    confidence_level = postgresql.ENUM(
        "high", "medium", "low", name="confidence_level", create_type=False
    )
    ruleset_status = postgresql.ENUM(
        "draft", "active", "archived", name="ruleset_status", create_type=False
    )
    push_platform = postgresql.ENUM("android", "ios", name="push_platform", create_type=False)
    coach_role = postgresql.ENUM("user", "assistant", "system", name="coach_role", create_type=False)

    for enum in (
        identifier_type,
        user_status,
        verification_purpose,
        consent_type,
        user_goal,
        biological_sex,
        locale_code,
        workout_type,
        recovery_band,
        confidence_level,
        ruleset_status,
        push_platform,
        coach_role,
    ):
        enum.create(op.get_bind(), checkfirst=True)

    op.create_table(
        "users",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("identifier", sa.Text(), nullable=False),
        sa.Column("identifier_type", identifier_type, nullable=False),
        sa.Column("status", user_status, nullable=False, server_default="pending"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_table(
        "ruleset_versions",
        sa.Column("version", sa.String(length=32), primary_key=True),
        sa.Column("status", ruleset_status, nullable=False, server_default="draft"),
        sa.Column("weights", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column("thresholds", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column("band_texts", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column("message_cap_per_day", sa.SmallInteger(), nullable=False, server_default="5"),
        sa.Column("checksum", sa.Text(), nullable=False),
        sa.Column("factor_params", postgresql.JSONB(astext_type=sa.Text()), nullable=False, server_default=sa.text("'{}'::jsonb")),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("activated_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_table(
        "refresh_tokens",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("token_hash", sa.Text(), nullable=False, unique=True),
        sa.Column("device_label", sa.Text(), nullable=True),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_table(
        "verification_codes",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("code_hash", sa.Text(), nullable=False),
        sa.Column("purpose", verification_purpose, nullable=False),
        sa.Column("attempts", sa.SmallInteger(), nullable=False, server_default="0"),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("consumed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_table(
        "consents",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("type", consent_type, nullable=False),
        sa.Column("version", sa.Text(), nullable=False),
        sa.Column("granted_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_table(
        "user_profiles",
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("display_name", sa.Text(), nullable=True),
        sa.Column("birth_year", sa.SmallInteger(), nullable=True),
        sa.Column("biological_sex", biological_sex, nullable=False, server_default="unspecified"),
        sa.Column("goal", user_goal, nullable=False, server_default="recover_better"),
        sa.Column("training_days_per_week", sa.SmallInteger(), nullable=False, server_default="3"),
        sa.Column("target_sleep_hours", sa.Numeric(3, 1), nullable=False, server_default="7.0"),
        sa.Column("country", sa.Text(), nullable=False, server_default="CO"),
        sa.Column("locale", locale_code, nullable=False, server_default="es"),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_table(
        "sleep_logs",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("client_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("date", sa.Date(), nullable=False),
        sa.Column("hours", sa.Numeric(3, 1), nullable=False),
        sa.Column("quality", sa.SmallInteger(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("server_updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("uq_sleep_logs_client", "sleep_logs", ["user_id", "client_id"], unique=True)
    op.create_index("ix_sleep_logs_user_date", "sleep_logs", ["user_id", sa.text("date DESC")])
    op.create_index("ix_sleep_logs_pull", "sleep_logs", ["user_id", "server_updated_at"])
    op.create_table(
        "workout_logs",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("client_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("date", sa.Date(), nullable=False),
        sa.Column("type", workout_type, nullable=False),
        sa.Column("duration_min", sa.SmallInteger(), nullable=False),
        sa.Column("rpe", sa.SmallInteger(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("server_updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("uq_workout_logs_client", "workout_logs", ["user_id", "client_id"], unique=True)
    op.create_index("ix_workout_logs_user_date", "workout_logs", ["user_id", sa.text("date DESC")])
    op.create_index("ix_workout_logs_pull", "workout_logs", ["user_id", "server_updated_at"])
    op.create_table(
        "daily_checkins",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("client_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("date", sa.Date(), nullable=False),
        sa.Column("energy", sa.SmallInteger(), nullable=False),
        sa.Column("mood", sa.SmallInteger(), nullable=False),
        sa.Column("soreness", sa.SmallInteger(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("server_updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("uq_daily_checkins_client", "daily_checkins", ["user_id", "client_id"], unique=True)
    op.create_index("ix_daily_checkins_user_date", "daily_checkins", ["user_id", sa.text("date DESC")])
    op.create_index("ix_daily_checkins_pull", "daily_checkins", ["user_id", "server_updated_at"])
    op.create_table(
        "nutrition_checkins",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("client_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("date", sa.Date(), nullable=False),
        sa.Column("adherence", sa.SmallInteger(), nullable=False),
        sa.Column("hydration", sa.SmallInteger(), nullable=True),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("server_updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("uq_nutrition_checkins_client", "nutrition_checkins", ["user_id", "client_id"], unique=True)
    op.create_index("ix_nutrition_checkins_user_date", "nutrition_checkins", ["user_id", sa.text("date DESC")])
    op.create_index("ix_nutrition_checkins_pull", "nutrition_checkins", ["user_id", "server_updated_at"])
    op.create_table(
        "recovery_scores",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("date", sa.Date(), nullable=False),
        sa.Column("value", sa.SmallInteger(), nullable=False),
        sa.Column("band", recovery_band, nullable=False),
        sa.Column("factors", postgresql.JSONB(astext_type=sa.Text()), nullable=False, server_default=sa.text("'{}'::jsonb")),
        sa.Column("confidence", confidence_level, nullable=False),
        sa.Column("ruleset_version", sa.String(length=32), sa.ForeignKey("ruleset_versions.version"), nullable=False),
        sa.Column("computed_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("server_updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index("uq_recovery_scores_day", "recovery_scores", ["user_id", "date"], unique=True)
    op.create_index("ix_recovery_scores_user_date", "recovery_scores", ["user_id", sa.text("date DESC")])
    op.create_index("ix_recovery_scores_pull", "recovery_scores", ["user_id", "server_updated_at"])
    op.create_table(
        "notification_preferences",
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("checkin_reminder_enabled", sa.Boolean(), nullable=False, server_default=sa.text("true")),
        sa.Column("checkin_reminder_time", sa.Time(), nullable=False, server_default=sa.text("'20:00'::time")),
        sa.Column("band_alerts_enabled", sa.Boolean(), nullable=False, server_default=sa.text("true")),
        sa.Column("timezone", sa.Text(), nullable=False, server_default="America/Bogota"),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_table(
        "push_tokens",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("expo_token", sa.Text(), nullable=False, unique=True),
        sa.Column("platform", push_platform, nullable=False, server_default="android"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_table(
        "scheduled_notifications",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("kind", sa.Text(), nullable=False),
        sa.Column("scheduled_for", sa.DateTime(timezone=True), nullable=False),
        sa.Column("payload", postgresql.JSONB(astext_type=sa.Text()), nullable=False, server_default=sa.text("'{}'::jsonb")),
        sa.Column("sent_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_table(
        "coach_messages",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("role", coach_role, nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("tokens", sa.Integer(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index("ix_coach_messages_user", "coach_messages", ["user_id", "created_at"])
    op.create_table(
        "coach_usage_daily",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("date", sa.Date(), nullable=False),
        sa.Column("message_count", sa.SmallInteger(), nullable=False, server_default="0"),
    )
    op.create_index("uq_coach_usage_day", "coach_usage_daily", ["user_id", "date"], unique=True)


def downgrade() -> None:
    op.drop_index("uq_coach_usage_day", table_name="coach_usage_daily")
    op.drop_table("coach_usage_daily")
    op.drop_index("ix_coach_messages_user", table_name="coach_messages")
    op.drop_table("coach_messages")
    op.drop_table("scheduled_notifications")
    op.drop_table("push_tokens")
    op.drop_table("notification_preferences")
    op.drop_index("ix_recovery_scores_pull", table_name="recovery_scores")
    op.drop_index("ix_recovery_scores_user_date", table_name="recovery_scores")
    op.drop_index("uq_recovery_scores_day", table_name="recovery_scores")
    op.drop_table("recovery_scores")
    op.drop_index("ix_nutrition_checkins_pull", table_name="nutrition_checkins")
    op.drop_index("ix_nutrition_checkins_user_date", table_name="nutrition_checkins")
    op.drop_index("uq_nutrition_checkins_client", table_name="nutrition_checkins")
    op.drop_table("nutrition_checkins")
    op.drop_index("ix_daily_checkins_pull", table_name="daily_checkins")
    op.drop_index("ix_daily_checkins_user_date", table_name="daily_checkins")
    op.drop_index("uq_daily_checkins_client", table_name="daily_checkins")
    op.drop_table("daily_checkins")
    op.drop_index("ix_workout_logs_pull", table_name="workout_logs")
    op.drop_index("ix_workout_logs_user_date", table_name="workout_logs")
    op.drop_index("uq_workout_logs_client", table_name="workout_logs")
    op.drop_table("workout_logs")
    op.drop_index("ix_sleep_logs_pull", table_name="sleep_logs")
    op.drop_index("ix_sleep_logs_user_date", table_name="sleep_logs")
    op.drop_index("uq_sleep_logs_client", table_name="sleep_logs")
    op.drop_table("sleep_logs")
    op.drop_table("user_profiles")
    op.drop_table("consents")
    op.drop_table("verification_codes")
    op.drop_table("refresh_tokens")
    op.drop_table("ruleset_versions")
    op.drop_table("users")

    for name in (
        "coach_role",
        "push_platform",
        "ruleset_status",
        "confidence_level",
        "recovery_band",
        "workout_type",
        "locale_code",
        "biological_sex",
        "user_goal",
        "consent_type",
        "verification_purpose",
        "user_status",
        "identifier_type",
    ):
        postgresql.ENUM(name=name).drop(op.get_bind(), checkfirst=True)
