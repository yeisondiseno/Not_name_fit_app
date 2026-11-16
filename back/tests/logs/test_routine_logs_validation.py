import pytest

from app.modules.logs.routine_logs import _parse_complementary_items, _parse_walk_payload
from app.shared.errors import UnprocessableError


def test_walk_done_requires_level_applied() -> None:
    with pytest.raises(UnprocessableError):
        _parse_walk_payload(
            {"state": "done", "input_mode": "minutes", "minutes": 20, "level_applied": None}
        )


def test_walk_done_minutes_shape() -> None:
    row = _parse_walk_payload(
        {"state": "done", "input_mode": "minutes", "minutes": 20, "level_applied": 2}
    )
    assert row["minutes"] == 20
    assert row["steps"] is None
    assert row["level_applied"] == 2


def test_walk_skipped_clears_payload() -> None:
    row = _parse_walk_payload({"state": "skipped"})
    assert row["level_applied"] is None


def test_complementary_items_cap() -> None:
    items = [{"exercise_id": f"ex_{i}", "state": "done"} for i in range(9)]
    with pytest.raises(UnprocessableError):
        _parse_complementary_items(items)