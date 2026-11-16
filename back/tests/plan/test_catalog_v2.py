"""Slice 131 — exercise_catalog v2 field completeness."""

from __future__ import annotations

import json
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[3]
TEMPLATES_PATH = REPO_ROOT / "rulesets" / "plan" / "plan_templates.v2.json"

REQUIRED = (
    "equipment_required",
    "load_type",
    "unit",
    "unilateral",
    "ladder_id",
    "ladder_step",
    "substitutes",
    "rest_class",
    "rep_range",
    "tempo",
    "cue_keys",
    "media_ref",
)


def _load_catalog() -> list[dict]:
    data = json.loads(TEMPLATES_PATH.read_text(encoding="utf-8"))
    assert data["version"] == "plan_templates.v2"
    return data["exercise_catalog"]


def test_every_catalog_entry_has_v2_fields() -> None:
    for ex in _load_catalog():
        ex_id = ex["id"]
        for key in REQUIRED:
            assert key in ex, f"{ex_id} missing {key}"
        assert isinstance(ex["substitutes"], list)
        assert isinstance(ex["cue_keys"], list) and len(ex["cue_keys"]) == 3


def test_pull_up_dip_inverted_row_equipment_fixes() -> None:
    by_id = {row["id"]: row for row in _load_catalog()}
    pull_up = by_id["pull_up"]["equipment_required"]
    assert "pull_up_bar" in pull_up["all_of"]
    dip = by_id["dip"]["equipment_required"]
    assert dip["any_of"] or dip["all_of"]
    inverted = by_id["inverted_row"]["equipment_required"]
    assert set(inverted["any_of"]) >= {"pull_up_bar", "sturdy_table"}