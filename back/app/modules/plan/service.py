"""Persist a generated plan as `training_plans` + `plan_sessions` (TRD §13.1)."""

from __future__ import annotations

from datetime import UTC, date, datetime, timedelta
from typing import Any
from uuid import UUID, uuid4

from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import PlanSession, PlanStatus, SessionKind, TrainingPlan
from app.modules.plan.domain.engine import Plan, generate_plan
from app.modules.plan.domain.hash import inputs_hash, output_hash
from app.modules.plan.templates import load_plan_templates


def iso_monday(day: date) -> date:
    return day - timedelta(days=day.weekday())


def mesocycle_bounds(starts_on: date, mesocycle_weeks: int) -> tuple[date, date]:
    start = iso_monday(starts_on)
    end = start + timedelta(days=mesocycle_weeks * 7 - 1)
    return start, end


def scheduled_on(starts_on: date, week_index: int, weekday: int) -> date:
    return starts_on + timedelta(days=(week_index - 1) * 7 + (weekday - 1))


def snapshot_for_store(inputs: dict[str, Any], starts_on: date) -> dict[str, Any]:
    """Persist-time snapshot; hashes still exclude `starts_on` and activity ids."""
    payload = dict(inputs)
    payload["starts_on"] = starts_on.isoformat()
    return payload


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
) -> TrainingPlan:
    start, end = mesocycle_bounds(starts_on, int(plan["mesocycle_weeks"]))
    row = TrainingPlan(
        user_id=user_id,
        client_id=plan_client_id,
        version=1,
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
) -> TrainingPlan:
    templates = load_plan_templates()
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
