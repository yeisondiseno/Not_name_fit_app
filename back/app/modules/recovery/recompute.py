import hashlib
import json
from datetime import UTC, date, datetime, timedelta
from decimal import Decimal
from pathlib import Path
from typing import Any
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import (
    ConfidenceLevel,
    DailyCheckin,
    NutritionCheckin,
    RecoveryBand,
    RecoveryScore,
    RulesetStatus,
    RulesetVersion,
    SleepLog,
    UserProfile,
    WorkoutLog,
)
from app.modules.notifications.scheduler import maybe_schedule_band_alert_after_score
from app.modules.recovery.domain.interpreter import compute_score


def _ruleset_path() -> Path:
    return Path(__file__).resolve().parents[4] / "rulesets" / "recovery_ruleset.json"


def load_ruleset_json() -> dict[str, Any]:
    payload: dict[str, Any] = json.loads(_ruleset_path().read_text(encoding="utf-8"))
    return payload


def ruleset_checksum(payload: dict[str, Any]) -> str:
    canonical = json.dumps(payload, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


async def ensure_active_ruleset(session: AsyncSession) -> RulesetVersion:
    row = await session.scalar(
        select(RulesetVersion).where(RulesetVersion.status == RulesetStatus.active)
    )
    payload = load_ruleset_json()
    version = str(payload["version"])
    if row is not None and row.version == version:
        return row
    # A newer bundled ruleset ships with the code: archive the old one so scores
    # computed from now on use it; past scores keep their own ruleset_version.
    if row is not None:
        row.status = RulesetStatus.archived
        await session.flush()
    existing = await session.get(RulesetVersion, version)
    if existing is not None:
        existing.status = RulesetStatus.active
        existing.activated_at = datetime.now(UTC)
        await session.flush()
        return existing

    checksum = ruleset_checksum(payload)
    row = RulesetVersion(
        version=str(payload["version"]),
        status=RulesetStatus.active,
        weights=payload["weights"],
        thresholds=payload["thresholds"],
        band_texts=payload["band_texts"],
        message_cap_per_day=int(payload.get("message_cap_per_day", 5)),
        checksum=checksum,
        factor_params=payload.get("factor_params", {}),
        activated_at=datetime.now(UTC),
    )
    session.add(row)
    await session.flush()
    return row


def ruleset_to_interpreter_payload(row: RulesetVersion) -> dict[str, Any]:
    return {
        "version": row.version,
        "message_cap_per_day": row.message_cap_per_day,
        "weights": row.weights,
        "thresholds": row.thresholds,
        "factor_params": row.factor_params,
        "band_texts": row.band_texts,
    }


async def recompute_score_for_date(
    session: AsyncSession,
    user_id: UUID,
    target: date,
    ruleset_row: RulesetVersion,
) -> RecoveryScore:
    profile = await session.get(UserProfile, user_id)
    window_start = target - timedelta(days=6)

    sleep = await session.scalar(
        select(SleepLog).where(
            SleepLog.user_id == user_id,
            SleepLog.date == target,
            SleepLog.deleted_at.is_(None),
        )
    )
    checkin = await session.scalar(
        select(DailyCheckin).where(
            DailyCheckin.user_id == user_id,
            DailyCheckin.date == target,
            DailyCheckin.deleted_at.is_(None),
        )
    )
    nutrition = await session.scalar(
        select(NutritionCheckin).where(
            NutritionCheckin.user_id == user_id,
            NutritionCheckin.date == target,
            NutritionCheckin.deleted_at.is_(None),
        )
    )
    workouts = (
        await session.scalars(
            select(WorkoutLog).where(
                WorkoutLog.user_id == user_id,
                WorkoutLog.date >= window_start,
                WorkoutLog.date <= target,
                WorkoutLog.deleted_at.is_(None),
            )
        )
    ).all()

    ruleset = ruleset_to_interpreter_payload(ruleset_row)
    locale = profile.locale.value if profile else "es"
    result = compute_score(
        {
            "date": target.isoformat(),
            "locale": locale,
            "baseline": {
                "target_sleep_hours": float(profile.target_sleep_hours if profile else Decimal("7")),
                "training_days_per_week": profile.training_days_per_week if profile else 4,
            },
            "sleep": {"hours": float(sleep.hours), "quality": sleep.quality} if sleep else None,
            "checkin": (
                {"energy": checkin.energy, "mood": checkin.mood, "soreness": checkin.soreness}
                if checkin
                else None
            ),
            "nutrition": (
                {
                    "adherence": nutrition.adherence,
                    "hydration": bool(nutrition.hydration) if nutrition.hydration is not None else None,
                }
                if nutrition
                else None
            ),
            "workouts": [
                {
                    "date": w.date.isoformat(),
                    "duration_min": w.duration_min,
                    "rpe": w.rpe,
                    "outcome": w.outcome.value if w.outcome is not None else None,
                }
                for w in workouts
            ],
        },
        ruleset,
    )

    now = datetime.now(UTC)
    stmt = insert(RecoveryScore).values(
        user_id=user_id,
        date=target,
        value=result["value"],
        band=RecoveryBand(result["band"]),
        factors=result.get("factors", {}),
        confidence=ConfidenceLevel(result["confidence"]),
        ruleset_version=ruleset_row.version,
        computed_at=now,
        server_updated_at=now,
    )
    stmt = stmt.on_conflict_do_update(
        index_elements=["user_id", "date"],
        set_={
            "value": stmt.excluded.value,
            "band": stmt.excluded.band,
            "factors": stmt.excluded.factors,
            "confidence": stmt.excluded.confidence,
            "ruleset_version": stmt.excluded.ruleset_version,
            "computed_at": stmt.excluded.computed_at,
            "server_updated_at": stmt.excluded.server_updated_at,
        },
    )
    await session.execute(stmt)
    score = await session.scalar(
        select(RecoveryScore).where(RecoveryScore.user_id == user_id, RecoveryScore.date == target)
    )
    assert score is not None

    await maybe_schedule_band_alert_after_score(session, user_id, target, score.band)
    return score


async def recompute_dates(
    session: AsyncSession,
    user_id: UUID,
    dates: set[date],
) -> list[RecoveryScore]:
    ruleset_row = await ensure_active_ruleset(session)
    scores: list[RecoveryScore] = []
    for target in sorted(dates):
        scores.append(await recompute_score_for_date(session, user_id, target, ruleset_row))
    return scores
