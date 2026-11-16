"""Parity: nutrition fixtures → expected anchors (TRD §13.3)."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from app.modules.nutrition.domain.anchors import compute_anchors
from app.modules.nutrition.ruleset import load_anchors_ruleset

REPO_ROOT = Path(__file__).resolve().parents[3]
FIXTURES_DIR = REPO_ROOT / "rulesets" / "nutrition" / "fixtures"


def _fixture_paths() -> list[Path]:
    return sorted(FIXTURES_DIR.glob("*.json"))


@pytest.mark.parametrize("path", _fixture_paths(), ids=lambda p: p.name)
def test_anchor_fixture_parity(path: Path) -> None:
    fixture = json.loads(path.read_text(encoding="utf-8"))
    ruleset = load_anchors_ruleset("v1")
    assert fixture["ruleset_version"] == ruleset["version"]

    inputs = fixture["inputs"]
    actual = compute_anchors(
        profile=inputs["profile"],
        effective_screening_status=inputs["effective_screening_status"],
        obstetric_flag=inputs["obstetric_flag"],
        ruleset=ruleset,
        food_setup_completed=True,
    )
    expected = fixture["expected"]

    assert actual["effective_goal"] == expected["effective_goal"]
    assert actual["phase_key"] == expected["phase_key"]
    assert actual["protein"]["grams_per_meal_min"] == expected["protein"]["grams_per_meal_min"]
    assert actual["protein"]["grams_per_meal_max"] == expected["protein"]["grams_per_meal_max"]
    assert actual["protein"]["display_grams_per_meal"] == expected["protein"]["display_grams_per_meal"]
    assert actual["protein"]["meals_per_day_min"] == expected["protein"]["meals_per_day_min"]
    assert actual["protein"]["meals_per_day_max"] == expected["protein"]["meals_per_day_max"]
    assert actual["protein"]["every_meal"] == expected["protein"]["every_meal"]

    assert actual["weight_rate"]["enabled"] == expected["weight_rate"]["enabled"]
    assert actual["weight_rate"]["kind"] == expected["weight_rate"]["kind"]
    assert actual["weight_rate"]["pct_min"] == expected["weight_rate"]["pct_min"]
    assert actual["weight_rate"]["pct_max"] == expected["weight_rate"]["pct_max"]
    assert [item["copy_key"] for item in actual["anchors"]] == expected["anchor_copy_keys"]
    assert actual["guardrails"] == expected["guardrails"]
