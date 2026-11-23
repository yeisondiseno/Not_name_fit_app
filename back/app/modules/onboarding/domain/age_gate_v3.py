"""Exact 18+ gate on full birth date (Option B, TRD §6.9.1)."""

from __future__ import annotations

from datetime import date

from app.modules.onboarding.domain.limits import BIRTH_YEAR_MIN, MIN_AGE_YEARS


def is_minor_on_server_utc(birth_date: date, server_utc_today: date) -> bool:
    """True when the person is under 18 on `server_utc_today` (inclusive of birthday)."""
    eighteenth = date(birth_date.year + MIN_AGE_YEARS, birth_date.month, birth_date.day)
    return server_utc_today < eighteenth


def birth_year_from_date(birth_date: date) -> int:
    if birth_date.year < BIRTH_YEAR_MIN or birth_date > date.today():
        raise ValueError("birth_date out of range")
    return birth_date.year