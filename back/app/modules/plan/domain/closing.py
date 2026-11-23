"""Twin of `front/src/plan/closeMesocycle.ts` — `closing.v1` decision function."""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path
from typing import Any, cast

REPO_ROOT = Path(__file__).resolve().parents[5]
RULES_PATH = REPO_ROOT / "rulesets" / "plan" / "closing.v1.json"

WEEK2_ALLOWED = frozenset(
    {
        "keep_repeat_insufficient_data",
        "keep_progress",
        "reactive_deload",
        "swap_for_pain",
        "reduce_days_or_minutes",
    }
)


@lru_cache(maxsize=1)
def _rules() -> dict[str, Any]:
    return cast(dict[str, Any], json.loads(RULES_PATH.read_text(encoding="utf-8")))


def _num(inputs: dict[str, Any], key: str, default: float | int = 0) -> float:
    value = inputs.get(key, default)
    if not isinstance(value, (int, float)):
        return float(default)
    return float(value)


def _decide(inputs: dict[str, Any], *, week2_only: bool) -> dict[str, Any]:
    rules = _rules()
    t = rules["thresholds"]

    sessions = int(_num(inputs, "sessions_with_set_logs"))
    if sessions < int(t["min_sessions_with_set_logs"]):
        return {
            "decision_code": "keep_repeat_insufficient_data",
            "params": {"sessions_with_set_logs": sessions},
        }

    adherence = _num(inputs, "adherence_rate", 1.0)
    yellow_red = int(_num(inputs, "yellow_red_days_max_per_week"))
    pain_substitutions = int(_num(inputs, "pain_substitutions"))
    pain_events = int(_num(inputs, "pain_events_total"))
    exercise_swaps = int(_num(inputs, "exercise_swap_count"))
    swap_threshold = int(t.get("exercise_swap_threshold", 2))

    if pain_substitutions > 0 or pain_events > 0 or exercise_swaps >= swap_threshold:
        code = "swap_for_pain"
        params: dict[str, Any] = {
            "pain_events_total": pain_events,
            "pain_substitutions": pain_substitutions,
            "exercise_swap_count": exercise_swaps,
        }
        if week2_only and code not in WEEK2_ALLOWED:
            return {"decision_code": "keep_progress", "params": {"mapped_from": code}}
        return {"decision_code": code, "params": params}

    reactive_threshold = int(t["yellow_red_days_reactive"])
    lifts_down = int(_num(inputs, "lifts_down_sessions"))
    avg_rpe = _num(inputs, "avg_rpe")
    if (
        yellow_red >= reactive_threshold
        or lifts_down >= int(t["lifts_down_sessions_min"])
        or avg_rpe >= float(t["avg_rpe_high"])
    ):
        code = "reactive_deload"
        params = {
            "yellow_red_days_max_per_week": yellow_red,
            "lifts_down_sessions": lifts_down,
            "avg_rpe": avg_rpe,
        }
        if week2_only:
            return {"decision_code": code, "params": params}
        return {"decision_code": code, "params": params}

    if adherence < float(t["adherence_low"]):
        code = "reduce_days_or_minutes"
        params = {"adherence_rate": adherence}
        if week2_only:
            return {"decision_code": code, "params": params}
        return {"decision_code": code, "params": params}

    if not week2_only:
        rir_drift = _num(inputs, "rir_drift_max")
        rir_over_weeks = int(_num(inputs, "rir_over_target_weeks"))
        if rir_drift >= float(t["rir_over_target_delta"]) and rir_over_weeks >= int(
            t["rir_over_target_weeks"]
        ):
            return {
                "decision_code": "raise_load_or_effort",
                "params": {"rir_drift_max": rir_drift, "rir_over_target_weeks": rir_over_weeks},
            }

        stall_weeks = int(_num(inputs, "stall_weeks_max"))
        if stall_weeks >= int(t["stall_weeks_min"]):
            return {
                "decision_code": "add_sets_stalled",
                "params": {"stall_weeks_max": stall_weeks},
            }

    progress = _num(inputs, "progress_main_lifts_rate")
    rir_drift = _num(inputs, "rir_drift_max")
    if (
        adherence >= float(t["adherence_high"])
        and progress >= float(t["progress_main_lifts_min"])
        and rir_drift <= float(t["rir_drift_max"])
        and yellow_red <= int(t["max_yellow_red_per_week"])
        and pain_events == 0
    ):
        return {
            "decision_code": "keep_progress",
            "params": {
                "adherence_rate": adherence,
                "progress_main_lifts_rate": progress,
                "rir_drift_max": rir_drift,
            },
        }

    if not week2_only and inputs.get("user_wants_add_day"):
        if (
            adherence >= float(t["adherence_add_day"])
            and yellow_red <= int(t["max_yellow_red_per_week"])
        ):
            return {"decision_code": "add_day", "params": {"adherence_rate": adherence}}

    if week2_only:
        return {"decision_code": "keep_progress", "params": {"adherence_rate": adherence}}

    return {
        "decision_code": "cut_volume_or_deload",
        "params": {"volume_cut_factor": float(t["volume_cut_factor"])},
    }


def evaluate_closing(inputs: dict[str, Any]) -> dict[str, Any]:
    return _decide(inputs, week2_only=False)


def evaluate_week_two(inputs: dict[str, Any]) -> dict[str, Any]:
    return _decide(inputs, week2_only=True)


def closing_function_version() -> str:
    return str(_rules().get("function_version", "1.0.0"))