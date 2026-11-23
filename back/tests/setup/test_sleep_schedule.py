from datetime import time
from decimal import Decimal

import pytest

from app.modules.setup.domain.sleep_schedule import (
    clamp_target_hours,
    parse_hhmm,
    planned_bedtime,
    target_sleep_hours_from_schedule,
)


def test_legacy_schedule_is_time_in_bed_minus_buffer() -> None:
    # 22:30 → 06:30 is 8 h in bed; minus the 30 min onset buffer → 7.5 h asleep.
    assert target_sleep_hours_from_schedule("22:30", "06:30") == Decimal("7.5")


def test_short_habit_never_lowers_target_below_7() -> None:
    # 00:30 → 06:00 used to save a 5.5 h target (investigation/08 §13).
    assert target_sleep_hours_from_schedule("00:30", "06:00") == Decimal("7.0")


def test_clamp_keeps_target_in_7_to_9() -> None:
    assert clamp_target_hours(5) == Decimal("7.0")
    assert clamp_target_hours(8.2) == Decimal("8.0")
    assert clamp_target_hours(12) == Decimal("9.0")


def test_planned_bedtime_wraps_midnight() -> None:
    # 06:00 − 7.5 h − 30 min = 22:00 the previous evening.
    assert planned_bedtime(time(6, 0), Decimal("7.5")) == time(22, 0)
    assert planned_bedtime(time(5, 0), Decimal("9.0")) == time(19, 30)


@pytest.mark.parametrize("raw", ["10pm", "22.30", "24:00", "7:60", ""])
def test_parse_hhmm_rejects_malformed(raw: str) -> None:
    with pytest.raises(ValueError, match="invalid_time"):
        parse_hhmm(raw)
