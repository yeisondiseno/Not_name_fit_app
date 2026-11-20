"""Validation and upsert helpers for walk/complementary/rest logs."""

from __future__ import annotations

from datetime import UTC, date, datetime
from typing import Any
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import ComplementaryLog, PlanSession, PlanStatus, RestLog, TrainingPlan, WalkLog
from app.modules.logs.sync_guards import (
    assert_date_in_window,
    assert_day_quota,
    effective_client_updated_at,
)
from app.modules.plan.domain.complementary_exercises import (
    COMPLEMENTARY_EXERCISE_IDS,
    MAX_COMPLEMENTARY_EXERCISE_ID_LEN,
)
from app.shared.errors import UnprocessableError

_WALK_STATES = frozenset({"done", "skipped"})
_WALK_MODES = frozenset({"minutes", "steps"})
_COMP_STATES = frozenset({"done", "partial", "skipped"})
_ITEM_STATES = frozenset({"done", "skipped"})


def _parse_walk_payload(record: dict[str, Any]) -> dict[str, Any]:
    state = record.get("state")
    if state not in _WALK_STATES:
        raise UnprocessableError("Invalid walk state", fields=["state"])
    row: dict[str, Any] = {
        "state": state,
        "input_mode": None,
        "minutes": None,
        "steps": None,
        "level_applied": None,
    }
    if state == "skipped":
        return row
    mode = record.get("input_mode")
    if mode not in _WALK_MODES:
        raise UnprocessableError("Invalid walk input_mode", fields=["input_mode"])
    level = record.get("level_applied")
    if not isinstance(level, int) or level < 1 or level > 3:
        raise UnprocessableError("level_applied required for done walk", fields=["level_applied"])
    row["input_mode"] = mode
    row["level_applied"] = level
    if mode == "minutes":
        minutes = record.get("minutes")
        if not isinstance(minutes, int) or minutes < 1 or minutes > 600:
            raise UnprocessableError("Invalid walk minutes", fields=["minutes"])
        row["minutes"] = minutes
    else:
        steps = record.get("steps")
        if not isinstance(steps, int) or steps < 1 or steps > 60000:
            raise UnprocessableError("Invalid walk steps", fields=["steps"])
        row["steps"] = steps
    return row


def _parse_complementary_items(items: Any) -> list[dict[str, str]]:
    if not isinstance(items, list):
        raise UnprocessableError("Invalid complementary items", fields=["items"])
    if len(items) > 8:
        raise UnprocessableError("Too many complementary items", fields=["items"])
    parsed: list[dict[str, str]] = []
    for item in items:
        if not isinstance(item, dict):
            raise UnprocessableError("Invalid complementary item", fields=["items"])
        exercise_id = item.get("exercise_id")
        item_state = item.get("state")
        if not isinstance(exercise_id, str) or not exercise_id:
            raise UnprocessableError("Invalid exercise_id", fields=["items"])
        if len(exercise_id) > MAX_COMPLEMENTARY_EXERCISE_ID_LEN:
            raise UnprocessableError("exercise_id too long", fields=["items"])
        if exercise_id not in COMPLEMENTARY_EXERCISE_IDS:
            raise UnprocessableError("Unknown complementary exercise_id", fields=["items"])
        if item_state not in _ITEM_STATES:
            raise UnprocessableError("Invalid item state", fields=["items"])
        if len(item.keys() - {"exercise_id", "state"}) > 0:
            raise UnprocessableError("Extra keys on complementary item", fields=["items"])
        parsed.append({"exercise_id": exercise_id, "state": item_state})
    return parsed


async def _active_walk_level(session: AsyncSession, user_id: UUID) -> int | None:
    plan = await session.scalar(
        select(TrainingPlan.walk_level).where(
            TrainingPlan.user_id == user_id,
            TrainingPlan.status == PlanStatus.active,
            TrainingPlan.deleted_at.is_(None),
        )
    )
    if plan is None:
        return None
    return int(plan)


async def _owned_plan_session(
    session: AsyncSession, user_id: UUID, client_id: UUID | None
) -> UUID | None:
    if client_id is None:
        return None
    found = await session.scalar(
        select(PlanSession.client_id).where(
            PlanSession.user_id == user_id,
            PlanSession.client_id == client_id,
            PlanSession.deleted_at.is_(None),
        )
    )
    if found is None:
        raise UnprocessableError("Unknown plan session", fields=["plan_session_client_id"])
    return client_id


async def upsert_walk_log(session: AsyncSession, user_id: UUID, record: dict[str, Any]) -> date:
    now = datetime.now(UTC)
    day = date.fromisoformat(record["date"])
    assert_date_in_window(day)
    client_id = UUID(record["client_id"])
    await assert_day_quota(
        session,
        WalkLog,
        user_id,
        day,
        exclude_client_id=client_id,
        table_key="walk_logs",
    )
    walk = _parse_walk_payload(record)
    if walk["state"] == "done":
        expected_level = await _active_walk_level(session, user_id)
        if expected_level is None:
            raise UnprocessableError("No active plan for walk log", fields=["level_applied"])
        if walk["level_applied"] != expected_level:
            raise UnprocessableError("level_applied must match plan walk_level", fields=["level_applied"])
    plan_session_id = await _owned_plan_session(
        session, user_id, UUID(record["plan_session_client_id"]) if record.get("plan_session_client_id") else None
    )
    updated = effective_client_updated_at(parse_dt(record["updated_at"]), now)
    stmt = insert(WalkLog).values(
        user_id=user_id,
        client_id=client_id,
        date=day,
        state=walk["state"],
        input_mode=walk["input_mode"],
        minutes=walk["minutes"],
        steps=walk["steps"],
        level_applied=walk["level_applied"],
        plan_session_client_id=plan_session_id,
        updated_at=updated,
        deleted_at=parse_dt(record["deleted_at"]) if record.get("deleted_at") else None,
        server_updated_at=now,
    )
    stmt = stmt.on_conflict_do_update(
        index_elements=["user_id", "client_id"],
        set_={
            "date": stmt.excluded.date,
            "state": stmt.excluded.state,
            "input_mode": stmt.excluded.input_mode,
            "minutes": stmt.excluded.minutes,
            "steps": stmt.excluded.steps,
            "level_applied": stmt.excluded.level_applied,
            "plan_session_client_id": stmt.excluded.plan_session_client_id,
            "updated_at": stmt.excluded.updated_at,
            "deleted_at": stmt.excluded.deleted_at,
            "server_updated_at": stmt.excluded.server_updated_at,
        },
        where=WalkLog.updated_at <= stmt.excluded.updated_at,
    )
    await session.execute(stmt)
    return day


async def upsert_complementary_log(session: AsyncSession, user_id: UUID, record: dict[str, Any]) -> date:
    now = datetime.now(UTC)
    day = date.fromisoformat(record["date"])
    assert_date_in_window(day)
    client_id = UUID(record["client_id"])
    await assert_day_quota(
        session,
        ComplementaryLog,
        user_id,
        day,
        exclude_client_id=client_id,
        table_key="complementary_logs",
    )
    state = record.get("state")
    if state not in _COMP_STATES:
        raise UnprocessableError("Invalid complementary state", fields=["state"])
    items = _parse_complementary_items(record.get("items") or [])
    plan_session_id = await _owned_plan_session(
        session, user_id, UUID(record["plan_session_client_id"]) if record.get("plan_session_client_id") else None
    )
    updated = effective_client_updated_at(parse_dt(record["updated_at"]), now)
    stmt = insert(ComplementaryLog).values(
        user_id=user_id,
        client_id=client_id,
        date=day,
        state=state,
        items=items,
        plan_session_client_id=plan_session_id,
        updated_at=updated,
        deleted_at=parse_dt(record["deleted_at"]) if record.get("deleted_at") else None,
        server_updated_at=now,
    )
    stmt = stmt.on_conflict_do_update(
        index_elements=["user_id", "client_id"],
        set_={
            "date": stmt.excluded.date,
            "state": stmt.excluded.state,
            "items": stmt.excluded.items,
            "plan_session_client_id": stmt.excluded.plan_session_client_id,
            "updated_at": stmt.excluded.updated_at,
            "deleted_at": stmt.excluded.deleted_at,
            "server_updated_at": stmt.excluded.server_updated_at,
        },
        where=ComplementaryLog.updated_at <= stmt.excluded.updated_at,
    )
    await session.execute(stmt)
    return day


async def upsert_rest_log(session: AsyncSession, user_id: UUID, record: dict[str, Any]) -> date:
    now = datetime.now(UTC)
    day = date.fromisoformat(record["date"])
    assert_date_in_window(day)
    client_id = UUID(record["client_id"])
    updated = effective_client_updated_at(parse_dt(record["updated_at"]), now)
    stmt = insert(RestLog).values(
        user_id=user_id,
        client_id=client_id,
        date=day,
        updated_at=updated,
        deleted_at=parse_dt(record["deleted_at"]) if record.get("deleted_at") else None,
        server_updated_at=now,
    )
    stmt = stmt.on_conflict_do_update(
        index_elements=["user_id", "client_id"],
        set_={
            "date": stmt.excluded.date,
            "updated_at": stmt.excluded.updated_at,
            "deleted_at": stmt.excluded.deleted_at,
            "server_updated_at": stmt.excluded.server_updated_at,
        },
        where=RestLog.updated_at <= stmt.excluded.updated_at,
    )
    await session.execute(stmt)
    return day


def parse_dt(value: str) -> datetime:
    dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if dt.tzinfo is None:
        return dt.replace(tzinfo=UTC)
    return dt