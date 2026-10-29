"""Parity: proposal safety fixtures → validate_applied_plan after apply_diff."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from app.modules.plan.domain.engine import generate_plan
from app.modules.plan.templates import load_plan_templates
from app.modules.proposals.domain.apply_diff import apply_diff
from app.modules.proposals.domain.safety import validate_applied_plan

REPO_ROOT = Path(__file__).resolve().parents[3]
FIXTURES_DIR = REPO_ROOT / "rulesets" / "proposals" / "safety_fixtures"


def _fixture_paths() -> list[Path]:
    return sorted(FIXTURES_DIR.glob("*.json"))


@pytest.mark.parametrize("path", _fixture_paths(), ids=lambda p: p.name)
def test_proposal_safety_fixture(path: Path) -> None:
    fixture = json.loads(path.read_text(encoding="utf-8"))
    templates = load_plan_templates()
    baseline = generate_plan(fixture["inputs"], templates)
    applied = apply_diff(baseline, fixture["document"])
    assert applied["ok"], applied
    result = validate_applied_plan(
        baseline,
        applied["plan"],
        equipment=str(fixture["inputs"]["equipment"]),
        session_minutes=int(fixture["inputs"]["session_minutes"]),
        pain_areas=fixture.get("pain_areas") or [],
        templates=templates,
    )
    assert result["valid"] is fixture["expected"]["valid"]
    if not fixture["expected"]["valid"]:
        assert result["code"] == fixture["expected"]["code"]
