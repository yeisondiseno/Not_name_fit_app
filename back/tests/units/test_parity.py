"""Parity: units.v1 fixtures → convert and inRange."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from app.modules.units.domain.units import Quantity, convert_quantity, quantity_in_range

REPO_ROOT = Path(__file__).resolve().parents[3]
FIXTURES_DIR = REPO_ROOT / "rulesets" / "units" / "fixtures"
AGE_FIXTURES = REPO_ROOT / "rulesets" / "age" / "fixtures"


def _paths() -> list[Path]:
    return sorted(FIXTURES_DIR.glob("*.json"))


@pytest.mark.parametrize("fixture_path", _paths(), ids=lambda p: p.stem)
def test_units_fixture(fixture_path: Path) -> None:
    fixture = json.loads(fixture_path.read_text(encoding="utf-8"))
    inputs = fixture["inputs"]
    expected = fixture["expected"]
    q = Quantity(value=float(inputs["value"]), unit=inputs["unit"])
    if "to_unit" in inputs:
        out = convert_quantity(q, inputs["to_unit"], category=inputs["category"])
        assert out.value == expected["value"]
        assert out.unit == expected["unit"]
    else:
        assert quantity_in_range(q, inputs["category"]) is expected["in_range"]


@pytest.mark.parametrize(
    "fixture_path",
    sorted(AGE_FIXTURES.glob("*.json")),
    ids=lambda p: p.stem,
)
def test_age_bounds_fixture(fixture_path: Path) -> None:
    from app.modules.age.domain.bounds import evaluate_age_bounds

    fixture = json.loads(fixture_path.read_text(encoding="utf-8"))
    inputs = fixture["inputs"]
    expected = fixture["expected"]
    outcome = evaluate_age_bounds(inputs["birth_year"], inputs["reference_year"])
    assert outcome.age_min == expected["age_min"]
    assert outcome.age_max == expected["age_max"]
    assert outcome.p1_show is expected["p1_show"]
    assert outcome.over45_prompt is expected["over45_prompt"]