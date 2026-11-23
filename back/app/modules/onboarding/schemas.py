"""Onboarding DTOs and the per-screen value types shared with `/profile` (TRD §7.3)."""

from __future__ import annotations

from datetime import UTC, date, datetime
from typing import Annotated, Any, Literal
from uuid import UUID

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, StrictBool, StrictInt
from pydantic import ValidationError as PydanticValidationError

from app.db.models import (
    ActivityEffort,
    ActivityKind,
    EquipmentAccess,
    LocaleCode,
    TrainingExperience,
    UserGoal,
)
from app.modules.onboarding.domain import limits
from app.modules.units.domain.units import Quantity, quantity_in_range
from app.shared.errors import UnprocessableError
from app.shared.validation import field_names


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid", hide_input_in_errors=True)


def _birth_year_not_future(value: int) -> int:
    if value > datetime.now(UTC).year:
        raise ValueError("birth_year is in the future")
    return value


def _one_decimal(value: float) -> float:
    if round(value, limits.WEIGHT_KG_DECIMALS) != value:
        raise ValueError("at most one decimal")
    return value


def _half_step(value: float) -> float:
    if (value / limits.SLEEP_BASELINE_HOURS_STEP) % 1 != 0:
        raise ValueError("must be a multiple of 0.5")
    return value


def _unique_sorted(value: list[int]) -> list[int]:
    if len(set(value)) != len(value):
        raise ValueError("weekdays must be unique")
    return sorted(value)


Sex = Literal["female", "male", "prefer_not_to_say"]
BirthYear = Annotated[
    StrictInt, Field(ge=limits.BIRTH_YEAR_MIN), AfterValidator(_birth_year_not_future)
]
WeightKg = Annotated[
    float,
    Field(ge=limits.WEIGHT_KG_MIN, le=limits.WEIGHT_KG_MAX),
    AfterValidator(_one_decimal),
]
HeightCm = Annotated[StrictInt, Field(ge=limits.HEIGHT_CM_MIN, le=limits.HEIGHT_CM_MAX)]
DaysPerWeek = Annotated[
    StrictInt, Field(ge=limits.DAYS_PER_WEEK_MIN, le=limits.DAYS_PER_WEEK_MAX)
]
SessionMinutes = Literal[30, 45, 60, 75]
SleepHours = Annotated[
    float,
    Field(ge=limits.SLEEP_BASELINE_HOURS_MIN, le=limits.SLEEP_BASELINE_HOURS_MAX),
    AfterValidator(_half_step),
]
Weekday = Annotated[StrictInt, Field(ge=limits.WEEKDAY_MIN, le=limits.WEEKDAY_MAX)]
Weekdays = Annotated[
    list[Weekday], Field(min_length=1, max_length=7), AfterValidator(_unique_sorted)
]
ActivityMinutes = Annotated[
    StrictInt, Field(ge=limits.ACTIVITY_MINUTES_MIN, le=limits.ACTIVITY_MINUTES_MAX)
]
CountryCode = Annotated[str, Field(pattern=r"^[A-Z]{2}$")]


class RecurringActivityInput(StrictModel):
    client_id: UUID
    kind: ActivityKind
    weekdays: Weekdays
    minutes: ActivityMinutes
    effort: ActivityEffort


def _unique_kinds(items: list[RecurringActivityInput]) -> list[RecurringActivityInput]:
    if len({i.kind for i in items}) != len(items):
        raise ValueError("kinds must be unique")
    if len({i.client_id for i in items}) != len(items):
        raise ValueError("client ids must be unique")
    return items


RecurringActivities = Annotated[
    list[RecurringActivityInput],
    Field(max_length=limits.RECURRING_ACTIVITIES_MAX),
    AfterValidator(_unique_kinds),
]


SexV3 = Literal["female", "male"]
UnitSystemOption = Literal["imperial", "metric"]


class QuantityStrict(StrictModel):
    value: float
    unit: str


def _validate_weight_body(q: QuantityStrict) -> QuantityStrict:
    quantity = Quantity(value=q.value, unit=q.unit)
    if q.unit not in ("kg", "lb"):
        raise ValueError("invalid unit")
    if not quantity_in_range(quantity, "body_weight"):
        raise ValueError("out of range")
    if round(q.value, 1) != q.value:
        raise ValueError("at most one decimal")
    return q


def _validate_height_body(q: QuantityStrict) -> QuantityStrict:
    quantity = Quantity(value=q.value, unit=q.unit)
    if q.unit not in ("cm", "in"):
        raise ValueError("invalid unit")
    if not quantity_in_range(quantity, "body_height"):
        raise ValueError("out of range")
    if round(q.value, 1) != q.value:
        raise ValueError("at most one decimal")
    return q


BodyWeightQuantity = Annotated[QuantityStrict, AfterValidator(_validate_weight_body)]
BodyHeightQuantity = Annotated[QuantityStrict, AfterValidator(_validate_height_body)]


def _birth_date_range(value: date) -> date:
    today = datetime.now(UTC).date()
    if value < date(1900, 1, 1) or value > today:
        raise ValueError("birth_date out of range")
    return value


BirthDateInput = Annotated[date, AfterValidator(_birth_date_range)]


class AboutYouV3Values(StrictModel):
    sex: SexV3
    birth_date: BirthDateInput
    weight: BodyWeightQuantity
    height: BodyHeightQuantity
    unit_system: UnitSystemOption
    device_region: str | None = None

    model_config = ConfigDict(extra="forbid", hide_input_in_errors=True)


class AboutYouValues(StrictModel):
    birth_year: BirthYear
    sex: Sex


class BodyValues(StrictModel):
    weight_kg: WeightKg
    height_cm: HeightCm


class GoalValues(StrictModel):
    goal: UserGoal
    training_experience: TrainingExperience


class WeekValues(StrictModel):
    days_per_week: DaysPerWeek
    session_minutes: SessionMinutes
    equipment: EquipmentAccess
    recurring_activities: RecurringActivities


class SleepValues(StrictModel):
    sleep_baseline_hours: SleepHours


SCREEN_VALUE_MODELS: dict[int, type[StrictModel]] = {
    1: AboutYouValues,
    3: BodyValues,
    4: GoalValues,
    5: WeekValues,
    6: SleepValues,
}

SCREEN_VALUE_MODELS_V3: dict[int, type[StrictModel]] = {
    1: AboutYouV3Values,
}


def parse_model[M: BaseModel](model: type[M], values: Any) -> M:
    try:
        return model.model_validate(values)
    except PydanticValidationError as exc:
        raise UnprocessableError(
            "Invalid values", fields=field_names(exc.errors(include_input=False))
        ) from exc


class ConsentRequest(StrictModel):
    client_id: UUID | None = None
    policy_version: str = Field(max_length=32)
    policy_locale: LocaleCode
    age_confirmed: StrictBool


class OnboardingPatchRequest(StrictModel):
    screen: StrictInt
    values: dict[str, Any]
    client_updated_at: datetime | None = None


class OnboardingCompleteRequest(StrictModel):
    training_weekdays: Weekdays | None = None
    client_completed_at: datetime | None = None
    plan_client_id: UUID | None = None
