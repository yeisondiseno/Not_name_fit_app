"""Parity: inventory feasibility fixtures (Slice 2 step 115)."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from app.modules.inventory.domain.feasibility import inventory_feasibility

FIXTURES_DIR = Path(__file__).resolve().parents[3] / "rulesets" / "plan" / "inventory_fixtures"


@pytest.mark.parametrize(
    "fixture_path",
    sorted(FIXTURES_DIR.glob("*.json")),
    ids=lambda p: p.stem,
)
def test_inventory_feasibility_fixture(fixture_path: Path) -> None:
    fixture = json.loads(fixture_path.read_text(encoding="utf-8"))
    inputs = fixture["inputs"]
    expected = fixture["expected"]
    result = inventory_feasibility(
        place=inputs["place"],
        package=inputs.get("package"),
        items=inputs["items"],
        days_asked=inputs.get("days_asked"),
    )
    assert result.offered_days == expected["offered_days"]
    assert result.low_stimulus is expected["low_stimulus"]
    assert result.reason_keys == expected["reason_keys"]