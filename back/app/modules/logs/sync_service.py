from datetime import UTC, date, datetime, time
from decimal import Decimal
from typing import Any, cast
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import (
    BodyWeightLog,
    ComplementaryLog,
    DailyCheckin,
    ExerciseLog,
    NutritionCheckin,
    PainArea,
    PlanSession,
    PlanStatus,
    RecoveryScore,
    RecurringActivity,
    RestLog,
    SessionKind,
    SessionOutcome,
    SleepLog,
    TrainingPlan,
    UserProfile,
    WalkLog,
    WorkoutLog,
    WorkoutSource,
    WorkoutType,
)
from app.logging_config import get_logger
from app.modules.logs.body_weight import log_weight_kg
from app.modules.logs.routine_logs import (
    upsert_complementary_log,
    upsert_rest_log,
    upsert_walk_log,
)
from app.modules.logs.set_logs import (
    assert_workout_parent_exists,
    assert_workout_set_quota,
    parse_set_payload,
    parse_workout_session_fields,
    recompute_outcome,
    recompute_workout_outcomes,
)
from app.modules.logs.sync_guards import (
    assert_push_table_cap,
    assert_touched_dates_cap,
)
from app.modules.pain.sync import pain_row_to_pull, upsert_pain_area
from app.modules.plan.domain.day_kinds import validate_day_kinds_shape
from app.modules.plan.service import (
    persistable_snapshot,
    plan_writes_allowed,
    server_effective_screening_status,
)
from app.modules.plan.walk_level_sync import offered_walk_levels
from app.modules.recovery.recompute import recompute_dates
from app.modules.setup.domain.sleep_schedule import parse_hhmm
from app.modules.setup.guards import assert_strength_writes_allowed
from app.shared.errors import UnprocessableError

logger = get_logger(__name__)

_OUTCOMES = {item.value for item in SessionOutcome}
_SOURCES = {item.value for item in WorkoutSource}
_BANDS = {"green", "yellow", "red"}
_PLAN_STATUSES = {item.value for item in PlanStatus}
_SESSION_KINDS = {item.value for item in SessionKind}


def parse_dt(value: str) -> datetime:
    dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if dt.tzinfo is None:
        return dt.replace(tzinfo=UTC)
    return dt


def _optional_uuid(value: Any) -> UUID | None:
    if value is None or value == "":
        return None
    try:
        return UUID(str(value))
    except (ValueError, TypeError) as exc:
        raise UnprocessableError("Invalid id", fields=["client_id"]) from exc


def _required_uuid(value: Any, field: str) -> UUID:
    parsed = _optional_uuid(value)
    if parsed is None:
        raise UnprocessableError("Invalid id", fields=[field])
    return parsed


def _optional_hhmm(record: dict[str, Any], key: str) -> time | None:
    raw = record.get(key)
    if raw is None or raw == "":
        return None
    try:
        return parse_hhmm(str(raw))
    except ValueError as exc:
        raise UnprocessableError("Invalid time", fields=[key]) from exc


async def upsert_sleep(session: AsyncSession, user_id: UUID, record: dict[str, Any]) -> date:
    now = datetime.now(UTC)
    stmt = insert(SleepLog).values(
        user_id=user_id,
        client_id=UUID(record["client_id"]),
        date=date.fromisoformat(record["date"]),
        hours=record["hours"],
        quality=record["quality"],
        bed_time=_optional_hhmm(record, "bed_time"),
        wake_time=_optional_hhmm(record, "wake_time"),
        updated_at=parse_dt(record["updated_at"]),
        deleted_at=parse_dt(record["deleted_at"]) if record.get("deleted_at") else None,
        server_updated_at=now,
    )
    stmt = stmt.on_conflict_do_update(
        index_elements=["user_id", "client_id"],
        set_={
            "date": stmt.excluded.date,
            "hours": stmt.excluded.hours,
            "quality": stmt.excluded.quality,
            "bed_time": stmt.excluded.bed_time,
            "wake_time": stmt.excluded.wake_time,
            "updated_at": stmt.excluded.updated_at,
            "deleted_at": stmt.excluded.deleted_at,
            "server_updated_at": stmt.excluded.server_updated_at,
        },
        where=SleepLog.updated_at <= stmt.excluded.updated_at,
    )
    await session.execute(stmt)
    return date.fromisoformat(record["date"])


def _workout_source(record: dict[str, Any]) -> WorkoutSource:
    raw = record.get("source") or WorkoutSource.free.value
    if raw not in _SOURCES:
        raise UnprocessableError("Invalid source", fields=["source"])
    return WorkoutSource(raw)


def _workout_outcome(record: dict[str, Any]) -> SessionOutcome | None:
    raw = record.get("outcome")
    if raw is None or raw == "":
        return None
    if raw not in _OUTCOMES:
        raise UnprocessableError("Invalid outcome", fields=["outcome"])
    return SessionOutcome(raw)


def _band_applied(record: dict[str, Any]) -> str | None:
    raw = record.get("band_applied")
    if raw is None or raw == "":
        return None
    if raw not in _BANDS:
        raise UnprocessableError("Invalid band", fields=["band_applied"])
    return str(raw)


async def upsert_workout(session: AsyncSession, user_id: UUID, record: dict[str, Any]) -> date:
    now = datetime.now(UTC)
    workout_type = WorkoutType(record["type"])
    session_fields = parse_workout_session_fields(record)
    client_outcome = record.get("outcome")
    sets_planned = session_fields.get("sets_planned")
    sets_done = session_fields.get("sets_done")
    outcome = _workout_outcome(record)
    if (
        client_outcome in {SessionOutcome.done.value, SessionOutcome.adjusted.value}
        and isinstance(sets_planned, int)
        and isinstance(sets_done, int)
        and sets_planned > 0
    ):
        outcome = recompute_outcome(
            client_outcome=str(client_outcome),
            sets_planned=sets_planned,
            working_total=sets_planned,
            working_done=sets_done,
        )
    stmt = insert(WorkoutLog).values(
        user_id=user_id,
        client_id=UUID(record["client_id"]),
        date=date.fromisoformat(record["date"]),
        type=workout_type,
        duration_min=record["duration_min"],
        rpe=record["rpe"],
        plan_session_client_id=_optional_uuid(record.get("plan_session_client_id")),
        outcome=outcome,
        session_type=session_fields.get("session_type"),
        place=session_fields.get("place"),
        sets_done=session_fields.get("sets_done"),
        sets_planned=session_fields.get("sets_planned"),
        substitution_count=session_fields.get("substitution_count", 0),
        band_applied=_band_applied(record),
        source=_workout_source(record),
        updated_at=parse_dt(record["updated_at"]),
        deleted_at=parse_dt(record["deleted_at"]) if record.get("deleted_at") else None,
        server_updated_at=now,
    )
    stmt = stmt.on_conflict_do_update(
        index_elements=["user_id", "client_id"],
        set_={
            "date": stmt.excluded.date,
            "type": stmt.excluded.type,
            "duration_min": stmt.excluded.duration_min,
            "rpe": stmt.excluded.rpe,
            "plan_session_client_id": stmt.excluded.plan_session_client_id,
            "outcome": stmt.excluded.outcome,
            "session_type": stmt.excluded.session_type,
            "place": stmt.excluded.place,
            "sets_done": stmt.excluded.sets_done,
            "sets_planned": stmt.excluded.sets_planned,
            "substitution_count": stmt.excluded.substitution_count,
            "band_applied": stmt.excluded.band_applied,
            "source": stmt.excluded.source,
            "updated_at": stmt.excluded.updated_at,
            "deleted_at": stmt.excluded.deleted_at,
            "server_updated_at": stmt.excluded.server_updated_at,
        },
        where=WorkoutLog.updated_at <= stmt.excluded.updated_at,
    )
    await session.execute(stmt)
    return date.fromisoformat(record["date"])


async def upsert_checkin(session: AsyncSession, user_id: UUID, record: dict[str, Any]) -> date:
    now = datetime.now(UTC)
    pain_reported = bool(record.get("pain_reported", False))
    stmt = insert(DailyCheckin).values(
        user_id=user_id,
        client_id=UUID(record["client_id"]),
        date=date.fromisoformat(record["date"]),
        energy=record["energy"],
        mood=record["mood"],
        soreness=record["soreness"],
        pain_reported=pain_reported,
        updated_at=parse_dt(record["updated_at"]),
        deleted_at=parse_dt(record["deleted_at"]) if record.get("deleted_at") else None,
        server_updated_at=now,
    )
    stmt = stmt.on_conflict_do_update(
        index_elements=["user_id", "client_id"],
        set_={
            "date": stmt.excluded.date,
            "energy": stmt.excluded.energy,
            "mood": stmt.excluded.mood,
            "soreness": stmt.excluded.soreness,
            "pain_reported": stmt.excluded.pain_reported,
            "updated_at": stmt.excluded.updated_at,
            "deleted_at": stmt.excluded.deleted_at,
            "server_updated_at": stmt.excluded.server_updated_at,
        },
        where=DailyCheckin.updated_at <= stmt.excluded.updated_at,
    )
    await session.execute(stmt)
    return date.fromisoformat(record["date"])


async def upsert_nutrition(session: AsyncSession, user_id: UUID, record: dict[str, Any]) -> date:
    now = datetime.now(UTC)
    hydration = record.get("hydration")
    stmt = insert(NutritionCheckin).values(
        user_id=user_id,
        client_id=UUID(record["client_id"]),
        date=date.fromisoformat(record["date"]),
        adherence=record["adherence"],
        hydration=hydration,
        updated_at=parse_dt(record["updated_at"]),
        deleted_at=parse_dt(record["deleted_at"]) if record.get("deleted_at") else None,
        server_updated_at=now,
    )
    stmt = stmt.on_conflict_do_update(
        index_elements=["user_id", "client_id"],
        set_={
            "date": stmt.excluded.date,
            "adherence": stmt.excluded.adherence,
            "hydration": stmt.excluded.hydration,
            "updated_at": stmt.excluded.updated_at,
            "deleted_at": stmt.excluded.deleted_at,
            "server_updated_at": stmt.excluded.server_updated_at,
        },
        where=NutritionCheckin.updated_at <= stmt.excluded.updated_at,
    )
    await session.execute(stmt)
    return date.fromisoformat(record["date"])


async def upsert_body_weight(session: AsyncSession, user_id: UUID, record: dict[str, Any]) -> date:
    measured = date.fromisoformat(record["measured_on"])
    profile = await session.get(UserProfile, user_id)
    if profile is not None and profile.weight_tracking_locked_at is not None:
        return measured
    now = datetime.now(UTC)
    from decimal import Decimal as Dec

    from app.db.models import WeightUnit as WU

    kg = Dec(str(record["weight_kg"])).quantize(Dec("0.1"))
    stmt = insert(BodyWeightLog).values(
        user_id=user_id,
        client_id=UUID(record["client_id"]),
        measured_on=date.fromisoformat(record["measured_on"]),
        weight_value=kg,
        weight_unit=WU.kg,
        updated_at=parse_dt(record["updated_at"]),
        deleted_at=parse_dt(record["deleted_at"]) if record.get("deleted_at") else None,
        server_updated_at=now,
    )
    stmt = stmt.on_conflict_do_update(
        index_elements=["user_id", "client_id"],
        set_={
            "measured_on": stmt.excluded.measured_on,
            "weight_value": stmt.excluded.weight_value,
            "weight_unit": stmt.excluded.weight_unit,
            "updated_at": stmt.excluded.updated_at,
            "deleted_at": stmt.excluded.deleted_at,
            "server_updated_at": stmt.excluded.server_updated_at,
        },
        where=BodyWeightLog.updated_at <= stmt.excluded.updated_at,
    )
    await session.execute(stmt)
    return measured


async def _active_plan(session: AsyncSession, user_id: UUID) -> TrainingPlan | None:
    return cast(
        TrainingPlan | None,
        await session.scalar(
            select(TrainingPlan).where(
                TrainingPlan.user_id == user_id,
                TrainingPlan.status == PlanStatus.active,
                TrainingPlan.deleted_at.is_(None),
            )
        ),
    )


async def _plan_by_client(
    session: AsyncSession, user_id: UUID, client_id: UUID
) -> TrainingPlan | None:
    return cast(
        TrainingPlan | None,
        await session.scalar(
            select(TrainingPlan).where(
                TrainingPlan.user_id == user_id,
                TrainingPlan.client_id == client_id,
            )
        ),
    )


async def _owned_recurring_id(
    session: AsyncSession, user_id: UUID, raw: Any
) -> UUID | None:
    """Foreign ids become null (never 403). Tries server id then client_id."""
    if raw is None or raw == "":
        return None
    try:
        ident = UUID(str(raw))
    except (ValueError, TypeError):
        return None
    row = await session.scalar(
        select(RecurringActivity).where(
            RecurringActivity.user_id == user_id,
            RecurringActivity.id == ident,
        )
    )
    if row is not None:
        return row.id
    row = await session.scalar(
        select(RecurringActivity).where(
            RecurringActivity.user_id == user_id,
            RecurringActivity.client_id == ident,
        )
    )
    return row.id if row is not None else None


async def upsert_plan(
    session: AsyncSession,
    user_id: UUID,
    record: dict[str, Any],
    *,
    allowed: bool,
    effective_status: str | None,
) -> None:
    # BSEC-B-001: never persist an active plan unless onboarding is complete and cleared.
    if not allowed:
        return
    now = datetime.now(UTC)
    client_id = _required_uuid(record.get("client_id"), "client_id")
    inputs_hash = str(record["inputs_hash"])
    output_hash = str(record["output_hash"])
    active = await _active_plan(session, user_id)
    if active is not None and active.client_id != client_id and active.inputs_hash == inputs_hash:
        if active.output_hash != output_hash:
            # No payload: no hashes, no snapshot, no health.
            logger.error("plan_parity_mismatch")
        return
    if (
        active is not None
        and active.client_id == client_id
        and active.inputs_hash == inputs_hash
        and active.output_hash != output_hash
    ):
        logger.error("plan_parity_mismatch")
        return

    status_raw = record.get("status", PlanStatus.active.value)
    if status_raw not in _PLAN_STATUSES:
        raise UnprocessableError("Invalid status", fields=["status"])
    incoming_active = (
        status_raw == PlanStatus.active.value and not record.get("deleted_at")
    )
    if incoming_active and active is not None and active.client_id != client_id:
        active.status = PlanStatus.superseded
        active.server_updated_at = now
        await session.flush()

    starts_on = date.fromisoformat(record["starts_on"])
    days_per_week = int(record.get("days_per_week") or (record.get("inputs_snapshot") or {}).get("days_per_week") or 0)
    day_kinds_raw = record.get("day_kinds", "__missing__")
    if day_kinds_raw != "__missing__":
        try:
            validate_day_kinds_shape(
                day_kinds_raw,
                strength_days_per_week=days_per_week if days_per_week in (2, 3, 4) else None,
            )
        except ValueError as exc:
            raise UnprocessableError("Invalid day_kinds", fields=["day_kinds"]) from exc
    walk_level_raw = record.get("walk_level")
    if walk_level_raw is not None:
        if not isinstance(walk_level_raw, int) or walk_level_raw < 1 or walk_level_raw > 3:
            raise UnprocessableError("Invalid walk_level", fields=["walk_level"])
        strength = days_per_week if days_per_week in (2, 3, 4) else 3
        offered_levels = await offered_walk_levels(
            session,
            user_id,
            strength_days_per_week=strength,  # type: ignore[arg-type]
            chosen_level=walk_level_raw,
        )
        if walk_level_raw not in offered_levels:
            raise UnprocessableError("walk_level not offered", fields=["walk_level"])

    snapshot = await persistable_snapshot(
        session,
        user_id,
        record.get("inputs_snapshot"),
        starts_on=starts_on,
        effective_status=effective_status,
    )

    stmt = insert(TrainingPlan).values(
        user_id=user_id,
        client_id=client_id,
        version=int(record["version"]),
        status=PlanStatus(status_raw),
        template_version=str(record["template_version"]),
        generator_version=str(record["generator_version"]),
        inputs_snapshot=snapshot,
        inputs_hash=inputs_hash,
        output_hash=output_hash,
        mesocycle_weeks=int(record["mesocycle_weeks"]),
        starts_on=starts_on,
        ends_on=date.fromisoformat(record["ends_on"]),
        walk_level=int(walk_level_raw if walk_level_raw is not None else record.get("walk_level") or 2),
        day_kinds=None if day_kinds_raw == "__missing__" else day_kinds_raw,
        updated_at=parse_dt(record["updated_at"]),
        deleted_at=parse_dt(record["deleted_at"]) if record.get("deleted_at") else None,
        server_updated_at=now,
    )
    set_map = {
        "version": stmt.excluded.version,
        "status": stmt.excluded.status,
        "template_version": stmt.excluded.template_version,
        "generator_version": stmt.excluded.generator_version,
        "inputs_snapshot": stmt.excluded.inputs_snapshot,
        "inputs_hash": stmt.excluded.inputs_hash,
        "output_hash": stmt.excluded.output_hash,
        "mesocycle_weeks": stmt.excluded.mesocycle_weeks,
        "starts_on": stmt.excluded.starts_on,
        "ends_on": stmt.excluded.ends_on,
        "updated_at": stmt.excluded.updated_at,
        "deleted_at": stmt.excluded.deleted_at,
        "server_updated_at": stmt.excluded.server_updated_at,
    }
    if walk_level_raw is not None:
        set_map["walk_level"] = stmt.excluded.walk_level
    if day_kinds_raw != "__missing__":
        set_map["day_kinds"] = stmt.excluded.day_kinds
    stmt = stmt.on_conflict_do_update(
        index_elements=["user_id", "client_id"],
        set_=set_map,
        where=TrainingPlan.updated_at <= stmt.excluded.updated_at,
    )
    await session.execute(stmt)


async def upsert_plan_session(
    session: AsyncSession,
    user_id: UUID,
    record: dict[str, Any],
    *,
    allowed: bool,
) -> None:
    kind_raw = record["kind"]
    if kind_raw not in _SESSION_KINDS:
        raise UnprocessableError("Invalid kind", fields=["kind"])
    if not allowed:
        return
    now = datetime.now(UTC)
    plan_client_id = _required_uuid(
        record.get("plan_client_id") or record.get("plan_id"), "plan_client_id"
    )
    plan = await _plan_by_client(session, user_id, plan_client_id)
    if plan is None:
        plan = await session.scalar(
            select(TrainingPlan).where(TrainingPlan.user_id == user_id, TrainingPlan.id == plan_client_id)
        )
    if plan is None:
        return
    recurring_id = await _owned_recurring_id(session, user_id, record.get("recurring_activity_id"))
    stmt = insert(PlanSession).values(
        user_id=user_id,
        plan_id=plan.id,
        client_id=_required_uuid(record.get("client_id"), "client_id"),
        week_index=int(record["week_index"]),
        day_index=int(record["day_index"]),
        weekday=int(record["weekday"]),
        scheduled_on=date.fromisoformat(record["scheduled_on"]),
        kind=SessionKind(kind_raw),
        name_key=str(record["name_key"]),
        planned_minutes=int(record["planned_minutes"]),
        exercises=list(record.get("exercises") or []),
        recurring_activity_id=recurring_id,
        priority=bool(record.get("priority", False)),
        moved_from=_optional_uuid(record.get("moved_from")),
        updated_at=parse_dt(record["updated_at"]),
        deleted_at=parse_dt(record["deleted_at"]) if record.get("deleted_at") else None,
        server_updated_at=now,
    )
    stmt = stmt.on_conflict_do_update(
        index_elements=["user_id", "client_id"],
        set_={
            "plan_id": stmt.excluded.plan_id,
            "week_index": stmt.excluded.week_index,
            "day_index": stmt.excluded.day_index,
            "weekday": stmt.excluded.weekday,
            "scheduled_on": stmt.excluded.scheduled_on,
            "kind": stmt.excluded.kind,
            "name_key": stmt.excluded.name_key,
            "planned_minutes": stmt.excluded.planned_minutes,
            "exercises": stmt.excluded.exercises,
            "recurring_activity_id": stmt.excluded.recurring_activity_id,
            "priority": stmt.excluded.priority,
            "moved_from": stmt.excluded.moved_from,
            "updated_at": stmt.excluded.updated_at,
            "deleted_at": stmt.excluded.deleted_at,
            "server_updated_at": stmt.excluded.server_updated_at,
        },
        where=PlanSession.updated_at <= stmt.excluded.updated_at,
    )
    await session.execute(stmt)


async def upsert_exercise_log(
    session: AsyncSession,
    user_id: UUID,
    record: dict[str, Any],
    *,
    workout_ids_in_push: set[UUID],
) -> UUID:
    now = datetime.now(UTC)
    workout_log_client_id = _required_uuid(record.get("workout_log_client_id"), "workout_log_client_id")
    client_id = _required_uuid(record.get("client_id"), "client_id")
    await assert_workout_parent_exists(
        session, user_id, workout_log_client_id, workout_ids_in_push=workout_ids_in_push
    )
    parsed = parse_set_payload(record)
    values: dict[str, Any] = {
        "user_id": user_id,
        "client_id": client_id,
        "workout_log_client_id": workout_log_client_id,
        "exercise_id": str(record["exercise_id"]),
        "set_index": int(record["set_index"]),
        "reps": record.get("reps") if parsed.get("legacy") else parsed.get("reps", record.get("reps")),
        "rir": parsed.get("rir", record.get("rir")),
        "updated_at": parse_dt(record["updated_at"]),
        "deleted_at": parse_dt(record["deleted_at"]) if record.get("deleted_at") else None,
        "server_updated_at": now,
    }
    if parsed.get("legacy"):
        load = record.get("load_kg")
        if load is not None:
            from app.db.models import WeightUnit as LoadUnit

            values["load_value"] = Decimal(str(load))
            values["load_unit"] = LoadUnit.kg
    else:
        for key in (
            "exercise_order",
            "set_type",
            "load_kind",
            "load_value",
            "load_unit",
            "band_level",
            "seconds",
            "state",
            "pain_flag",
            "pain_area_client_id",
            "rest_seconds",
            "substituted_for_exercise_id",
            "substitution_reason",
        ):
            if key in parsed:
                values[key] = parsed[key]

    stmt = insert(ExerciseLog).values(**values)
    update_map = {key: getattr(stmt.excluded, key) for key in values if key not in ("user_id", "client_id")}
    stmt = stmt.on_conflict_do_update(
        index_elements=["user_id", "client_id"],
        set_=update_map,
        where=ExerciseLog.updated_at <= stmt.excluded.updated_at,
    )
    await session.execute(stmt)
    return workout_log_client_id


def score_to_dict(row: RecoveryScore) -> dict[str, Any]:
    return {
        "date": row.date.isoformat(),
        "value": row.value,
        "band": row.band.value,
        "confidence": row.confidence.value,
        "factors": row.factors,
        "ruleset_version": row.ruleset_version,
        "server_updated_at": row.server_updated_at.isoformat(),
    }


def _iso(value: datetime | None) -> str | None:
    return value.isoformat() if value is not None else None


async def apply_push(session: AsyncSession, user_id: UUID, payload: dict[str, Any]) -> dict[str, Any]:
    touched: set[date] = set()
    for table_key in (
        "training_plans",
        "plan_sessions",
        "sleep_logs",
        "workout_logs",
        "daily_checkins",
        "nutrition_checkins",
        "body_weight_logs",
        "exercise_logs",
        "pain_areas",
        "walk_logs",
        "complementary_logs",
        "rest_logs",
    ):
        assert_push_table_cap(table_key, list(payload.get(table_key) or []))
    if payload.get("workout_logs") or payload.get("exercise_logs"):
        await assert_strength_writes_allowed(session, user_id)
    allowed = await plan_writes_allowed(session, user_id)
    effective_status = await server_effective_screening_status(session, user_id)
    for record in payload.get("training_plans", []):
        await upsert_plan(
            session, user_id, record, allowed=allowed, effective_status=effective_status
        )
    for record in payload.get("plan_sessions", []):
        await upsert_plan_session(session, user_id, record, allowed=allowed)
    for record in payload.get("sleep_logs", []):
        touched.add(await upsert_sleep(session, user_id, record))
    for record in payload.get("workout_logs", []):
        touched.add(await upsert_workout(session, user_id, record))
    for record in payload.get("daily_checkins", []):
        touched.add(await upsert_checkin(session, user_id, record))
    for record in payload.get("nutrition_checkins", []):
        touched.add(await upsert_nutrition(session, user_id, record))
    for record in payload.get("body_weight_logs", []):
        touched.add(await upsert_body_weight(session, user_id, record))
    exercise_records = list(payload.get("exercise_logs") or [])
    workout_ids_in_push = {
        UUID(str(r["client_id"]))
        for r in payload.get("workout_logs") or []
        if not r.get("deleted_at")
    }
    batch_sets_per_workout: dict[UUID, int] = {}
    for record in exercise_records:
        if record.get("deleted_at"):
            continue
        wcid = UUID(str(record["workout_log_client_id"]))
        batch_sets_per_workout[wcid] = batch_sets_per_workout.get(wcid, 0) + 1
    for wcid, count in batch_sets_per_workout.items():
        await assert_workout_set_quota(
            session,
            user_id,
            wcid,
            exclude_client_id=None,
            incoming_same_workout=count,
        )
    touched_workout_clients: set[UUID] = set()
    for record in exercise_records:
        wcid = await upsert_exercise_log(
            session, user_id, record, workout_ids_in_push=workout_ids_in_push
        )
        touched_workout_clients.add(wcid)
    if touched_workout_clients:
        await recompute_workout_outcomes(session, user_id, touched_workout_clients)
    for record in payload.get("pain_areas", []):
        await upsert_pain_area(
            session,
            user_id,
            record,
            incoming_updated=parse_dt(record["updated_at"]),
            client_id=_required_uuid(record.get("client_id"), "client_id"),
        )
    for record in payload.get("walk_logs", []):
        touched.add(await upsert_walk_log(session, user_id, record))
    for record in payload.get("complementary_logs", []):
        touched.add(await upsert_complementary_log(session, user_id, record))
    for record in payload.get("rest_logs", []):
        touched.add(await upsert_rest_log(session, user_id, record))

    assert_touched_dates_cap(touched)
    scores = await recompute_dates(session, user_id, touched)
    await session.commit()
    return {"recovery_scores": [score_to_dict(s) for s in scores]}


async def pull_changes(
    session: AsyncSession,
    user_id: UUID,
    since: datetime | None,
) -> dict[str, Any]:
    since_dt = since or datetime.fromtimestamp(0, tz=UTC)
    cursor = since_dt

    def bump(ts: datetime) -> None:
        nonlocal cursor
        if ts > cursor:
            cursor = ts

    sleep_rows = (
        await session.scalars(
            select(SleepLog).where(
                SleepLog.user_id == user_id,
                SleepLog.server_updated_at > since_dt,
            )
        )
    ).all()
    workout_rows = (
        await session.scalars(
            select(WorkoutLog).where(
                WorkoutLog.user_id == user_id,
                WorkoutLog.server_updated_at > since_dt,
            )
        )
    ).all()
    checkin_rows = (
        await session.scalars(
            select(DailyCheckin).where(
                DailyCheckin.user_id == user_id,
                DailyCheckin.server_updated_at > since_dt,
            )
        )
    ).all()
    nutrition_rows = (
        await session.scalars(
            select(NutritionCheckin).where(
                NutritionCheckin.user_id == user_id,
                NutritionCheckin.server_updated_at > since_dt,
            )
        )
    ).all()
    body_weight_rows = (
        await session.scalars(
            select(BodyWeightLog).where(
                BodyWeightLog.user_id == user_id,
                BodyWeightLog.server_updated_at > since_dt,
            )
        )
    ).all()
    score_rows = (
        await session.scalars(
            select(RecoveryScore).where(
                RecoveryScore.user_id == user_id,
                RecoveryScore.server_updated_at > since_dt,
            )
        )
    ).all()
    plan_rows = list(
        (
            await session.scalars(
                select(TrainingPlan).where(
                    TrainingPlan.user_id == user_id,
                    TrainingPlan.server_updated_at > since_dt,
                )
            )
        ).all()
    )
    active_plan_ids: set[int] = set()
    if not await plan_writes_allowed(session, user_id):
        plan_rows = [row for row in plan_rows if row.status != PlanStatus.active]
        active_plan_ids = set(
            await session.scalars(
                select(TrainingPlan.id).where(
                    TrainingPlan.user_id == user_id,
                    TrainingPlan.status == PlanStatus.active,
                )
            )
        )
    session_rows = (
        await session.scalars(
            select(PlanSession).where(
                PlanSession.user_id == user_id,
                PlanSession.server_updated_at > since_dt,
            )
        )
    ).all()
    if active_plan_ids:
        session_rows = [row for row in session_rows if row.plan_id not in active_plan_ids]
    exercise_rows = (
        await session.scalars(
            select(ExerciseLog).where(
                ExerciseLog.user_id == user_id,
                ExerciseLog.server_updated_at > since_dt,
            )
        )
    ).all()
    pain_rows = (
        await session.scalars(
            select(PainArea).where(
                PainArea.user_id == user_id,
                PainArea.server_updated_at > since_dt,
            )
        )
    ).all()
    walk_rows = (
        await session.scalars(
            select(WalkLog).where(
                WalkLog.user_id == user_id,
                WalkLog.server_updated_at > since_dt,
            )
        )
    ).all()
    complementary_rows = (
        await session.scalars(
            select(ComplementaryLog).where(
                ComplementaryLog.user_id == user_id,
                ComplementaryLog.server_updated_at > since_dt,
            )
        )
    ).all()
    rest_rows = (
        await session.scalars(
            select(RestLog).where(
                RestLog.user_id == user_id,
                RestLog.server_updated_at > since_dt,
            )
        )
    ).all()

    plan_id_to_client = {row.id: row.client_id for row in plan_rows}
    missing_plan_ids = {row.plan_id for row in session_rows if row.plan_id not in plan_id_to_client}
    if missing_plan_ids:
        extra_plans = (
            await session.scalars(
                select(TrainingPlan).where(
                    TrainingPlan.user_id == user_id,
                    TrainingPlan.id.in_(missing_plan_ids),
                )
            )
        ).all()
        for extra in extra_plans:
            plan_id_to_client[extra.id] = extra.client_id

    for group in (
        sleep_rows,
        workout_rows,
        checkin_rows,
        nutrition_rows,
        body_weight_rows,
        score_rows,
        plan_rows,
        session_rows,
        exercise_rows,
        pain_rows,
        walk_rows,
        complementary_rows,
        rest_rows,
    ):
        for row in group:
            bump(row.server_updated_at)

    return {
        "cursor": cursor.isoformat(),
        "sleep_logs": [
            {
                "client_id": str(r.client_id),
                "date": r.date.isoformat(),
                "hours": float(r.hours),
                "quality": r.quality,
                "bed_time": r.bed_time.strftime("%H:%M") if r.bed_time else None,
                "wake_time": r.wake_time.strftime("%H:%M") if r.wake_time else None,
                "updated_at": r.updated_at.isoformat(),
                "deleted_at": _iso(r.deleted_at),
                "server_updated_at": r.server_updated_at.isoformat(),
            }
            for r in sleep_rows
        ],
        "workout_logs": [
            {
                "client_id": str(r.client_id),
                "date": r.date.isoformat(),
                "type": r.type.value,
                "duration_min": r.duration_min,
                "rpe": r.rpe,
                "plan_session_client_id": (
                    str(r.plan_session_client_id) if r.plan_session_client_id else None
                ),
                "outcome": r.outcome.value if r.outcome else None,
                "session_type": r.session_type.value if r.session_type else None,
                "place": r.place.value if r.place else None,
                "sets_done": r.sets_done,
                "sets_planned": r.sets_planned,
                "substitution_count": r.substitution_count,
                "band_applied": r.band_applied,
                "source": r.source.value,
                "updated_at": r.updated_at.isoformat(),
                "deleted_at": _iso(r.deleted_at),
                "server_updated_at": r.server_updated_at.isoformat(),
            }
            for r in workout_rows
        ],
        "daily_checkins": [
            {
                "client_id": str(r.client_id),
                "date": r.date.isoformat(),
                "energy": r.energy,
                "mood": r.mood,
                "soreness": r.soreness,
                "pain_reported": r.pain_reported,
                "updated_at": r.updated_at.isoformat(),
                "deleted_at": _iso(r.deleted_at),
                "server_updated_at": r.server_updated_at.isoformat(),
            }
            for r in checkin_rows
        ],
        "nutrition_checkins": [
            {
                "client_id": str(r.client_id),
                "date": r.date.isoformat(),
                "adherence": r.adherence,
                "hydration": r.hydration,
                "updated_at": r.updated_at.isoformat(),
                "deleted_at": _iso(r.deleted_at),
                "server_updated_at": r.server_updated_at.isoformat(),
            }
            for r in nutrition_rows
        ],
        "body_weight_logs": [
            {
                "client_id": str(r.client_id),
                "measured_on": r.measured_on.isoformat(),
                "weight_kg": log_weight_kg(r),
                "weight_value": float(r.weight_value),
                "weight_unit": r.weight_unit.value if r.weight_unit else "kg",
                "updated_at": r.updated_at.isoformat(),
                "deleted_at": _iso(r.deleted_at),
                "server_updated_at": r.server_updated_at.isoformat(),
            }
            for r in body_weight_rows
        ],
        "recovery_scores": [score_to_dict(r) for r in score_rows],
        "training_plans": [
            {
                "client_id": str(r.client_id),
                "version": r.version,
                "status": r.status.value,
                "template_version": r.template_version,
                "generator_version": r.generator_version,
                "inputs_snapshot": r.inputs_snapshot,
                "inputs_hash": r.inputs_hash,
                "output_hash": r.output_hash,
                "mesocycle_weeks": r.mesocycle_weeks,
                "walk_level": r.walk_level,
                "day_kinds": r.day_kinds,
                "starts_on": r.starts_on.isoformat(),
                "ends_on": r.ends_on.isoformat(),
                "updated_at": r.updated_at.isoformat(),
                "deleted_at": _iso(r.deleted_at),
                "server_updated_at": r.server_updated_at.isoformat(),
            }
            for r in plan_rows
        ],
        "plan_sessions": [
            {
                "client_id": str(r.client_id),
                "plan_client_id": str(plan_id_to_client.get(r.plan_id, r.plan_id)),
                "week_index": r.week_index,
                "day_index": r.day_index,
                "weekday": r.weekday,
                "scheduled_on": r.scheduled_on.isoformat(),
                "kind": r.kind.value,
                "name_key": r.name_key,
                "planned_minutes": r.planned_minutes,
                "exercises": r.exercises,
                "recurring_activity_id": (
                    str(r.recurring_activity_id) if r.recurring_activity_id else None
                ),
                "priority": r.priority,
                "moved_from": str(r.moved_from) if r.moved_from else None,
                "updated_at": r.updated_at.isoformat(),
                "deleted_at": _iso(r.deleted_at),
                "server_updated_at": r.server_updated_at.isoformat(),
            }
            for r in session_rows
        ],
        "exercise_logs": [
            {
                "client_id": str(r.client_id),
                "workout_log_client_id": str(r.workout_log_client_id),
                "exercise_id": r.exercise_id,
                "set_index": r.set_index,
                "load_kg": (
                    float(r.load_value)
                    if r.load_value is not None
                    and r.load_unit is not None
                    and r.load_unit.value == "kg"
                    else None
                ),
                "reps": r.reps,
                "rir": r.rir,
                **(
                    {
                        "payload_version": 2,
                        "exercise_order": r.exercise_order,
                        "set_type": r.set_type.value if r.set_type else None,
                        "state": r.state.value if r.state else None,
                        "load_kind": r.load_kind.value if r.load_kind else None,
                        "load_value": float(r.load_value) if r.load_value is not None else None,
                        "load_unit": r.load_unit.value if r.load_unit else None,
                        "band_level": r.band_level.value if r.band_level else None,
                        "seconds": r.seconds,
                        "pain_flag": r.pain_flag,
                        "pain_area_client_id": (
                            str(r.pain_area_client_id) if r.pain_area_client_id else None
                        ),
                        "rest_seconds": r.rest_seconds,
                        "substituted_for_exercise_id": r.substituted_for_exercise_id,
                        "substitution_reason": (
                            r.substitution_reason.value if r.substitution_reason else None
                        ),
                    }
                    if r.set_type is not None or r.state is not None
                    else {}
                ),
                "updated_at": r.updated_at.isoformat(),
                "deleted_at": _iso(r.deleted_at),
                "server_updated_at": r.server_updated_at.isoformat(),
            }
            for r in exercise_rows
        ],
        "pain_areas": [pain_row_to_pull(r) for r in pain_rows],
        "walk_logs": [
            {
                "client_id": str(r.client_id),
                "date": r.date.isoformat(),
                "state": r.state,
                "input_mode": r.input_mode,
                "minutes": r.minutes,
                "steps": r.steps,
                "level_applied": r.level_applied,
                "plan_session_client_id": (
                    str(r.plan_session_client_id) if r.plan_session_client_id else None
                ),
                "updated_at": r.updated_at.isoformat(),
                "deleted_at": _iso(r.deleted_at),
                "server_updated_at": r.server_updated_at.isoformat(),
            }
            for r in walk_rows
        ],
        "complementary_logs": [
            {
                "client_id": str(r.client_id),
                "date": r.date.isoformat(),
                "state": r.state,
                "items": r.items,
                "plan_session_client_id": (
                    str(r.plan_session_client_id) if r.plan_session_client_id else None
                ),
                "updated_at": r.updated_at.isoformat(),
                "deleted_at": _iso(r.deleted_at),
                "server_updated_at": r.server_updated_at.isoformat(),
            }
            for r in complementary_rows
        ],
        "rest_logs": [
            {
                "client_id": str(r.client_id),
                "date": r.date.isoformat(),
                "updated_at": r.updated_at.isoformat(),
                "deleted_at": _iso(r.deleted_at),
                "server_updated_at": r.server_updated_at.isoformat(),
            }
            for r in rest_rows
        ],
    }
