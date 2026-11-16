"""Walk / complementary / rest log validation (TRD §6.11, Slice 3)."""

from __future__ import annotations

import pytest

from app.modules.logs.routine_logs import _parse_complementary_items, _parse_walk_payload
from app.shared.errors import UnprocessableError


def test_walk_done_minutes_requires_level_applied() -> None:
    row = _parse_walk_payload(
        {
            "state": "done",
            "input_mode": "minutes",
            "minutes": 25,
            "level_applied": 2,
        }
    )
    assert row["minutes"] == 25
    assert row["steps"] is None
    assert row["level_applied"] == 2


def test_walk_done_steps_stores_steps_only() -> None:
    row = _parse_walk_payload(
        {
            "state": "done",
            "input_mode": "steps",
            "steps": 3200,
            "level_applied": 2,
        }
    )
    assert row["steps"] == 3200
    assert row["minutes"] is None


def test_walk_skipped_clears_values() -> None:
    row = _parse_walk_payload({"state": "skipped"})
    assert row["level_applied"] is None


def test_walk_done_rejects_missing_level_applied() -> None:
    with pytest.raises(UnprocessableError):
        _parse_walk_payload(
            {"state": "done", "input_mode": "minutes", "minutes": 10, "level_applied": None}
        )


def test_complementary_items_reject_extra_keys() -> None:
    with pytest.raises(UnprocessableError):
        _parse_complementary_items([{"exercise_id": "plank", "state": "done", "note": "x"}])


def test_complementary_items_cap() -> None:
    items = [{"exercise_id": f"ex_{i}", "state": "done"} for i in range(9)]
    with pytest.raises(UnprocessableError):
        _parse_complementary_items(items)


def test_complementary_items_reject_unknown_id() -> None:
    with pytest.raises(UnprocessableError):
        _parse_complementary_items([{"exercise_id": "unknown_move", "state": "done"}])


def test_complementary_items_allowlist() -> None:
    parsed = _parse_complementary_items([{"exercise_id": "plank", "state": "done"}])
    assert parsed == [{"exercise_id": "plank", "state": "done"}]