import pytest

from app.modules.plan.domain.day_kinds import compute_day_kinds, validate_day_kinds_shape
from app.modules.proposals.domain.validate import validate_diff_document


def test_validate_day_kinds_accepts_generated_map() -> None:
    mapping = compute_day_kinds([1, 3, 5], 3)
    validate_day_kinds_shape(mapping, strength_days_per_week=3)


def test_validate_day_kinds_rejects_missing_rest() -> None:
    bad = compute_day_kinds([1, 3, 5], 3)
    bad["7"] = "walk"
    with pytest.raises(ValueError, match="day_kinds_rest_count"):
        validate_day_kinds_shape(bad)


def test_move_session_rejects_rest_day() -> None:
    mapping = compute_day_kinds([1, 3, 5], 3)
    rest_day = next(int(k) for k, v in mapping.items() if v == "rest")
    doc = {
        "schema_version": "diff.schema.v1",
        "ops": [{"op": "move_session", "target_weekday": rest_day}],
    }
    result = validate_diff_document(doc, day_kinds=mapping)
    assert result["valid"] is False
    assert result["code"] == "move_target_rest"