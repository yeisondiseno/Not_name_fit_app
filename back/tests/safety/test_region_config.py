"""Parity: region_config.v1 fixtures."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from app.modules.safety.domain.region_config import resolve_region

REPO_ROOT = Path(__file__).resolve().parents[3]
FIXTURES_DIR = REPO_ROOT / "rulesets" / "safety" / "fixtures"


@pytest.mark.parametrize(
    "fixture_path",
    sorted(FIXTURES_DIR.glob("*.json")),
    ids=lambda p: p.stem,
)
def test_region_fixture(fixture_path: Path) -> None:
    fixture = json.loads(fixture_path.read_text(encoding="utf-8"))
    inputs = fixture["inputs"]
    expected = fixture["expected"]
    region = resolve_region(inputs.get("device_region"))
    assert region.region_key == expected["region_key"]
    assert region.unit_system_default == expected["unit_system_default"]
    assert region.emergency_key == expected["emergency_key"]
    assert region.crisis_key == expected["crisis_key"]
    assert region.copy_verified is expected["copy_verified"]