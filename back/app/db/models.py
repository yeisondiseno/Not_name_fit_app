import enum
import uuid
from datetime import date, datetime, time
from decimal import Decimal
from typing import Any

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    Enum,
    ForeignKey,
    Index,
    Integer,
    LargeBinary,
    Numeric,
    SmallInteger,
    String,
    Text,
    Time,
    text,
)
from sqlalchemy.dialects.postgresql import ARRAY, JSONB, UUID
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
    build_muscle = "build_muscle"
    recomposition = "recomposition"
    fat_loss = "fat_loss"
    health = "health"
    performance = "performance"


class TrainingExperience(str, enum.Enum):
    novice = "novice"
    intermediate = "intermediate"
    advanced = "advanced"


class EquipmentAccess(str, enum.Enum):
    full_gym = "full_gym"
    home_dumbbells = "home_dumbbells"
    bodyweight = "bodyweight"


class ActivityKind(str, enum.Enum):
    running = "running"
    team_sport = "team_sport"
    crossfit = "crossfit"
    physical_job = "physical_job"


class ActivityEffort(str, enum.Enum):
    easy = "easy"
    moderate = "moderate"
    hard = "hard"


class ScreeningStatus(str, enum.Enum):
    cleared = "cleared"
    limited = "limited"


class ClearanceKind(str, enum.Enum):
    general = "general"
    obstetric = "obstetric"


class BiologicalSex(str, enum.Enum):
    male = "male"
    female = "female"
    other = "other"
    unspecified = "unspecified"


class UnitSystem(str, enum.Enum):
    imperial = "imperial"
    metric = "metric"


class WeightUnit(str, enum.Enum):
    kg = "kg"
    lb = "lb"


class HeightUnit(str, enum.Enum):
    cm = "cm"
    in_ = "in"


class TrainingPlace(str, enum.Enum):
    gym = "gym"
    home = "home"


class EquipmentPackage(str, enum.Enum):
    full_gym = "full_gym"


class InventorySource(str, enum.Enum):
    user = "user"
    migrated_v2 = "migrated_v2"


class LocaleCode(str, enum.Enum):
    es = "es"
    en = "en"


class WorkoutType(str, enum.Enum):
    strength = "strength"
    cardio = "cardio"
    sport = "sport"
    other = "other"


class PlanStatus(str, enum.Enum):
    active = "active"
    superseded = "superseded"


class ProposalStatus(str, enum.Enum):
    pending = "pending"
    accepted = "accepted"
    dismissed = "dismissed"
    rejected_invalid = "rejected_invalid"
    expired = "expired"


class ReviewKind(str, enum.Enum):
    week2 = "week2"
    closing = "closing"


class ReviewDecision(str, enum.Enum):
    keep_repeat_insufficient_data = "keep_repeat_insufficient_data"
    keep_progress = "keep_progress"
    add_sets_stalled = "add_sets_stalled"
    raise_load_or_effort = "raise_load_or_effort"
    cut_volume_or_deload = "cut_volume_or_deload"
    replace_exercise = "replace_exercise"
    reduce_days_or_minutes = "reduce_days_or_minutes"
    add_day = "add_day"
    reactive_deload = "reactive_deload"
    swap_for_pain = "swap_for_pain"


class ProposalOrigin(str, enum.Enum):
    coach = "coach"
    system_closing = "system_closing"
    system_review = "system_review"
    system_place_change = "system_place_change"


class SessionKind(str, enum.Enum):
    strength = "strength"
    cardio = "cardio"
    recovery = "recovery"
    recurring_block = "recurring_block"
    deload = "deload"
    complementary = "complementary"


class SessionOutcome(str, enum.Enum):
    done = "done"
    adjusted = "adjusted"
    skipped = "skipped"
    replaced = "replaced"
    partial = "partial"


class SetType(str, enum.Enum):
    approach = "approach"
    probe = "probe"
    working = "working"


class SetState(str, enum.Enum):
    done = "done"
    skipped = "skipped"
    couldnt = "couldnt"


class LoadKind(str, enum.Enum):
    weight = "weight"
    bodyweight = "bodyweight"
    band = "band"


class BandLevel(str, enum.Enum):
    light = "light"
    medium = "medium"
    heavy = "heavy"


class SubstitutionReason(str, enum.Enum):
    pain = "pain"
    equipment = "equipment"
    cannot = "cannot"
    dislike = "dislike"


class SessionType(str, enum.Enum):
    normal = "normal"
    deload = "deload"
    yellow = "yellow"
    red = "red"
    minimal = "minimal"
    limited = "limited"


class WorkoutSource(str, enum.Enum):
    free = "free"
    plan = "plan"
    recurring = "recurring"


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
    analytics_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        nullable=False,
        default=uuid.uuid4,
        server_default=text("gen_random_uuid()"),
    )

    profile: Mapped["UserProfile | None"] = relationship(back_populates="user", uselist=False)

    __table_args__ = (Index("uq_users_analytics_id", "analytics_id", unique=True),)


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
    policy_locale: Mapped[LocaleCode | None] = mapped_column(
        Enum(LocaleCode, name="locale_code"), nullable=True
    )

    __table_args__ = (
        Index(
            "uq_consents_user_type_version",
            "user_id",
            "type",
            "version",
            unique=True,
            postgresql_where=text("revoked_at IS NULL"),
        ),
    )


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
        Enum(UserGoal, name="user_goal"),
        nullable=False,
        default=UserGoal.health,
        server_default=UserGoal.health.value,
    )
    training_days_per_week: Mapped[int] = mapped_column(SmallInteger, nullable=False, default=3)
    target_sleep_hours: Mapped[Decimal] = mapped_column(Numeric(3, 1), nullable=False, default=Decimal("7.0"))
    country: Mapped[str | None] = mapped_column(Text, nullable=True)
    region_source: Mapped[str | None] = mapped_column(Text, nullable=True)
    unit_system: Mapped[UnitSystem] = mapped_column(
        Enum(UnitSystem, name="unit_system"),
        nullable=False,
        default=UnitSystem.metric,
        server_default=UnitSystem.metric.value,
    )
    weight_value: Mapped[Decimal | None] = mapped_column(Numeric(6, 1), nullable=True)
    weight_unit: Mapped[WeightUnit | None] = mapped_column(
        Enum(WeightUnit, name="weight_unit"), nullable=True
    )
    height_value: Mapped[Decimal | None] = mapped_column(Numeric(5, 1), nullable=True)
    height_unit: Mapped[HeightUnit | None] = mapped_column(
        Enum(HeightUnit, name="height_unit"), nullable=True
    )
    training_place: Mapped[TrainingPlace | None] = mapped_column(
        Enum(TrainingPlace, name="training_place"), nullable=True
    )
    training_setup_completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    food_setup_completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    sleep_setup_completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    training_setup_step: Mapped[int] = mapped_column(
        SmallInteger, nullable=False, default=0, server_default=text("0")
    )
    food_setup_step: Mapped[int] = mapped_column(
        SmallInteger, nullable=False, default=0, server_default=text("0")
    )
    sleep_setup_step: Mapped[int] = mapped_column(
        SmallInteger, nullable=False, default=0, server_default=text("0")
    )
    usual_bedtime: Mapped[time | None] = mapped_column(Time, nullable=True)
    usual_wake_time: Mapped[time | None] = mapped_column(Time, nullable=True)
    sleep_quality_baseline: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    locale: Mapped[LocaleCode] = mapped_column(
        Enum(LocaleCode, name="locale_code"), nullable=False, default=LocaleCode.es
    )
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=text("now()"))

    # Next onboarding screen to show (0-7); never lowered by edits of earlier screens.
    onboarding_step: Mapped[int] = mapped_column(
        SmallInteger, nullable=False, default=0, server_default=text("0")
    )
    onboarding_completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    onboarding_variant: Mapped[str] = mapped_column(
        Text, nullable=False, default="full", server_default="full"
    )
    age_confirmed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    blocked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    weight_kg: Mapped[Decimal | None] = mapped_column(Numeric(4, 1), nullable=True)
    height_cm: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    training_experience: Mapped[TrainingExperience | None] = mapped_column(
        Enum(TrainingExperience, name="training_experience"), nullable=True
    )
    session_minutes: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    equipment: Mapped[EquipmentAccess | None] = mapped_column(
        Enum(EquipmentAccess, name="equipment_access"), nullable=True
    )
    # ISO weekdays, 1 = Monday ... 7 = Sunday.
    training_weekdays: Mapped[list[int] | None] = mapped_column(
        ARRAY(SmallInteger), nullable=True
    )
    weight_tracking_enabled: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, server_default=text("false")
    )
    weight_tracking_locked_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    guardrail_reason_ciphertext: Mapped[bytes | None] = mapped_column(LargeBinary, nullable=True)
    guardrail_reason_encryption_key_id: Mapped[str | None] = mapped_column(Text, nullable=True)

    user: Mapped[User] = relationship(back_populates="profile")

    __table_args__ = (
        CheckConstraint("onboarding_step BETWEEN 0 AND 8", name="onboarding_step"),
        CheckConstraint(
            "onboarding_variant IN ('full', 'short', 'v3')", name="onboarding_variant"
        ),
        CheckConstraint(
            "region_source IS NULL OR region_source IN ('device', 'legacy_default')",
            name="region_source",
        ),
        CheckConstraint(
            "(weight_value IS NULL) = (weight_unit IS NULL)",
            name="weight_pair",
        ),
        CheckConstraint(
            "(height_value IS NULL) = (height_unit IS NULL)",
            name="height_pair",
        ),
        CheckConstraint(
            "training_setup_step BETWEEN 0 AND 12"
            " AND food_setup_step BETWEEN 0 AND 12"
            " AND sleep_setup_step BETWEEN 0 AND 12",
            name="setup_steps",
        ),
        CheckConstraint(
            "sleep_quality_baseline IS NULL OR sleep_quality_baseline BETWEEN 1 AND 5",
            name="sleep_quality_baseline",
        ),
        CheckConstraint("weight_kg IS NULL OR weight_kg BETWEEN 30 AND 250", name="weight_kg"),
        CheckConstraint("height_cm IS NULL OR height_cm BETWEEN 120 AND 230", name="height_cm"),
        CheckConstraint(
            "session_minutes IS NULL OR session_minutes IN (30, 45, 60, 75)",
            name="session_minutes",
        ),
        CheckConstraint(
            "training_weekdays IS NULL"
            " OR (cardinality(training_weekdays) BETWEEN 1 AND 7"
            " AND training_weekdays <@ ARRAY[1,2,3,4,5,6,7]::SMALLINT[])",
            name="training_weekdays",
        ),
        CheckConstraint(
            "onboarding_completed_at IS NULL OR age_confirmed_at IS NOT NULL",
            name="completed_needs_age",
        ),
        CheckConstraint(
            "NOT (blocked_at IS NOT NULL AND onboarding_completed_at IS NOT NULL)",
            name="blocked_not_completed",
        ),
        CheckConstraint(
            "(guardrail_reason_ciphertext IS NULL)"
            " = (guardrail_reason_encryption_key_id IS NULL)",
            name="guardrail_envelope",
        ),
    )


class EquipmentInventory(Base):
    __tablename__ = "equipment_inventories"

    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    client_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    place: Mapped[TrainingPlace] = mapped_column(
        Enum(TrainingPlace, name="training_place", create_type=False), nullable=False
    )
    package: Mapped[EquipmentPackage | None] = mapped_column(
        Enum(EquipmentPackage, name="equipment_package"), nullable=True
    )
    items: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    weights_known: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True, server_default=text("true"))
    source: Mapped[str] = mapped_column(Text, nullable=False)
    revision: Mapped[int] = mapped_column(Integer, nullable=False, default=1, server_default=text("1"))
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=text("now()"))
    server_updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()")
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )

    __table_args__ = (
        CheckConstraint("source IN ('user', 'migrated_v2')", name="ck_equipment_inventories_source"),
        CheckConstraint("jsonb_typeof(items) = 'object'", name="ck_equipment_inventories_items_object"),
        CheckConstraint("pg_column_size(items) <= 4096", name="ck_equipment_inventories_items_size"),
        CheckConstraint(
            "(package IS NULL) OR (package = 'full_gym' AND place = 'gym')",
            name="ck_equipment_inventories_package_gym",
        ),
        Index("ix_equipment_inventories_server_updated", "server_updated_at"),
    )


class HealthScreening(Base):
    """Special-category data: `answers_ciphertext` is an AES-256-GCM envelope (TRD §8.2).

    Never log, serialize or send the decrypted answers anywhere except the owner's export.
    """

    __tablename__ = "health_screenings"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    client_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    questionnaire_version: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[ScreeningStatus] = mapped_column(
        Enum(ScreeningStatus, name="screening_status"), nullable=False
    )
    answers_ciphertext: Mapped[bytes] = mapped_column(LargeBinary, nullable=False)
    encryption_key_id: Mapped[str] = mapped_column(Text, nullable=False)
    answered_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    clearance_kind: Mapped[ClearanceKind | None] = mapped_column(
        Enum(ClearanceKind, name="clearance_kind"), nullable=True
    )
    clearance_confirmed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    superseded_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    answered_in: Mapped[str] = mapped_column(
        Text, nullable=False, default="onboarding_v2", server_default="onboarding_v2"
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )

    __table_args__ = (
        CheckConstraint(
            "answered_in IN ('training', 'food', 'onboarding_v2')",
            name="ck_health_screenings_answered_in",
        ),
        CheckConstraint(
            "(clearance_kind IS NULL) = (clearance_confirmed_at IS NULL)",
            name="clearance_pair",
        ),
        CheckConstraint(
            "clearance_confirmed_at IS NULL OR status = 'limited'",
            name="clearance_only_limited",
        ),
        Index("uq_health_screenings_client", "user_id", "client_id", unique=True),
        Index(
            "uq_health_screenings_current",
            "user_id",
            unique=True,
            postgresql_where=text("superseded_at IS NULL"),
        ),
        Index(
            "ix_health_screenings_superseded",
            "superseded_at",
            postgresql_where=text("superseded_at IS NOT NULL"),
        ),
    )


class FoodSetup(Base):
    """Encrypted Food mini-onboarding answers (TRD §6.13.1). One current row per user."""

    __tablename__ = "food_setups"

    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    revision: Mapped[int] = mapped_column(nullable=False, default=1, server_default=text("1"))
    food_setup_version: Mapped[str] = mapped_column(Text, nullable=False)
    answers_ciphertext: Mapped[bytes] = mapped_column(LargeBinary, nullable=False)
    encryption_key_id: Mapped[str] = mapped_column(Text, nullable=False)
    client_updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    server_updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )

    __table_args__ = (
        CheckConstraint("revision >= 1", name="ck_food_setups_revision_positive"),
        Index("ix_food_setups_server_updated", "server_updated_at"),
    )


class BodyWeightLog(Base):
    __tablename__ = "body_weight_logs"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, server_default=text("gen_random_uuid()")
    )
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    client_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    measured_on: Mapped[date] = mapped_column(Date, nullable=False)
    weight_kg: Mapped[Decimal] = mapped_column(Numeric(4, 1), nullable=False)
    weight_value: Mapped[Decimal | None] = mapped_column(Numeric(6, 1), nullable=True)
    weight_unit: Mapped[WeightUnit | None] = mapped_column(
        Enum(WeightUnit, name="weight_unit", create_type=False), nullable=True
    )
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    server_updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    __table_args__ = (
        CheckConstraint("weight_kg BETWEEN 30 AND 250", name="body_weight_kg"),
        Index("uq_body_weight_logs_client", "user_id", "client_id", unique=True),
        Index(
            "uq_body_weight_logs_day",
            "user_id",
            "measured_on",
            unique=True,
            postgresql_where=text("deleted_at IS NULL"),
        ),
        Index("ix_body_weight_logs_pull", "user_id", "server_updated_at"),
    )


class WalkLog(Base):
    __tablename__ = "walk_logs"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, server_default=text("gen_random_uuid()")
    )
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    client_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    date: Mapped[date] = mapped_column(Date, nullable=False)
    state: Mapped[str] = mapped_column(Text, nullable=False)
    input_mode: Mapped[str | None] = mapped_column(Text, nullable=True)
    minutes: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    steps: Mapped[int | None] = mapped_column(Integer, nullable=True)
    level_applied: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    plan_session_client_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    server_updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    __table_args__ = (
        CheckConstraint("state IN ('done', 'skipped')", name="walk_logs_state"),
        CheckConstraint(
            "input_mode IS NULL OR input_mode IN ('minutes', 'steps')", name="walk_logs_input_mode"
        ),
        CheckConstraint(
            "level_applied IS NULL OR level_applied BETWEEN 1 AND 3", name="walk_logs_level_applied"
        ),
        CheckConstraint("minutes IS NULL OR minutes BETWEEN 1 AND 600", name="walk_logs_minutes"),
        CheckConstraint("steps IS NULL OR steps BETWEEN 1 AND 60000", name="walk_logs_steps"),
        Index("uq_walk_logs_client", "user_id", "client_id", unique=True),
        Index("ix_walk_logs_user_date", "user_id", date.desc()),
        Index("ix_walk_logs_pull", "user_id", "server_updated_at"),
    )


class ComplementaryLog(Base):
    __tablename__ = "complementary_logs"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, server_default=text("gen_random_uuid()")
    )
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    client_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    date: Mapped[date] = mapped_column(Date, nullable=False)
    state: Mapped[str] = mapped_column(Text, nullable=False)
    items: Mapped[list[Any]] = mapped_column(JSONB, nullable=False, server_default=text("'[]'::jsonb"))
    plan_session_client_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    server_updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    __table_args__ = (
        CheckConstraint(
            "state IN ('done', 'partial', 'skipped')", name="complementary_logs_state"
        ),
        Index("uq_complementary_logs_client", "user_id", "client_id", unique=True),
        Index("ix_complementary_logs_user_date", "user_id", date.desc()),
        Index("ix_complementary_logs_pull", "user_id", "server_updated_at"),
    )


class RestLog(Base):
    __tablename__ = "rest_logs"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, server_default=text("gen_random_uuid()")
    )
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    client_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    date: Mapped[date] = mapped_column(Date, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    server_updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    __table_args__ = (
        Index("uq_rest_logs_client", "user_id", "client_id", unique=True),
        Index(
            "uq_rest_logs_user_date",
            "user_id",
            "date",
            unique=True,
            postgresql_where=text("deleted_at IS NULL"),
        ),
        Index("ix_rest_logs_pull", "user_id", "server_updated_at"),
    )


class PainArea(Base):
    """Special-category data: `area_ciphertext` is an AES-256-GCM envelope (TRD §8).

    Never log, serialize or send decrypted area ids except the owner's export.
    Active row: `cleared_on IS NULL AND deleted_at IS NULL`.
    """

    __tablename__ = "pain_areas"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, server_default=text("gen_random_uuid()")
    )
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    client_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    area_ciphertext: Mapped[bytes] = mapped_column(LargeBinary, nullable=False)
    encryption_key_id: Mapped[str] = mapped_column(Text, nullable=False)
    reported_on: Mapped[date] = mapped_column(Date, nullable=False)
    cleared_on: Mapped[date | None] = mapped_column(Date, nullable=True)
    evaluation_prompted_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    server_updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    __table_args__ = (
        Index("uq_pain_areas_client", "user_id", "client_id", unique=True),
        Index("ix_pain_areas_pull", "user_id", "server_updated_at"),
    )


class RecurringActivity(Base):
    __tablename__ = "recurring_activities"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    client_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    kind: Mapped[ActivityKind] = mapped_column(Enum(ActivityKind, name="activity_kind"), nullable=False)
    # ISO weekdays, 1 = Monday ... 7 = Sunday.
    weekdays: Mapped[list[int]] = mapped_column(ARRAY(SmallInteger), nullable=False)
    minutes: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    effort: Mapped[ActivityEffort] = mapped_column(
        Enum(ActivityEffort, name="activity_effort"), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    server_updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    __table_args__ = (
        CheckConstraint(
            "cardinality(weekdays) BETWEEN 1 AND 7"
            " AND weekdays <@ ARRAY[1,2,3,4,5,6,7]::SMALLINT[]",
            name="weekdays",
        ),
        CheckConstraint("minutes BETWEEN 10 AND 720", name="minutes"),
        Index("uq_recurring_activities_client", "user_id", "client_id", unique=True),
        Index(
            "uq_recurring_activities_kind",
            "user_id",
            "kind",
            unique=True,
            postgresql_where=text("deleted_at IS NULL"),
        ),
        Index("ix_recurring_activities_pull", "user_id", "server_updated_at"),
    )


class TrainingPlan(Base):
    __tablename__ = "training_plans"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, server_default=text("gen_random_uuid()")
    )
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    client_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    version: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[PlanStatus] = mapped_column(Enum(PlanStatus, name="plan_status"), nullable=False)
    template_version: Mapped[str] = mapped_column(Text, nullable=False)
    generator_version: Mapped[str] = mapped_column(Text, nullable=False)
    inputs_snapshot: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    inputs_hash: Mapped[str] = mapped_column(Text, nullable=False)
    output_hash: Mapped[str] = mapped_column(Text, nullable=False)
    mesocycle_weeks: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    starts_on: Mapped[date] = mapped_column(Date, nullable=False)
    ends_on: Mapped[date] = mapped_column(Date, nullable=False)
    place: Mapped[TrainingPlace | None] = mapped_column(
        Enum(TrainingPlace, name="training_place", create_type=False), nullable=True
    )
    mesocycle_index: Mapped[int] = mapped_column(
        SmallInteger, nullable=False, default=1, server_default=text("1")
    )
    walk_level: Mapped[int] = mapped_column(SmallInteger, nullable=False, server_default=text("2"))
    day_kinds: Mapped[dict[str, Any] | None] = mapped_column(JSONB, nullable=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    server_updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    __table_args__ = (
        CheckConstraint("walk_level BETWEEN 1 AND 3", name="training_plans_walk_level"),
        Index("uq_training_plans_client", "user_id", "client_id", unique=True),
        Index("uq_training_plans_user_version", "user_id", "version", unique=True),
        Index("uq_training_plans_user_id", "user_id", "id", unique=True),
        Index(
            "uq_training_plans_active",
            "user_id",
            unique=True,
            postgresql_where=text("status = 'active' AND deleted_at IS NULL"),
        ),
        Index("ix_training_plans_pull", "user_id", "server_updated_at"),
    )


class PlanReview(Base):
    __tablename__ = "plan_reviews"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, server_default=text("gen_random_uuid()")
    )
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    client_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    plan_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    kind: Mapped[ReviewKind] = mapped_column(Enum(ReviewKind, name="review_kind"), nullable=False)
    function_version: Mapped[str] = mapped_column(Text, nullable=False)
    decision_code: Mapped[ReviewDecision] = mapped_column(
        Enum(ReviewDecision, name="review_decision"), nullable=False
    )
    inputs_summary: Mapped[dict[str, Any]] = mapped_column(
        JSONB, nullable=False, default=dict, server_default=text("'{}'::jsonb")
    )
    proposal_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)
    handoff_required: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, server_default=text("false")
    )
    handoff_reasons: Mapped[list[str]] = mapped_column(
        ARRAY(Text), nullable=False, default=list, server_default=text("'{}'")
    )
    server_decision_code: Mapped[ReviewDecision | None] = mapped_column(
        Enum(ReviewDecision, name="review_decision", create_type=False), nullable=True
    )
    server_verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )

    __table_args__ = (
        Index("uq_plan_reviews_client", "user_id", "client_id", unique=True),
        Index("uq_plan_reviews_plan_kind", "user_id", "plan_id", "kind", unique=True),
        Index("uq_plan_reviews_user_id", "user_id", "id", unique=True),
        Index("ix_plan_reviews_plan", "plan_id"),
    )


class PlanProposal(Base):
    __tablename__ = "plan_proposals"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, server_default=text("gen_random_uuid()")
    )
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    client_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    plan_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("training_plans.id", ondelete="CASCADE"), nullable=False
    )
    origin: Mapped[ProposalOrigin] = mapped_column(
        Enum(ProposalOrigin, name="proposal_origin"),
        nullable=False,
        default=ProposalOrigin.coach,
        server_default=ProposalOrigin.coach.value,
    )
    review_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)
    base_plan_version: Mapped[int] = mapped_column(Integer, nullable=False)
    diff: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False)
    reason_key: Mapped[str] = mapped_column(Text, nullable=False)
    reason_params: Mapped[dict[str, Any]] = mapped_column(
        JSONB, nullable=False, default=dict, server_default=text("'{}'::jsonb")
    )
    status: Mapped[ProposalStatus] = mapped_column(
        Enum(ProposalStatus, name="proposal_status"), nullable=False
    )
    validator_version: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    decided_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    decision_client_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)

    __table_args__ = (
        Index("uq_plan_proposals_client", "user_id", "client_id", unique=True),
        Index(
            "uq_plan_proposals_pending_coach",
            "user_id",
            unique=True,
            postgresql_where=text("status = 'pending' AND origin = 'coach'"),
        ),
        Index(
            "uq_plan_proposals_pending_origin",
            "user_id",
            "origin",
            unique=True,
            postgresql_where=text("status = 'pending' AND origin <> 'coach'"),
        ),
        Index("ix_plan_proposals_user_created", "user_id", created_at.desc()),
    )


class PlanSession(Base):
    __tablename__ = "plan_sessions"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, server_default=text("gen_random_uuid()")
    )
    plan_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("training_plans.id", ondelete="CASCADE"), nullable=False
    )
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    client_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    week_index: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    day_index: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    weekday: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    scheduled_on: Mapped[date] = mapped_column(Date, nullable=False)
    kind: Mapped[SessionKind] = mapped_column(Enum(SessionKind, name="session_kind"), nullable=False)
    name_key: Mapped[str] = mapped_column(Text, nullable=False)
    planned_minutes: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    exercises: Mapped[list[Any]] = mapped_column(
        JSONB, nullable=False, default=list, server_default=text("'[]'::jsonb")
    )
    recurring_activity_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("recurring_activities.id", ondelete="SET NULL"), nullable=True
    )
    priority: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False, server_default=text("false"))
    moved_from: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    server_updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    __table_args__ = (
        CheckConstraint("weekday BETWEEN 1 AND 7", name="weekday"),
        Index("uq_plan_sessions_client", "user_id", "client_id", unique=True),
        Index("ix_plan_sessions_user_scheduled", "user_id", "scheduled_on"),
        Index("ix_plan_sessions_pull", "user_id", "server_updated_at"),
    )


class SleepLog(Base):
    __tablename__ = "sleep_logs"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    client_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    date: Mapped[date] = mapped_column(Date, nullable=False)
    hours: Mapped[Decimal] = mapped_column(Numeric(3, 1), nullable=False)
    quality: Mapped[int] = mapped_column(SmallInteger, nullable=False)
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
    plan_session_client_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)
    outcome: Mapped[SessionOutcome | None] = mapped_column(
        Enum(SessionOutcome, name="session_outcome"), nullable=True
    )
    session_type: Mapped[SessionType | None] = mapped_column(
        Enum(SessionType, name="session_type"), nullable=True
    )
    place: Mapped[TrainingPlace | None] = mapped_column(
        Enum(TrainingPlace, name="training_place", create_type=False), nullable=True
    )
    sets_done: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    sets_planned: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    substitution_count: Mapped[int] = mapped_column(SmallInteger, nullable=False, default=0, server_default=text("0"))
    band_applied: Mapped[str | None] = mapped_column(Text, nullable=True)
    source: Mapped[WorkoutSource] = mapped_column(
        Enum(WorkoutSource, name="workout_source"),
        nullable=False,
        default=WorkoutSource.free,
        server_default=WorkoutSource.free.value,
    )
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    server_updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=text("now()"))
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    __table_args__ = (
        CheckConstraint(
            "band_applied IS NULL OR band_applied IN ('green', 'yellow', 'red')",
            name="band_applied",
        ),
        Index("uq_workout_logs_client", "user_id", "client_id", unique=True),
        Index("ix_workout_logs_user_date", "user_id", date.desc()),
        Index("ix_workout_logs_pull", "user_id", "server_updated_at"),
    )


class ExerciseLog(Base):
    __tablename__ = "exercise_logs"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, server_default=text("gen_random_uuid()")
    )
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    client_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    workout_log_client_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), nullable=False)
    exercise_id: Mapped[str] = mapped_column(Text, nullable=False)
    set_index: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    exercise_order: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    set_type: Mapped[SetType | None] = mapped_column(Enum(SetType, name="set_type"), nullable=True)
    load_kind: Mapped[LoadKind | None] = mapped_column(Enum(LoadKind, name="load_kind"), nullable=True)
    load_value: Mapped[Decimal | None] = mapped_column(Numeric(6, 1), nullable=True)
    load_unit: Mapped[WeightUnit | None] = mapped_column(
        Enum(WeightUnit, name="weight_unit", create_type=False), nullable=True
    )
    band_level: Mapped[BandLevel | None] = mapped_column(Enum(BandLevel, name="band_level"), nullable=True)
    load_kg: Mapped[Decimal | None] = mapped_column(Numeric(5, 1), nullable=True)
    reps: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    seconds: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    rir: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    state: Mapped[SetState | None] = mapped_column(Enum(SetState, name="set_state"), nullable=True)
    pain_flag: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False, server_default=text("false"))
    pain_area_client_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), nullable=True)
    rest_seconds: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    substituted_for_exercise_id: Mapped[str | None] = mapped_column(Text, nullable=True)
    substitution_reason: Mapped[SubstitutionReason | None] = mapped_column(
        Enum(SubstitutionReason, name="substitution_reason"), nullable=True
    )
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    server_updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()"), nullable=False
    )
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    __table_args__ = (
        Index("uq_exercise_logs_client", "user_id", "client_id", unique=True),
        Index("ix_exercise_logs_workout", "user_id", "workout_log_client_id"),
        Index("ix_exercise_logs_user_exercise_pull", "user_id", "exercise_id", "server_updated_at"),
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
    pain_reported: Mapped[bool] = mapped_column(
        Boolean, nullable=False, server_default=text("false")
    )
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
    session_reminder_enabled: Mapped[bool] = mapped_column(
        Boolean, nullable=False, server_default=text("true")
    )
    food_reminder_enabled: Mapped[bool] = mapped_column(
        Boolean, nullable=False, server_default=text("false")
    )
    proposal_ready_enabled: Mapped[bool] = mapped_column(
        Boolean, nullable=False, server_default=text("true")
    )
    red_band_alert_enabled: Mapped[bool] = mapped_column(
        Boolean, nullable=False, server_default=text("true")
    )
    green_band_alert_enabled: Mapped[bool] = mapped_column(
        Boolean, nullable=False, server_default=text("true")
    )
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
