from datetime import UTC, date, datetime
from typing import Any
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import (
    DailyCheckin,
    NutritionCheckin,
    RecoveryScore,
    SleepLog,
    WorkoutLog,
    WorkoutType,
)
from app.modules.recovery.recompute import recompute_dates


def parse_dt(value: str) -> datetime:
    dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if dt.tzinfo is None:
        return dt.replace(tzinfo=UTC)
    return dt


async def upsert_sleep(session: AsyncSession, user_id: UUID, record: dict[str, Any]) -> date:
    now = datetime.now(UTC)
    saw_sunlight = record.get("saw_sunlight")
    if saw_sunlight is not None and not isinstance(saw_sunlight, bool):
        raise ValueError("saw_sunlight must be a boolean or null")
    stmt = insert(SleepLog).values(
        user_id=user_id,
        client_id=UUID(record["client_id"]),
        date=date.fromisoformat(record["date"]),
        hours=record["hours"],
        quality=record["quality"],
        saw_sunlight=saw_sunlight,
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
            "saw_sunlight": stmt.excluded.saw_sunlight,
            "updated_at": stmt.excluded.updated_at,
            "deleted_at": stmt.excluded.deleted_at,
            "server_updated_at": stmt.excluded.server_updated_at,
        },
        where=SleepLog.updated_at <= stmt.excluded.updated_at,
    )
    await session.execute(stmt)
    return date.fromisoformat(record["date"])


async def upsert_workout(session: AsyncSession, user_id: UUID, record: dict[str, Any]) -> date:
    now = datetime.now(UTC)
    workout_type = WorkoutType(record["type"])
    stmt = insert(WorkoutLog).values(
        user_id=user_id,
        client_id=UUID(record["client_id"]),
        date=date.fromisoformat(record["date"]),
        type=workout_type,
        duration_min=record["duration_min"],
        rpe=record["rpe"],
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
    stmt = insert(DailyCheckin).values(
        user_id=user_id,
        client_id=UUID(record["client_id"]),
        date=date.fromisoformat(record["date"]),
        energy=record["energy"],
        mood=record["mood"],
        soreness=record["soreness"],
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


async def apply_push(session: AsyncSession, user_id: UUID, payload: dict[str, Any]) -> dict[str, Any]:
    touched: set[date] = set()
    for record in payload.get("sleep_logs", []):
        touched.add(await upsert_sleep(session, user_id, record))
    for record in payload.get("workout_logs", []):
        touched.add(await upsert_workout(session, user_id, record))
    for record in payload.get("daily_checkins", []):
        touched.add(await upsert_checkin(session, user_id, record))
    for record in payload.get("nutrition_checkins", []):
        touched.add(await upsert_nutrition(session, user_id, record))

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
    score_rows = (
        await session.scalars(
            select(RecoveryScore).where(
                RecoveryScore.user_id == user_id,
                RecoveryScore.server_updated_at > since_dt,
            )
        )
    ).all()

    def sleep_dict(row: SleepLog) -> dict[str, Any]:
        bump(row.server_updated_at)
        return {
            "client_id": str(row.client_id),
            "date": row.date.isoformat(),
            "hours": float(row.hours),
            "quality": row.quality,
            "saw_sunlight": row.saw_sunlight,
            "updated_at": row.updated_at.isoformat(),
            "deleted_at": row.deleted_at.isoformat() if row.deleted_at else None,
            "server_updated_at": row.server_updated_at.isoformat(),
        }

    return {
        "cursor": cursor.isoformat(),
        "sleep_logs": [sleep_dict(r) for r in sleep_rows],
        "workout_logs": [
            {
                "client_id": str(r.client_id),
                "date": r.date.isoformat(),
                "type": r.type.value,
                "duration_min": r.duration_min,
                "rpe": r.rpe,
                "updated_at": r.updated_at.isoformat(),
                "deleted_at": r.deleted_at.isoformat() if r.deleted_at else None,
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
                "updated_at": r.updated_at.isoformat(),
                "deleted_at": r.deleted_at.isoformat() if r.deleted_at else None,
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
                "deleted_at": r.deleted_at.isoformat() if r.deleted_at else None,
                "server_updated_at": r.server_updated_at.isoformat(),
            }
            for r in nutrition_rows
        ],
        "recovery_scores": [score_to_dict(r) for r in score_rows],
    }
