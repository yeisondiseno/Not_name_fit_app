"""Twin of `front/src/plan/walkLevels.ts`."""

from __future__ import annotations

import json
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any, Literal, cast

WalkLevel = Literal[1, 2, 3]
Band = Literal["green", "yellow", "red"]

REPO_ROOT = Path(__file__).resolve().parents[5]
RULES_PATH = REPO_ROOT / "rulesets" / "plan" / "walk_levels.v1.json"


@dataclass(frozen=True, slots=True)
class WalkLevelInputs:
    chosen_level: WalkLevel | None
    food_setup_completed: bool
    ed_signals: bool
    low_ea_signals: bool
    obstetric_or_lactation: bool
    clinical_exclusion: bool
    effective_screening_status: Literal["cleared", "limited"]
    band: Band
    strength_days_per_week: Literal[2, 3, 4]


@dataclass(frozen=True, slots=True)
class WalkLevelResult:
    offered_levels: list[WalkLevel]
    default_level: WalkLevel
    show_targets: bool
    show_weekly_total: bool
    weekly_goal_days: int
    short_walks_enabled: bool
    full_walk_target_minutes: int
    short_walk_target_minutes: int
    counts_as_walk_day_minutes: int


@lru_cache(maxsize=1)
def _rules() -> dict[str, Any]:
    return cast(dict[str, Any], json.loads(RULES_PATH.read_text(encoding="utf-8")))


def _level3_blocked(inp: WalkLevelInputs) -> bool:
    if not inp.food_setup_completed:
        return True
    if inp.ed_signals or inp.low_ea_signals:
        return True
    if inp.obstetric_or_lactation or inp.clinical_exclusion:
        return True
    return False


def _full_walk_minutes(level: WalkLevel, ramp_week: int = 0) -> int:
    spec = _rules()["levels"][str(level)]
    if level == 1:
        extra = int(spec["full_walk_ramp_per_week_minutes"]) * ramp_week
        return min(int(spec["full_walk_cap_minutes"]), int(spec["full_walk_minutes"]) + extra)
    return int(spec["full_walk_minutes"])


def _short_walk_minutes(level: WalkLevel, ramp_week: int = 0) -> int:
    spec = _rules()["levels"][str(level)]
    if level == 1:
        if _full_walk_minutes(1, ramp_week) >= int(spec["full_walk_cap_minutes"]):
            return int(spec["short_walk_after_ramp_minutes"])
    return int(spec["short_walk_minutes"])


def evaluate_walk_levels(inp: WalkLevelInputs, ramp_week: int = 0) -> WalkLevelResult:
    rules = _rules()
    offered: list[WalkLevel] = [1, 2]
    if not _level3_blocked(inp):
        offered.append(3)
    default_raw = inp.chosen_level if inp.chosen_level is not None else rules["default_level"]
    default_level: WalkLevel = default_raw if default_raw in offered else rules["default_level"]
    show_targets = not inp.ed_signals
    show_weekly_total = not inp.ed_signals
    short_enabled = not inp.low_ea_signals and inp.band != "red"
    weekly_goal = int(rules["weekly_goal_days"])
    if inp.low_ea_signals:
        s = inp.strength_days_per_week
        weekly_goal = 4 if s == 2 else 3 if s == 3 else 2
    level_for_targets: WalkLevel = default_level if default_level in offered else 2
    return WalkLevelResult(
        offered_levels=offered,
        default_level=default_level,
        show_targets=show_targets,
        show_weekly_total=show_weekly_total,
        weekly_goal_days=0 if inp.ed_signals else weekly_goal,
        short_walks_enabled=short_enabled,
        full_walk_target_minutes=_full_walk_minutes(level_for_targets, ramp_week),
        short_walk_target_minutes=_short_walk_minutes(level_for_targets, ramp_week),
        counts_as_walk_day_minutes=int(rules["counts_as_walk_day_minutes"]),
    )