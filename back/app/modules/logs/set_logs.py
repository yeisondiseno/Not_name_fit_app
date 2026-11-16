"""Per-set exercise_logs validation and workout outcome helpers (TRD §6.11, Slice 4)."""

from __future__ import annotations

from datetime import date
from decimal import Decimal
from typing import Any
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import (
    BandLevel,
    ExerciseLog,
    LoadKind,
    SessionOutcome,
    SessionType,
    SetState,
    SetType,
    SubstitutionReason,
    TrainingPlace,
    WeightUnit,
    WorkoutLog,
)
from app.shared.errors import UnprocessableError

MAX_SETS_PER_WORKOUT = 60
MAX_SET_ROWS_PER_DAY = 400

_SET_TYPES = frozenset(item.value for item in SetType)
_SET_STATES = frozenset(item.value for item in SetState)
_LOAD_KINDS = frozenset(item.value for item in LoadKind)
_BAND_LEVELS = frozenset(item.value for item in BandLevel)
_SUB_REASONS = frozenset(item.value for item in SubstitutionReason)
_WEIGHT_UNITS = frozenset(item.value for item in WeightUnit)
_SESSION_TYPES = frozenset(item.value for item in SessionType)
_TRAINING_PLACES = frozenset(item.value for item in TrainingPlace)

_OUTCOME_RECOMPUTE = frozenset({SessionOutcome.done.value, SessionOutcome.adjusted.value})
_EFFECTIVE_SET_TYPES = frozenset({SetType.working.value})


def is_v3_set_record(record: dict[str, Any]) -> bool:
    if record.get("payload_version") == 2:
        return True
    for key in ("set_type", "state", "load_kind", "seconds", "pain_flag"):
        if key in record and record[key] is not None:
            return True
    return False


def parse_set_payload(record: dict[str, Any]) -> dict[str, Any]:
    """Validate shape; v1 rows may omit v3 fields (legacy optional detail)."""
    if not is_v3_set_record(record):
        return {"legacy": True}

    row: dict[str, Any] = {"legacy": False}
    set_type = record.get("set_type")
    if set_type is not None:
        if set_type not in _SET_TYPES:
            raise UnprocessableError("Invalid set_type", fields=["set_type"])
        row["set_type"] = set_type

    state = record.get("state")
    if state is not None:
        if state not in _SET_STATES:
            raise UnprocessableError("Invalid set state", fields=["state"])
        row["state"] = state

    load_kind = record.get("load_kind")
    if load_kind is not None:
        if load_kind not in _LOAD_KINDS:
            raise UnprocessableError("Invalid load_kind", fields=["load_kind"])
        row["load_kind"] = load_kind

    if load_kind == LoadKind.weight.value:
        load_value = record.get("load_value")
        load_unit = record.get("load_unit")
        if load_value is None or load_unit not in _WEIGHT_UNITS:
            raise UnprocessableError("Invalid load_value or load_unit", fields=["load_value", "load_unit"])
        row["load_value"] = Decimal(str(load_value))
        row["load_unit"] = load_unit
    elif load_kind == LoadKind.band.value:
        band_level = record.get("band_level")
        if band_level not in _BAND_LEVELS:
            raise UnprocessableError("Invalid band_level", fields=["band_level"])
        row["band_level"] = band_level

    exercise_order = record.get("exercise_order")
    if exercise_order is not None:
        if not isinstance(exercise_order, int) or exercise_order < 0 or exercise_order > 32:
            raise UnprocessableError("Invalid exercise_order", fields=["exercise_order"])
        row["exercise_order"] = exercise_order

    reps = record.get("reps")
    seconds = record.get("seconds")
    if state == SetState.done.value:
        has_reps = isinstance(reps, int)
        has_seconds = isinstance(seconds, int)
        if has_reps == has_seconds:
            raise UnprocessableError("Exactly one of reps or seconds required", fields=["reps", "seconds"])
        if has_reps:
            row["reps"] = reps
        else:
            row["seconds"] = seconds

    rir = record.get("rir")
    if rir is not None:
        if not isinstance(rir, int) or rir < 0 or rir > 6:
            raise UnprocessableError("Invalid rir", fields=["rir"])
        row["rir"] = rir

    pain_flag = bool(record.get("pain_flag", False))
    row["pain_flag"] = pain_flag
    pain_area = record.get("pain_area_client_id")
    if pain_area is not None:
        if not pain_flag:
            raise UnprocessableError("pain_area_client_id requires pain_flag", fields=["pain_area_client_id"])
        row["pain_area_client_id"] = UUID(str(pain_area))

    rest_seconds = record.get("rest_seconds")
    if rest_seconds is not None:
        if not isinstance(rest_seconds, int) or rest_seconds < 0 or rest_seconds > 1800:
            raise UnprocessableError("Invalid rest_seconds", fields=["rest_seconds"])
        row["rest_seconds"] = rest_seconds

    sub_for = record.get("substituted_for_exercise_id")
    sub_reason = record.get("substitution_reason")
    if sub_for is not None or sub_reason is not None:
        if not isinstance(sub_for, str) or not sub_for or sub_reason not in _SUB_REASONS:
            raise UnprocessableError(
                "substituted_for_exercise_id and substitution_reason required together",
                fields=["substituted_for_exercise_id", "substitution_reason"],
            )
        row["substituted_for_exercise_id"] = sub_for
        row["substitution_reason"] = sub_reason

    return row


def recompute_outcome(
    *,
    client_outcome: str | None,
    sets_planned: int | None,
    working_total: int,
    working_done: int,
) -> SessionOutcome | None:
    if client_outcome is None:
        return None
    try:
        outcome = SessionOutcome(client_outcome)
    except ValueError as exc:
        raise UnprocessableError("Invalid outcome", fields=["outcome"]) from exc

    if outcome.value not in _OUTCOME_RECOMPUTE:
        return outcome
    planned = sets_planned if sets_planned and sets_planned > 0 else working_total
    if planned <= 0:
        return outcome
    if working_done / planned < 0.6:
        return SessionOutcome.partial
    return outcome


async def assert_workout_parent_exists(
    session: AsyncSession,
    user_id: UUID,
    workout_client_id: UUID,
    *,
    workout_ids_in_push: set[UUID],
) -> None:
    if workout_client_id in workout_ids_in_push:
        return
    found = await session.scalar(
        select(WorkoutLog.client_id).where(
            WorkoutLog.user_id == user_id,
            WorkoutLog.client_id == workout_client_id,
            WorkoutLog.deleted_at.is_(None),
        )
    )
    if found is None:
        raise UnprocessableError(
            "Missing parent workout_log",
            fields=["workout_log_client_id"],
            code="workout_log_missing",
        )


async def assert_workout_set_quota(
    session: AsyncSession,
    user_id: UUID,
    workout_client_id: UUID,
    *,
    exclude_client_id: UUID | None,
    incoming_same_workout: int,
) -> None:
    stmt = select(func.count()).where(
        ExerciseLog.user_id == user_id,
        ExerciseLog.workout_log_client_id == workout_client_id,
        ExerciseLog.deleted_at.is_(None),
    )
    if exclude_client_id is not None:
        stmt = stmt.where(ExerciseLog.client_id != exclude_client_id)
    existing = int(await session.scalar(stmt) or 0)
    if existing + incoming_same_workout > MAX_SETS_PER_WORKOUT:
        raise UnprocessableError(
            "Too many set rows for workout",
            fields=["workout_log_client_id"],
            code="quota_exceeded",
        )


async def assert_day_set_row_quota(
    session: AsyncSession,
    user_id: UUID,
    workout_day: date,
    *,
    incoming_on_day: int,
) -> None:
    stmt = (
        select(func.count())
        .select_from(ExerciseLog)
        .join(
            WorkoutLog,
            (WorkoutLog.user_id == ExerciseLog.user_id)
            & (WorkoutLog.client_id == ExerciseLog.workout_log_client_id),
        )
        .where(
            ExerciseLog.user_id == user_id,
            WorkoutLog.date == workout_day,
            ExerciseLog.deleted_at.is_(None),
            WorkoutLog.deleted_at.is_(None),
        )
    )
    existing = int(await session.scalar(stmt) or 0)
    if existing + incoming_on_day > MAX_SET_ROWS_PER_DAY:
        raise UnprocessableError(
            "Too many set rows for day",
            fields=["date"],
            code="quota_exceeded",
        )


def parse_workout_session_fields(record: dict[str, Any]) -> dict[str, Any]:
    out: dict[str, Any] = {}
    session_type = record.get("session_type")
    if session_type is not None:
        if session_type not in _SESSION_TYPES:
            raise UnprocessableError("Invalid session_type", fields=["session_type"])
        out["session_type"] = session_type
    place = record.get("place")
    if place is not None:
        if place not in _TRAINING_PLACES:
            raise UnprocessableError("Invalid place", fields=["place"])
        out["place"] = place
    for key in ("sets_done", "sets_planned", "substitution_count"):
        val = record.get(key)
        if val is not None:
            if not isinstance(val, int) or val < 0 or val > 500:
                raise UnprocessableError(f"Invalid {key}", fields=[key])
            out[key] = val
    return out


async def recompute_workout_outcomes(
    session: AsyncSession, user_id: UUID, workout_client_ids: set[UUID]
) -> None:
    for workout_client_id in workout_client_ids:
        workout = await session.scalar(
            select(WorkoutLog).where(
                WorkoutLog.user_id == user_id,
                WorkoutLog.client_id == workout_client_id,
                WorkoutLog.deleted_at.is_(None),
            )
        )
        if workout is None or workout.outcome is None:
            continue
        if workout.outcome.value not in _OUTCOME_RECOMPUTE:
            continue
        rows = (
            await session.scalars(
                select(ExerciseLog).where(
                    ExerciseLog.user_id == user_id,
                    ExerciseLog.workout_log_client_id == workout_client_id,
                    ExerciseLog.deleted_at.is_(None),
                )
            )
        ).all()
        has_v3 = any(r.set_type is not None or r.state is not None for r in rows)
        if not has_v3:
            continue
        working_total = sum(
            1 for r in rows if (r.set_type or SetType.working.value) in _EFFECTIVE_SET_TYPES
        )
        working_done = sum(
            1
            for r in rows
            if (r.set_type or SetType.working.value) in _EFFECTIVE_SET_TYPES
            and (r.state or SetState.done.value) == SetState.done.value
        )
        next_outcome = recompute_outcome(
            client_outcome=workout.outcome.value,
            sets_planned=workout.sets_planned,
            working_total=working_total,
            working_done=working_done,
        )
        if next_outcome is not None and next_outcome != workout.outcome:
            workout.outcome = next_outcome