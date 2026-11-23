"""Pure recovery-index interpreter (TRD §6).

Must stay in lockstep with `front/src/recovery/computeScore.ts`.
Rounding: half-up at every integer / 4-decimal boundary for cross-language parity.
"""

from __future__ import annotations

import math
from collections.abc import Mapping
from datetime import date
from typing import Any, Literal, TypedDict

FactorName = Literal["sleep", "load", "checkin", "nutrition"]
Band = Literal["green", "yellow", "red"]
Confidence = Literal["high", "medium", "low"]

FACTOR_ORDER: tuple[FactorName, ...] = ("sleep", "load", "checkin", "nutrition")


class ScoreOutput(TypedDict):
    value: int
    band: Band
    confidence: Confidence
    factors: dict[str, float]
    ruleset_version: str


def round_half_up(value: float) -> int:
    if value >= 0:
        return int(math.floor(value + 0.5))
    return int(math.ceil(value - 0.5))


def round4(value: float) -> float:
    return round_half_up(value * 10_000) / 10_000


def clamp(value: float, low: float, high: float) -> float:
    return max(low, min(high, value))


def _parse_date(value: str) -> date:
    return date.fromisoformat(value)


# TRD §13.1: skipped/replaced sessions do not count toward load. `source` does not.
_LOAD_EXCLUDED_OUTCOMES = frozenset({"skipped", "replaced"})


def _counts_toward_load(workout: Mapping[str, Any]) -> bool:
    return workout.get("outcome") not in _LOAD_EXCLUDED_OUTCOMES


def _daily_loads(
    workouts: list[Mapping[str, Any]],
    end: date,
    window_days: int,
) -> list[float]:
    # index 0 = end date, higher index = older days
    loads = [0.0] * window_days
    for workout in workouts:
        if not _counts_toward_load(workout):
            continue
        day = _parse_date(str(workout["date"]))
        offset = (end - day).days
        if 0 <= offset < window_days:
            loads[offset] += float(workout["rpe"]) * float(workout["duration_min"])
    return loads


def _score_sleep(
    sleep: Mapping[str, Any],
    baseline: Mapping[str, Any],
    params: Mapping[str, Any],
) -> int:
    target = float(baseline["target_sleep_hours"])
    hours = float(sleep["hours"])
    quality = float(sleep["quality"])
    full_penalty = float(params["full_penalty_deficit_h"])
    quality_max = float(params["quality_max"])
    duration_weight = float(params["duration_weight"])
    quality_weight = float(params["quality_weight"])

    # 1.2.0+: only a deficit costs points; a long (recovery) night is not scored down.
    penalize_surplus = bool(params.get("penalize_surplus", True))
    gap = abs(hours - target) if penalize_surplus else max(0.0, target - hours)
    duration_ratio = 1.0 - gap / full_penalty
    duration_score = clamp(100.0 * duration_ratio, 0.0, 100.0)
    quality_score = 100.0 * (quality / quality_max)
    mixed = duration_weight * duration_score + quality_weight * quality_score
    return round_half_up(clamp(mixed, 0.0, 100.0))


def _score_load(
    workouts: list[Mapping[str, Any]] | None,
    as_of: date,
    params: Mapping[str, Any],
) -> int:
    acute_days = int(params["acute_days"])
    chronic_days = int(params["chronic_days"])
    ratio_low = float(params["ratio_low"])
    ratio_high = float(params["ratio_high"])
    empty_window_score = int(params["empty_window_score"])

    loads = _daily_loads(workouts or [], as_of, chronic_days)
    acute = sum(loads[:acute_days]) / float(acute_days)
    chronic = sum(loads) / float(chronic_days)

    if acute < 1e-9 and chronic < 1e-9:
        return empty_window_score

    ratio = acute / max(chronic, 1.0)
    if ratio <= ratio_low:
        return 100
    if ratio >= ratio_high:
        return 0
    mapped = 100.0 * (ratio_high - ratio) / (ratio_high - ratio_low)
    return round_half_up(clamp(mapped, 0.0, 100.0))


def _score_checkin(checkin: Mapping[str, Any], params: Mapping[str, Any]) -> int:
    scale_max = float(params["scale_max"])
    energy = float(checkin["energy"]) / scale_max
    mood = float(checkin["mood"]) / scale_max
    soreness = (scale_max + 1.0 - float(checkin["soreness"])) / scale_max
    return round_half_up(clamp(100.0 * (energy + mood + soreness) / 3.0, 0.0, 100.0))


def _score_nutrition(nutrition: Mapping[str, Any], params: Mapping[str, Any]) -> int:
    adherence_max = float(params["adherence_max"])
    adherence = float(nutrition["adherence"])
    hydration_bonus = float(params["hydration_bonus"])
    score = 100.0 * (adherence - 1.0) / (adherence_max - 1.0)
    if bool(nutrition.get("hydration")):
        score = min(100.0, score + hydration_bonus)
    return round_half_up(clamp(score, 0.0, 100.0))


def _band_for(value: int, bands: Mapping[str, Any]) -> Band:
    if value >= int(bands["green_min"]):
        return "green"
    if value >= int(bands["yellow_min"]):
        return "yellow"
    return "red"


def _confidence_for(
    present: list[FactorName],
    conf: Mapping[str, Any],
) -> Confidence:
    n = len(present)
    required = [str(item) for item in conf["required_for_high"]]
    required_ok = all(item in present for item in required)
    if n >= int(conf["high_min_present"]) and required_ok:
        return "high"
    if n >= int(conf["medium_min_present"]):
        return "medium"
    return "low"


def compute_score(inputs: Mapping[str, Any], ruleset: Mapping[str, Any]) -> ScoreOutput:
    """Compute recovery index from daily inputs and a ruleset payload."""
    weights = ruleset["weights"]
    thresholds = ruleset["thresholds"]
    factor_params = ruleset["factor_params"]
    as_of = _parse_date(str(inputs["date"]))
    baseline = inputs.get("baseline") or {"target_sleep_hours": 7.0}

    scores: dict[FactorName, int] = {}
    present: list[FactorName] = []

    if inputs.get("sleep") is not None:
        scores["sleep"] = _score_sleep(inputs["sleep"], baseline, factor_params["sleep"])
        present.append("sleep")

    if "workouts" in inputs and inputs["workouts"] is not None:
        scores["load"] = _score_load(list(inputs["workouts"]), as_of, factor_params["load"])
        present.append("load")

    if inputs.get("checkin") is not None:
        scores["checkin"] = _score_checkin(inputs["checkin"], factor_params["checkin"])
        present.append("checkin")

    if inputs.get("nutrition") is not None:
        scores["nutrition"] = _score_nutrition(inputs["nutrition"], factor_params["nutrition"])
        present.append("nutrition")

    if not present:
        return {
            "value": 50,
            "band": _band_for(50, thresholds["bands"]),
            "confidence": "low",
            "factors": {},
            "ruleset_version": str(ruleset["version"]),
        }

    weight_sum = sum(float(weights[name]) for name in present)
    factors: dict[str, float] = {}
    contrib_sum = 0.0
    for name in FACTOR_ORDER:
        if name not in present:
            continue
        renorm = float(weights[name]) / weight_sum
        contrib = round4(renorm * (scores[name] - 50) / 100.0)
        factors[name] = contrib
        contrib_sum += contrib

    value = int(clamp(float(round_half_up(50.0 + 100.0 * contrib_sum)), 0.0, 100.0))
    confidence = _confidence_for(present, thresholds["confidence"])
    band = _band_for(value, thresholds["bands"])

    return {
        "value": value,
        "band": band,
        "confidence": confidence,
        "factors": factors,
        "ruleset_version": str(ruleset["version"]),
    }
