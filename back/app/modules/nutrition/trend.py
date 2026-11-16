"""Weekly body-weight trend summary for coach grounding (no raw weights in LLM text)."""

from __future__ import annotations

from datetime import date, timedelta
from typing import Literal

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import BodyWeightLog
from app.modules.logs.body_weight import log_weight_kg

TrendLabel = Literal["insufficient_data", "stable", "down", "up"]


def _week_start(day: date) -> date:
    return day - timedelta(days=day.weekday())


async def summarize_weight_trend(
    session: AsyncSession,
    user_id: UUID,
    *,
    today: date | None = None,
    window_days: int = 28,
) -> TrendLabel:
    anchor = today or date.today()
    start = anchor - timedelta(days=window_days - 1)
    rows = list(
        (
            await session.scalars(
                select(BodyWeightLog).where(
                    BodyWeightLog.user_id == user_id,
                    BodyWeightLog.measured_on >= start,
                    BodyWeightLog.measured_on <= anchor,
                    BodyWeightLog.deleted_at.is_(None),
                )
            )
        ).all()
    )
    if len(rows) < 6:
        return "insufficient_data"

    buckets: dict[date, list[float]] = {}
    for row in rows:
        buckets.setdefault(_week_start(row.measured_on), []).append(log_weight_kg(row))

    weeks = sorted(buckets.keys())
    if len(weeks) < 2:
        return "insufficient_data"

    last_avg = sum(buckets[weeks[-1]]) / len(buckets[weeks[-1]])
    prev_avg = sum(buckets[weeks[-2]]) / len(buckets[weeks[-2]])
    delta_pct = ((last_avg - prev_avg) / prev_avg) * 100.0 if prev_avg else 0.0

    if abs(delta_pct) < 0.15:
        return "stable"
    return "down" if delta_pct < 0 else "up"
