import enum
import uuid
from datetime import date, datetime, time
from decimal import Decimal
from typing import Any

from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    Enum,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    SmallInteger,
    String,
    Text,
    Time,
    text,
)
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class IdentifierType(str, enum.Enum):
    email = "email"
    phone = "phone"


class UserStatus(str, enum.Enum):
    pending = "pending"
    active = "active"
    deleted = "deleted"


class VerificationPurpose(str, enum.Enum):
    register = "register"
    login = "login"


class ConsentType(str, enum.Enum):
    health_data = "health_data"
    terms = "terms"
    privacy = "privacy"


class UserGoal(str, enum.Enum):
    recover_better = "recover_better"
    perform_more = "perform_more"
    maintain = "maintain"


class BiologicalSex(str, enum.Enum):
    male = "male"
    female = "female"
    other = "other"
    unspecified = "unspecified"


class LocaleCode(str, enum.Enum):
    es = "es"
    en = "en"


class WorkoutType(str, enum.Enum):
    strength = "strength"
    cardio = "cardio"
    sport = "sport"
    other = "other"


class RecoveryBand(str, enum.Enum):
    green = "green"
    yellow = "yellow"
    red = "red"


class ConfidenceLevel(str, enum.Enum):
    high = "high"
    medium = "medium"
    low = "low"


class RulesetStatus(str, enum.Enum):
    draft = "draft"
    active = "active"
    archived = "archived"


class PushPlatform(str, enum.Enum):
    android = "android"
    ios = "ios"


class CoachRole(str, enum.Enum):
    user = "user"
    assistant = "assistant"
    system = "system"


class User(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    identifier: Mapped[str] = mapped_column(Text, nullable=False)
    identifier_type: Mapped[IdentifierType] = mapped_column(
        Enum(IdentifierType, name="identifier_type"), nullable=False
    )
    status: Mapped[UserStatus] = mapped_column(
        Enum(UserStatus, name="user_status"), nullable=False, default=UserStatus.pending
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=text("now()"))
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=text("now()"))
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    profile: Mapped["UserProfile | None"] = relationship(back_populates="user", uselist=False)


class RefreshToken(Base):
    __tablename__ = "refresh_tokens"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    token_hash: Mapped[str] = mapped_column(Text, nullable=False, unique=True)
    device_label: Mapped[str | None] = mapped_column(Text, nullable=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=text("now()"))


class VerificationCode(Base):
    __tablename__ = "verification_codes"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    code_hash: Mapped[str] = mapped_column(Text, nullable=False)
    purpose: Mapped[VerificationPurpose] = mapped_column(
        Enum(VerificationPurpose, name="verification_purpose"), nullable=False
    )
    attempts: Mapped[int] = mapped_column(SmallInteger, nullable=False, default=0)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    consumed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=text("now()"))


class Consent(Base):
    __tablename__ = "consents"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    type: Mapped[ConsentType] = mapped_column(Enum(ConsentType, name="consent_type"), nullable=False)
    version: Mapped[str] = mapped_column(Text, nullable=False)
    granted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=text("now()"))
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class UserProfile(Base):
    __tablename__ = "user_profiles"

    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    display_name: Mapped[str | None] = mapped_column(Text, nullable=True)
    birth_year: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    biological_sex: Mapped[BiologicalSex] = mapped_column(
        Enum(BiologicalSex, name="biological_sex"), nullable=False, default=BiologicalSex.unspecified
    )
    goal: Mapped[UserGoal] = mapped_column(
        Enum(UserGoal, name="user_goal"), nullable=False, default=UserGoal.recover_better
    )
    training_days_per_week: Mapped[int] = mapped_column(SmallInteger, nullable=False, default=3)
    target_sleep_hours: Mapped[Decimal] = mapped_column(Numeric(3, 1), nullable=False, default=Decimal("7.0"))
    desired_wake_time: Mapped[time | None] = mapped_column(Time, nullable=True)
    country: Mapped[str] = mapped_column(Text, nullable=False, default="CO")
    locale: Mapped[LocaleCode] = mapped_column(
        Enum(LocaleCode, name="locale_code"), nullable=False, default=LocaleCode.es
    )
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=text("now()"))

    user: Mapped[User] = relationship(back_populates="profile")


class SleepLog(Base):
    __tablename__ = "sleep_logs"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    client_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    date: Mapped[date] = mapped_column(Date, nullable=False)
    hours: Mapped[Decimal] = mapped_column(Numeric(3, 1), nullable=False)
    quality: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    saw_sunlight: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    server_updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=text("now()"))
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    __table_args__ = (
        Index("uq_sleep_logs_client", "user_id", "client_id", unique=True),
        Index("ix_sleep_logs_user_date", "user_id", date.desc()),
        Index("ix_sleep_logs_pull", "user_id", "server_updated_at"),
    )


class WorkoutLog(Base):
    __tablename__ = "workout_logs"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    client_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    date: Mapped[date] = mapped_column(Date, nullable=False)
    type: Mapped[WorkoutType] = mapped_column(Enum(WorkoutType, name="workout_type"), nullable=False)
    duration_min: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    rpe: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    server_updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=text("now()"))
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    __table_args__ = (
        Index("uq_workout_logs_client", "user_id", "client_id", unique=True),
        Index("ix_workout_logs_user_date", "user_id", date.desc()),
        Index("ix_workout_logs_pull", "user_id", "server_updated_at"),
    )


class DailyCheckin(Base):
    __tablename__ = "daily_checkins"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    client_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    date: Mapped[date] = mapped_column(Date, nullable=False)
    energy: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    mood: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    soreness: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    server_updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=text("now()"))
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    __table_args__ = (
        Index("uq_daily_checkins_client", "user_id", "client_id", unique=True),
        Index("ix_daily_checkins_user_date", "user_id", date.desc()),
        Index("ix_daily_checkins_pull", "user_id", "server_updated_at"),
    )


class NutritionCheckin(Base):
    __tablename__ = "nutrition_checkins"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    client_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    date: Mapped[date] = mapped_column(Date, nullable=False)
    adherence: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    hydration: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    server_updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=text("now()"))
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    __table_args__ = (
        Index("uq_nutrition_checkins_client", "user_id", "client_id", unique=True),
        Index("ix_nutrition_checkins_user_date", "user_id", date.desc()),
        Index("ix_nutrition_checkins_pull", "user_id", "server_updated_at"),
    )


class RecoveryScore(Base):
    __tablename__ = "recovery_scores"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    date: Mapped[date] = mapped_column(Date, nullable=False)
    value: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    band: Mapped[RecoveryBand] = mapped_column(Enum(RecoveryBand, name="recovery_band"), nullable=False)
    factors: Mapped[dict[str, float]] = mapped_column(JSONB, nullable=False, default=dict)
    confidence: Mapped[ConfidenceLevel] = mapped_column(
        Enum(ConfidenceLevel, name="confidence_level"), nullable=False
    )
    ruleset_version: Mapped[str] = mapped_column(
        ForeignKey("ruleset_versions.version"), nullable=False
    )
    computed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=text("now()"))
    server_updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )

    __table_args__ = (
        Index("uq_recovery_scores_day", "user_id", "date", unique=True),
        Index("ix_recovery_scores_user_date", "user_id", date.desc()),
        Index("ix_recovery_scores_pull", "user_id", "server_updated_at"),
    )


class RulesetVersion(Base):
    __tablename__ = "ruleset_versions"

    version: Mapped[str] = mapped_column(String(32), primary_key=True)
    status: Mapped[RulesetStatus] = mapped_column(
        Enum(RulesetStatus, name="ruleset_status"), nullable=False, default=RulesetStatus.draft
    )
    weights: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    thresholds: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    band_texts: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    message_cap_per_day: Mapped[int] = mapped_column(SmallInteger, nullable=False, default=5)
    checksum: Mapped[str] = mapped_column(Text, nullable=False)
    factor_params: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=text("now()"))
    activated_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class NotificationPreferences(Base):
    __tablename__ = "notification_preferences"

    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    checkin_reminder_enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    checkin_reminder_time: Mapped[time] = mapped_column(Time, nullable=False, default=time(20, 0))
    band_alerts_enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    bedtime_reminder_enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    bedtime_reminder_time: Mapped[time | None] = mapped_column(Time, nullable=True)
    wake_reminder_enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    wake_reminder_time: Mapped[time | None] = mapped_column(Time, nullable=True)
    night_mode_auto_enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    timezone: Mapped[str] = mapped_column(Text, nullable=False, default="America/Bogota")
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=text("now()"))


class PushToken(Base):
    __tablename__ = "push_tokens"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    expo_token: Mapped[str] = mapped_column(Text, nullable=False, unique=True)
    platform: Mapped[PushPlatform] = mapped_column(
        Enum(PushPlatform, name="push_platform"), nullable=False, default=PushPlatform.android
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=text("now()"))
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class ScheduledNotification(Base):
    """Dev-friendly queue for reminder jobs (Slice 2 MVP)."""

    __tablename__ = "scheduled_notifications"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    kind: Mapped[str] = mapped_column(Text, nullable=False)
    scheduled_for: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    payload: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
    sent_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=text("now()"))


class CoachMessage(Base):
    __tablename__ = "coach_messages"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    role: Mapped[CoachRole] = mapped_column(Enum(CoachRole, name="coach_role"), nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    tokens: Mapped[int | None] = mapped_column(Integer, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=text("now()"))

    __table_args__ = (Index("ix_coach_messages_user", "user_id", "created_at"),)


class CoachUsageDaily(Base):
    __tablename__ = "coach_usage_daily"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    date: Mapped[date] = mapped_column(Date, nullable=False)
    message_count: Mapped[int] = mapped_column(SmallInteger, nullable=False, default=0)

    __table_args__ = (Index("uq_coach_usage_day", "user_id", "date", unique=True),)
