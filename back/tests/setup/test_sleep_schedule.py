import pytest

from app.modules.setup.domain.sleep_schedule import target_sleep_hours_from_schedule


def test_target_hours_overnight() -> None:
    assert target_sleep_hours_from_schedule("22:30", "06:30") == pytest.approx(8.0)


def test_target_hours_out_of_range() -> None:
    with pytest.raises(ValueError, match="hours_out_of_range"):
        target_sleep_hours_from_schedule("23:00", "23:30")