"""Derive target_sleep_hours from usual schedule (TRD §6.13.2)."""

from __future__ import annotations

from datetime import date, datetime, time, timedelta
from decimal import Decimal


def _parse_hhmm(raw: str) -> time:
    parts = raw.strip().split(":")
    if len(parts) != 2:
        raise ValueError("invalid_time")
    hour, minute = int(parts[0]), int(parts[1])
    if not (0 <= hour <= 23 and 0 <= minute <= 59):
        raise ValueError("invalid_time")
    return time(hour=hour, minute=minute)


def target_sleep_hours_from_schedule(
    usual_bedtime: str,
    usual_wake_time: str,
) -> Decimal:
    bed = _parse_hhmm(usual_bedtime)
    wake = _parse_hhmm(usual_wake_time)
    base = date(2000, 1, 1)
    bed_dt = datetime.combine(base, bed)
    wake_dt = datetime.combine(base, wake)
    if wake_dt <= bed_dt:
        wake_dt += timedelta(days=1)
    hours = (wake_dt - bed_dt).total_seconds() / 3600.0
    rounded = round(hours * 2) / 2.0
    if rounded < 3.0 or rounded > 14.0:
        raise ValueError("hours_out_of_range")
    return Decimal(str(rounded)).quantize(Decimal("0.1"))