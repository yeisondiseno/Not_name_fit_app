"""TRD §7.18 sync write guards (clock clamp, date window, quotas, push caps)."""

from __future__ import annotations

from datetime import UTC, date, datetime, timedelta
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.shared.errors import UnprocessableError

MAX_PUSH_ROWS_PER_TABLE = 500
MAX_TOUCHED_DATES = 60
DATE_WINDOW_PAST_DAYS = 400
DATE_WINDOW_FUTURE_DAYS = 1
CLOCK_CLAMP_AHEAD = timedelta(minutes=5)
CLOCK_REJECT_AHEAD = timedelta(hours=24)

WALK_LOGS_PER_DAY = 6
COMPLEMENTARY_LOGS_PER_DAY = 3
WORKOUT_LOGS_PER_DAY = 5

_TABLE_DAY_QUOTA: dict[str, int] = {
    "walk_logs": WALK_LOGS_PER_DAY,
    "complementary_logs": COMPLEMENTARY_LOGS_PER_DAY,
    "workout_logs": WORKOUT_LOGS_PER_DAY,
}


def assert_push_table_cap(table_key: str, records: list[Any]) -> None:
    if len(records) > MAX_PUSH_ROWS_PER_TABLE:
        raise UnprocessableError(
            "Too many rows in push batch",
            fields=[table_key],
            code="payload_too_large",
        )


def assert_touched_dates_cap(touched: set[date]) -> None:
    if len(touched) > MAX_TOUCHED_DATES:
        raise UnprocessableError(
            "Too many distinct dates in push",
            fields=["date"],
            code="payload_too_large",
        )


def assert_date_in_window(day: date, *, today: date | None = None) -> None:
    anchor = today or datetime.now(UTC).date()
    earliest = anchor - timedelta(days=DATE_WINDOW_PAST_DAYS)
    latest = anchor + timedelta(days=DATE_WINDOW_FUTURE_DAYS)
    if day < earliest or day > latest:
        raise UnprocessableError("Date out of allowed window", fields=["date"])


def effective_client_updated_at(client_updated: datetime, server_now: datetime | None = None) -> datetime:
    now = server_now or datetime.now(UTC)
    if client_updated.tzinfo is None:
        client_updated = client_updated.replace(tzinfo=UTC)
    if client_updated > now + CLOCK_REJECT_AHEAD:
        raise UnprocessableError("Client updated_at too far in the future", fields=["updated_at"])
    ceiling = now + CLOCK_CLAMP_AHEAD
    if client_updated > ceiling:
        return ceiling
    return client_updated


async def assert_day_quota(
    session: AsyncSession,
    model: type[Any],
    user_id: Any,
    day: date,
    *,
    exclude_client_id: Any | None = None,
    table_key: str,
) -> None:
    limit = _TABLE_DAY_QUOTA.get(table_key)
    if limit is None:
        return
    stmt = select(func.count()).where(
        model.user_id == user_id,
        model.date == day,
        model.deleted_at.is_(None),
    )
    if exclude_client_id is not None:
        stmt = stmt.where(model.client_id != exclude_client_id)
    count = int(await session.scalar(stmt) or 0)
    if count >= limit:
        raise UnprocessableError("Daily log quota exceeded", fields=["date"], code="quota_exceeded")