"""Parity: `rulesets/closing/fixtures/*` → closing evaluators."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from app.modules.plan.domain.closing import evaluate_closing, evaluate_week_two

REPO_ROOT = Path(__file__).resolve().parents[3]
FIXTURES_DIR = REPO_ROOT / "rulesets" / "closing" / "fixtures"


def _fixture_paths() -> list[Path]:
    return sorted(FIXTURES_DIR.glob("*.json"))


@pytest.mark.parametrize("path", _fixture_paths(), ids=lambda p: p.stem)
def test_closing_fixture(path: Path) -> None:
    fixture = json.loads(path.read_text(encoding="utf-8"))
    inputs = fixture["inputs"]
    expected = fixture["expected"]["decision_code"]
    mode = fixture.get("mode", "closing")
    if mode == "week2":
        result = evaluate_week_two(inputs)
    else:
        result = evaluate_closing(inputs)
    assert result["decision_code"] == expected