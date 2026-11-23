"""Sleep schedule rules (TRD §6.13.2, investigation/08 §3, sleep-coaching.md §2).

The target is hours *asleep*, always 7–9 h. Bedtime is derived from a fixed
wake time: bedtime = wake − target − onset buffer.
"""

from __future__ import annotations

from datetime import date, datetime, time, timedelta
from decimal import Decimal

MIN_TARGET_H = 7.0
MAX_TARGET_H = 9.0
ONSET_BUFFER_MIN = 30


def parse_hhmm(raw: str) -> time:
    parts = raw.strip().split(":")
    if len(parts) != 2 or not all(p.isdigit() for p in parts):
        raise ValueError("invalid_time")
    hour, minute = int(parts[0]), int(parts[1])
    if not (0 <= hour <= 23 and 0 <= minute <= 59):
        raise ValueError("invalid_time")
    return time(hour=hour, minute=minute)


def clamp_target_hours(hours: float) -> Decimal:
    """Round to 0.5 h and keep inside the 7–9 h evidence band."""
    rounded = round(float(hours) * 2) / 2.0
    clamped = min(MAX_TARGET_H, max(MIN_TARGET_H, rounded))
    return Decimal(str(clamped)).quantize(Decimal("0.1"))


def planned_bedtime(wake: time, target_hours: Decimal) -> time:
    base = datetime.combine(date(2000, 1, 2), wake)
    bed = base - timedelta(hours=float(target_hours), minutes=ONSET_BUFFER_MIN)
    return bed.time()


def target_sleep_hours_from_schedule(usual_bedtime: str, usual_wake_time: str) -> Decimal:
    """Legacy setup payload (bed + wake): time in bed minus the onset buffer, clamped."""
    bed = parse_hhmm(usual_bedtime)
    wake = parse_hhmm(usual_wake_time)
    base = date(2000, 1, 1)
    bed_dt = datetime.combine(base, bed)
    wake_dt = datetime.combine(base, wake)
    if wake_dt <= bed_dt:
        wake_dt += timedelta(days=1)
    in_bed_h = (wake_dt - bed_dt).total_seconds() / 3600.0
    return clamp_target_hours(in_bed_h - ONSET_BUFFER_MIN / 60.0)
