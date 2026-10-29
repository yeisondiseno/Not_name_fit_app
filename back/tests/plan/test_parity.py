"""Parity fixtures for generate_plan / adjust_session (TRD §13.1)."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import pytest

from app.modules.plan.domain.engine import PLAN_SCHEMA, adjust_session, generate_plan
from app.modules.plan.templates import load_plan_templates

REPO_ROOT = Path(__file__).resolve().parents[3]
FIXTURES_DIR = REPO_ROOT / "rulesets" / "plan" / "fixtures"
HARD_LOWER_MOVEMENTS = frozenset({"squat", "hinge"})
PLAN_KEYS = {
    "schema",
    "template_version",
    "generator_version",
    "plan_name_key",
    "why_key",
    "phase_key",
    "goal",
    "training_status",
    "days_per_week",
    "session_minutes",
    "equipment",
    "mesocycle_weeks",
    "screening",
    "weeks",
}
SESSION_KEYS = {
    "day_index",
    "weekday",
    "kind",
    "name_key",
    "planned_minutes",
    "recurring_activity_kind",
    "exercises",
}
EXERCISE_KEYS = {
    "id",
    "name_key",
    "movement",
    "muscles_primary",
    "muscles_secondary",
    "sets",
    "rep_min",
    "rep_max",
    "rir_min",
    "rir_max",
    "optional",
}


def _fixture_paths() -> list[Path]:
    return sorted(FIXTURES_DIR.glob("*.json"))


def _week1_sessions(plan: dict[str, Any]) -> list[dict[str, Any]]:
    return list(plan["weeks"][0]["sessions"])


def _strength_week1(plan: dict[str, Any]) -> list[dict[str, Any]]:
    return [item for item in _week1_sessions(plan) if item["kind"] == "strength"]


def _assert_generate(plan: dict[str, Any], expected: dict[str, Any], templates: dict[str, Any]) -> None:
    assert plan["schema"] == PLAN_SCHEMA
    assert set(plan.keys()) == PLAN_KEYS
    assert plan["screening"] == {"status": plan["screening"]["status"]}
    assert set(plan["screening"].keys()) == {"status"}
    assert plan["template_version"] == templates["version"]
    assert plan["mesocycle_weeks"] == expected["mesocycle_weeks"]
    for week in plan["weeks"]:
        assert set(week.keys()) == {"week_index", "is_deload", "sessions"}
        for item in week["sessions"]:
            assert set(item.keys()) == SESSION_KEYS
            for exercise in item["exercises"]:
                assert set(exercise.keys()) == EXERCISE_KEYS
    week1 = _week1_sessions(plan)
    strength = _strength_week1(plan)

    if expected.get("no_strength_plan"):
        assert len(strength) == expected["session_count"] == 0
        assert [item["kind"] for item in week1] == expected["session_kinds"]
        assert [item["name_key"] for item in week1] == expected["session_name_keys"]
        assert all(item["kind"] != "strength" for week in plan["weeks"] for item in week["sessions"])
        return

    assert len(strength) == expected["session_count"]
    assert [item["kind"] for item in strength] == expected["session_kinds"]
    assert [item["name_key"] for item in strength] == expected["session_name_keys"]

    if "sets_per_exercise" in expected:
        compounds = templates["generator_rules"]["compound_movements"]
        # Compound (start/low-end) volume in week-1 strength sessions; isolation may differ.
        compound_sets = [
            ex["sets"]
            for item in strength
            for ex in item["exercises"]
            if ex["movement"] in compounds
        ]
        assert compound_sets
        assert all(value == expected["sets_per_exercise"] for value in compound_sets)

    if "recurring_block_weekday" in expected:
        blocks = [item for item in week1 if item["kind"] == "recurring_block"]
        assert any(item["weekday"] == expected["recurring_block_weekday"] for item in blocks)

    if "no_lower_before_weekday" in expected:
        weekday = expected["no_lower_before_weekday"]
        for item in week1:
            if item["weekday"] != weekday:
                continue
            movements = {ex["movement"] for ex in item["exercises"]}
            assert not movements.intersection(HARD_LOWER_MOVEMENTS)

    last = plan["weeks"][-1]
    assert last["week_index"] == plan["mesocycle_weeks"]
    assert last["is_deload"] is True


def _assert_adjust(result: dict[str, Any], expected: dict[str, Any]) -> None:
    session = result["session"]
    params = result["adjustment_params"]
    if "adjustment_key" in expected:
        assert result["adjustment_key"] == expected["adjustment_key"]
    if "kind" in expected:
        assert session["kind"] == expected["kind"]
    if "name_key" in expected:
        assert session["name_key"] == expected["name_key"]
    if "planned_minutes" in expected:
        assert session["planned_minutes"] == expected["planned_minutes"]
    if "exercise_count" in expected:
        assert len(session["exercises"]) == expected["exercise_count"]
    if "exercise_id" in expected:
        assert session["exercises"]
        assert session["exercises"][0]["id"] == expected["exercise_id"]
    if "sets" in expected:
        assert session["exercises"]
        assert session["exercises"][0]["sets"] == expected["sets"]
    if "rir_min" in expected:
        assert session["exercises"]
        assert session["exercises"][0]["rir_min"] == expected["rir_min"]
    if "rir_max" in expected:
        assert session["exercises"]
        assert session["exercises"][0]["rir_max"] == expected["rir_max"]
    if "progression_allowed" in expected:
        assert params["progression_allowed"] is expected["progression_allowed"]
    if "no_top_sets" in expected:
        assert params.get("no_top_sets") is expected["no_top_sets"]
    if "sets_removed" in expected:
        assert params["sets_removed"] == expected["sets_removed"]
    if "allow_failure" in expected:
        assert params["allow_failure"] is expected["allow_failure"]
    if "gather_information" in expected:
        assert params["gather_information"] is expected["gather_information"]


@pytest.mark.parametrize("fixture_path", _fixture_paths(), ids=lambda p: p.stem)
def test_parity_fixture(fixture_path: Path) -> None:
    templates = load_plan_templates()
    fixture = json.loads(fixture_path.read_text(encoding="utf-8"))
    assert fixture["template_version"] == templates["version"]

    if "inputs" in fixture:
        actual = generate_plan(fixture["inputs"], templates)
        _assert_generate(actual, fixture["expected"], templates)
        return

    actual = adjust_session(
        fixture["session"],
        fixture["band"],
        fixture["confidence"],
        fixture.get("pain_areas") or [],
        templates,
    )
    _assert_adjust(actual, fixture["expected"])


def test_fixtures_exist() -> None:
    names = {path.stem for path in _fixture_paths()}
    assert any(name.startswith("adjust_") for name in names)
    assert "3d_novice_full_gym" in names
    assert "3d_football_thursday_hard" in names
