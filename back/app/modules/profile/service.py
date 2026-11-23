"""Profile v2 and recurring activities (TRD §7.5, §7.6)."""

from __future__ import annotations

from datetime import UTC, datetime
from decimal import Decimal
from typing import Any
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import (
    BiologicalSex,
    EquipmentAccess,
    HeightUnit,
    LocaleCode,
    RecurringActivity,
    TrainingExperience,
    TrainingPlace,
    UserGoal,
    UserProfile,
    WeightUnit,
)
from app.modules.onboarding.domain.state import MESOCYCLE_WEEKS
from app.modules.onboarding.schemas import RecurringActivityInput
from app.modules.profile.quantities import profile_height_cm, profile_weight_kg
from app.modules.profile.schemas import (
    ProfileV2,
    QuantityOut,
    RecurringActivityOut,
    RecurringActivityPatch,
)
from app.modules.setup.domain.sleep_schedule import clamp_target_hours
from app.shared.errors import NotFoundError, UnprocessableError

SEX_TO_DB = {
    "female": BiologicalSex.female,
    "male": BiologicalSex.male,
    "prefer_not_to_say": BiologicalSex.unspecified,
}
DB_TO_SEX = {
    BiologicalSex.female: "female",
    BiologicalSex.male: "male",
    BiologicalSex.unspecified: "prefer_not_to_say",
    BiologicalSex.other: "prefer_not_to_say",
}


async def active_activities(session: AsyncSession, user_id: UUID) -> list[RecurringActivity]:
    rows = await session.scalars(
        select(RecurringActivity)
        .where(RecurringActivity.user_id == user_id, RecurringActivity.deleted_at.is_(None))
        .order_by(RecurringActivity.kind)
    )
    return list(rows.all())


def activity_out(row: RecurringActivity) -> RecurringActivityOut:
    return RecurringActivityOut(
        id=str(row.id),
        client_id=str(row.client_id),
        kind=row.kind.value,
        weekdays=sorted(row.weekdays),
        minutes=row.minutes,
        effort=row.effort.value,
        updated_at=row.updated_at.isoformat(),
    )


async def build_profile_v2(session: AsyncSession, profile: UserProfile) -> ProfileV2:
    activities = await active_activities(session, profile.user_id)
    experience = profile.training_experience.value if profile.training_experience else None
    days = profile.training_days_per_week
    sleep = float(profile.target_sleep_hours)
    weight_v3 = (
        QuantityOut(value=float(profile.weight_value), unit=profile.weight_unit.value)
        if profile.weight_value is not None and profile.weight_unit is not None
        else None
    )
    height_v3 = (
        QuantityOut(value=float(profile.height_value), unit=profile.height_unit.value)
        if profile.height_value is not None and profile.height_unit is not None
        else None
    )
    return ProfileV2(
        birth_year=profile.birth_year,
        sex=DB_TO_SEX[profile.biological_sex] if profile.birth_year is not None else None,
        weight_kg=profile_weight_kg(profile),
        height_cm=profile_height_cm(profile),
        unit_system=profile.unit_system.value if profile.unit_system else None,
        weight=weight_v3,
        height=height_v3,
        goal=profile.goal.value,
        training_experience=experience,
        days_per_week=days,
        training_weekdays=sorted(profile.training_weekdays) if profile.training_weekdays else None,
        session_minutes=profile.session_minutes,
        equipment=(
            "full_gym"
            if profile.training_place is not None and profile.training_place.value == "gym"
            else "bodyweight"
        ),
        other_activities=sorted({a.kind.value for a in activities}),
        sleep_baseline_hours=sleep,
        weight_tracking_enabled=profile.weight_tracking_enabled,
        locale=profile.locale.value,
        country=profile.country,
        training_status=experience,
        mesocycle_weeks=MESOCYCLE_WEEKS.get(experience) if experience else None,
        training_days_per_week=days,
        target_sleep_hours=sleep,
    )


def apply_profile_values(profile: UserProfile, values: dict[str, Any]) -> None:
    """Map API field names onto columns. `values` is already validated."""
    for name, value in values.items():
        if name == "birth_year":
            profile.birth_year = value
        elif name == "sex":
            profile.biological_sex = SEX_TO_DB[value]
        elif name == "weight_kg":
            kg = Decimal(str(value)).quantize(Decimal("0.1"))
            profile.weight_value = kg
            profile.weight_unit = WeightUnit.kg
        elif name == "height_cm":
            profile.height_value = Decimal(str(value))
            profile.height_unit = HeightUnit.cm
        elif name == "goal":
            profile.goal = UserGoal(value)
        elif name == "training_experience":
            profile.training_experience = TrainingExperience(value)
        elif name in ("days_per_week", "training_days_per_week"):
            profile.training_days_per_week = value
        elif name == "training_weekdays":
            profile.training_weekdays = sorted(value) if value is not None else None
        elif name == "session_minutes":
            profile.session_minutes = value
        elif name == "equipment":
            access = EquipmentAccess(value)
            profile.training_place = (
                TrainingPlace.gym if access == EquipmentAccess.full_gym else TrainingPlace.home
            )
        elif name in ("sleep_baseline_hours", "target_sleep_hours"):
            # Usual hours become a 7–9 h target (investigation/08 §4; PRD C8).
            profile.target_sleep_hours = clamp_target_hours(float(value))
        elif name == "weight_tracking_enabled":
            if value and profile.weight_tracking_locked_at is not None:
                raise UnprocessableError(
                    "Weight tracking is locked for this account",
                    code="weight_tracking_locked",
                    fields=["weight_tracking_enabled"],
                )
            profile.weight_tracking_enabled = value
        elif name == "locale":
            profile.locale = LocaleCode(value)
        elif name == "country":
            profile.country = value
        else:
            raise KeyError(name)
    profile.updated_at = datetime.now(UTC)


async def replace_activities(
    session: AsyncSession,
    user_id: UUID,
    items: list[RecurringActivityInput],
    updated_at: datetime | None = None,
) -> None:
    """Atomically make the active set equal to `items` (upsert by client_id, soft-delete the rest)."""
    now = datetime.now(UTC)
    client_ts = updated_at or now
    existing = list(
        (
            await session.scalars(
                select(RecurringActivity).where(RecurringActivity.user_id == user_id)
            )
        ).all()
    )
    by_client = {row.client_id: row for row in existing}
    incoming_by_kind = {item.kind: item for item in items}

    for row in existing:
        if row.deleted_at is not None:
            continue
        keep = incoming_by_kind.get(row.kind)
        if keep is None or keep.client_id != row.client_id:
            row.deleted_at = now
            row.server_updated_at = now
    # Soft deletes first so the partial unique index on (user_id, kind) never collides.
    await session.flush()

    for item in items:
        existing_row = by_client.get(item.client_id)
        if existing_row is None:
            session.add(
                RecurringActivity(
                    user_id=user_id,
                    client_id=item.client_id,
                    kind=item.kind,
                    weekdays=list(item.weekdays),
                    minutes=item.minutes,
                    effort=item.effort,
                    updated_at=client_ts,
                    server_updated_at=now,
                )
            )
        else:
            existing_row.kind = item.kind
            existing_row.weekdays = list(item.weekdays)
            existing_row.minutes = item.minutes
            existing_row.effort = item.effort
            existing_row.deleted_at = None
            existing_row.updated_at = client_ts
            existing_row.server_updated_at = now
    await session.flush()


async def _owned_activity(
    session: AsyncSession, user_id: UUID, activity_id: UUID
) -> RecurringActivity:
    row = await session.scalar(
        select(RecurringActivity).where(
            RecurringActivity.id == activity_id,
            RecurringActivity.user_id == user_id,
            RecurringActivity.deleted_at.is_(None),
        )
    )
    if row is None:
        raise NotFoundError("Recurring activity not found")
    return row


async def patch_activity(
    session: AsyncSession, user_id: UUID, activity_id: UUID, patch: RecurringActivityPatch
) -> RecurringActivity:
    row = await _owned_activity(session, user_id, activity_id)
    now = datetime.now(UTC)
    if patch.weekdays is not None:
        row.weekdays = list(patch.weekdays)
    if patch.minutes is not None:
        row.minutes = patch.minutes
    if patch.effort is not None:
        row.effort = patch.effort
    row.updated_at = now
    row.server_updated_at = now
    await session.commit()
    return row


async def delete_activity(session: AsyncSession, user_id: UUID, activity_id: UUID) -> None:
    row = await _owned_activity(session, user_id, activity_id)
    now = datetime.now(UTC)
    row.deleted_at = now
    row.updated_at = now
    row.server_updated_at = now
    await session.commit()
