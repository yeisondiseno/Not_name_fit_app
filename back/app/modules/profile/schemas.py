from __future__ import annotations

from pydantic import BaseModel, Field, StrictBool, StrictInt

from app.db.models import (
    ActivityEffort,
    EquipmentAccess,
    LocaleCode,
    TrainingExperience,
    UserGoal,
)
from app.modules.onboarding.schemas import (
    ActivityMinutes,
    BirthYear,
    CountryCode,
    DaysPerWeek,
    HeightCm,
    RecurringActivities,
    SessionMinutes,
    Sex,
    SleepHours,
    StrictModel,
    Weekdays,
    WeightKg,
)


class QuantityOut(BaseModel):
    value: float
    unit: str


class ProfileV2(BaseModel):
    birth_year: int | None
    sex: str | None
    weight_kg: float | None
    height_cm: int | None
    unit_system: str | None = None
    weight: QuantityOut | None = None
    height: QuantityOut | None = None
    goal: str
    training_experience: str | None
    days_per_week: int
    training_weekdays: list[int] | None
    session_minutes: int | None
    equipment: str | None
    other_activities: list[str]
    sleep_baseline_hours: float
    weight_tracking_enabled: bool
    locale: str
    country: str | None
    training_status: str | None
    mesocycle_weeks: int | None
    # Deprecated v1 aliases, removed after the front migrates.
    training_days_per_week: int
    target_sleep_hours: float


class ProfilePatchResponse(ProfileV2):
    account_state: str


class ProfilePatchRequest(StrictModel):
    birth_year: BirthYear | None = None
    sex: Sex | None = None
    weight_kg: WeightKg | None = None
    height_cm: HeightCm | None = None
    goal: UserGoal | None = None
    training_experience: TrainingExperience | None = None
    days_per_week: DaysPerWeek | None = None
    training_weekdays: Weekdays | None = None
    session_minutes: SessionMinutes | None = None
    equipment: EquipmentAccess | None = None
    sleep_baseline_hours: SleepHours | None = None
    weight_tracking_enabled: StrictBool | None = None
    locale: LocaleCode | None = None
    country: CountryCode | None = None


class ProfileV1UpdateRequest(StrictModel):
    """Deprecated `PUT /profile` body (v1 field names, v2 goal enum)."""

    goal: UserGoal | None = None
    training_days_per_week: StrictInt | None = Field(default=None, ge=0, le=7)
    target_sleep_hours: float | None = Field(default=None, ge=3, le=14)
    locale: LocaleCode | None = None
    country: CountryCode | None = None


class RecurringActivityOut(BaseModel):
    id: str
    client_id: str
    kind: str
    weekdays: list[int]
    minutes: int
    effort: str
    updated_at: str


class RecurringActivitiesOut(BaseModel):
    items: list[RecurringActivityOut]


class RecurringActivitiesPut(StrictModel):
    items: RecurringActivities


class RecurringActivityPatch(StrictModel):
    weekdays: Weekdays | None = None
    minutes: ActivityMinutes | None = None
    effort: ActivityEffort | None = None
