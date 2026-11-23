"""Persist a generated plan as `training_plans` + `plan_sessions` (TRD §13.1)."""

from __future__ import annotations

from datetime import UTC, date, datetime, timedelta
from typing import Any, cast
from uuid import UUID, uuid4

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import (
    HealthScreening,
    PlanSession,
    PlanStatus,
    RecurringActivity,
    SessionKind,
    TrainingPlan,
    UserProfile,
)
from app.modules.onboarding.domain.state import effective_screening_status
from app.modules.plan.domain.engine import Plan, generate_plan
from app.modules.plan.domain.hash import inputs_hash, output_hash
from app.modules.plan.snapshot import allowlist_inputs_snapshot, snapshot_for_store
from app.modules.plan.templates import TemplateVersion, load_plan_templates


def iso_monday(day: date) -> date:
    return day - timedelta(days=day.weekday())


def mesocycle_bounds(starts_on: date, mesocycle_weeks: int) -> tuple[date, date]:
    start = iso_monday(starts_on)
    end = start + timedelta(days=mesocycle_weeks * 7 - 1)
    return start, end


def scheduled_on(starts_on: date, week_index: int, weekday: int) -> date:
    return starts_on + timedelta(days=(week_index - 1) * 7 + (weekday - 1))


async def current_screening(session: AsyncSession, user_id: UUID) -> HealthScreening | None:
    return cast(
        HealthScreening | None,
        await session.scalar(
            select(HealthScreening).where(
                HealthScreening.user_id == user_id,
                HealthScreening.superseded_at.is_(None),
            )
        ),
    )


async def server_effective_screening_status(
    session: AsyncSession, user_id: UUID
) -> str | None:
    row = await current_screening(session, user_id)
    if row is None:
        return None
    return effective_screening_status(row.status.value, row.clearance_confirmed_at)


async def plan_writes_allowed(session: AsyncSession, user_id: UUID) -> bool:
    """Onboarding complete AND server effective status is cleared (BSEC-B-001)."""
    from app.modules.config.flags import get_flags
    from app.modules.onboarding.domain.state import is_v3_flow, profile_onboarding_variant

    profile = await session.get(UserProfile, user_id)
    if profile is None or profile.onboarding_completed_at is None or profile.blocked_at is not None:
        return False
    if get_flags()["v3_training_setup"] and is_v3_flow(profile_onboarding_variant(profile)):
        if profile.training_setup_completed_at is None:
            return False
    return await server_effective_screening_status(session, user_id) == "cleared"


async def supersede_active_plans(
    session: AsyncSession, user_id: UUID, now: datetime
) -> int:
    """Revoke active plans; keep rows for export (BSEC-B-002)."""
    rows = list(
        (
            await session.scalars(
                select(TrainingPlan).where(
                    TrainingPlan.user_id == user_id,
                    TrainingPlan.status == PlanStatus.active,
                    TrainingPlan.deleted_at.is_(None),
                )
            )
        ).all()
    )
    for row in rows:
        row.status = PlanStatus.superseded
        row.updated_at = now
        row.server_updated_at = now
    if rows:
        await session.flush()
    return len(rows)


async def persistable_snapshot(
    session: AsyncSession,
    user_id: UUID,
    client_raw: Any,
    *,
    starts_on: date,
    effective_status: str | None,
) -> dict[str, Any]:
    """Rebuild from server profile when present; always allowlist + DB screening status."""
    profile = await session.get(UserProfile, user_id)
    activities = list(
        (
            await session.scalars(
                select(RecurringActivity).where(
                    RecurringActivity.user_id == user_id,
                    RecurringActivity.deleted_at.is_(None),
                )
            )
        ).all()
    )
    if profile is not None:
        rebuilt: dict[str, Any] = {
            "goal": profile.goal.value,
            "days_per_week": profile.training_days_per_week,
            "training_weekdays": list(profile.training_weekdays or []),
            "recurring_activities": [
                {
                    "kind": row.kind.value,
                    "weekdays": list(row.weekdays),
                    "minutes": row.minutes,
                    "effort": row.effort.value,
                    "id": str(row.id),
                }
                for row in activities
            ],
            "starts_on": starts_on.isoformat(),
        }
        if profile.training_experience is not None:
            rebuilt["training_status"] = profile.training_experience.value
        if profile.session_minutes is not None:
            rebuilt["session_minutes"] = profile.session_minutes
        if profile.training_place is not None:
            rebuilt["equipment"] = (
                "full_gym" if profile.training_place.value == "gym" else "bodyweight"
            )
        if effective_status is not None:
            rebuilt["effective_screening_status"] = effective_status
        return allowlist_inputs_snapshot(rebuilt)

    stripped = allowlist_inputs_snapshot(client_raw if isinstance(client_raw, dict) else {})
    stripped["starts_on"] = starts_on.isoformat()
    if effective_status is not None:
        stripped["effective_screening_status"] = effective_status
    else:
        stripped.pop("effective_screening_status", None)
    return stripped


async def insert_plan_rows(
    session: AsyncSession,
    *,
    user_id: UUID,
    plan: Plan,
    inputs: dict[str, Any],
    starts_on: date,
    plan_client_id: UUID,
    activity_id_by_kind: dict[str, UUID],
    now: datetime,
    version: int = 1,
) -> TrainingPlan:
    start, end = mesocycle_bounds(starts_on, int(plan["mesocycle_weeks"]))
    row = TrainingPlan(
        user_id=user_id,
        client_id=plan_client_id,
        version=version,
        status=PlanStatus.active,
        template_version=plan["template_version"],
        generator_version=plan["generator_version"],
        inputs_snapshot=snapshot_for_store(inputs, start),
        inputs_hash=inputs_hash(inputs),
        output_hash=output_hash(plan),
        mesocycle_weeks=int(plan["mesocycle_weeks"]),
        starts_on=start,
        ends_on=end,
        updated_at=now,
        server_updated_at=now,
    )
    session.add(row)
    await session.flush()

    for week in plan["weeks"]:
        for item in week["sessions"]:
            kind = str(item["kind"])
            activity_kind = item.get("recurring_activity_kind")
            recurring_id = activity_id_by_kind.get(str(activity_kind)) if activity_kind else None
            session.add(
                PlanSession(
                    plan_id=row.id,
                    user_id=user_id,
                    client_id=uuid4(),
                    week_index=int(week["week_index"]),
                    day_index=int(item["day_index"]),
                    weekday=int(item["weekday"]),
                    scheduled_on=scheduled_on(start, int(week["week_index"]), int(item["weekday"])),
                    kind=SessionKind(kind),
                    name_key=str(item["name_key"]),
                    planned_minutes=int(item["planned_minutes"]),
                    exercises=list(item.get("exercises") or []),
                    recurring_activity_id=recurring_id,
                    priority=False,
                    updated_at=now,
                    server_updated_at=now,
                )
            )
    await session.flush()
    return row


async def create_initial_plan(
    session: AsyncSession,
    *,
    user_id: UUID,
    inputs: dict[str, Any],
    plan_client_id: UUID | None,
    activity_id_by_kind: dict[str, UUID],
    now: datetime | None = None,
    today: date | None = None,
    template_version: TemplateVersion = "plan_templates.v1",
) -> TrainingPlan:
    templates = load_plan_templates(template_version)
    plan = generate_plan(inputs, templates)
    stamp = now or datetime.now(UTC)
    start = iso_monday(today or stamp.date())
    return await insert_plan_rows(
        session,
        user_id=user_id,
        plan=plan,
        inputs=inputs,
        starts_on=start,
        plan_client_id=plan_client_id or uuid4(),
        activity_id_by_kind=activity_id_by_kind,
        now=stamp,
    )
