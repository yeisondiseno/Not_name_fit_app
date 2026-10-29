"""Food anchors (TRD §13.3). Twin of `front/src/nutrition/computeAnchors.ts` + `CONTRACT.md`."""

from __future__ import annotations

import math
from typing import Any, TypedDict

from app.modules.nutrition.ruleset import load_anchors_ruleset

WEEKLY_WEIGHT_RATE_KEY = "nutrition.anchor.weeklyWeightRate"


class ProfileInput(TypedDict):
    goal: str
    weight_kg: float
    height_cm: float


class GuardrailsBlock(TypedDict):
    screening_limited: bool
    obstetric: bool
    weight_rate_hidden: bool
    weight_tracking_allowed: bool
    referral_copy_key: str | None


class AnchorResult(TypedDict):
    ruleset_version: str
    effective_goal: str
    phase_key: str
    protein: dict[str, Any]
    weight_rate: dict[str, Any]
    anchors: list[dict[str, str]]
    guardrails: GuardrailsBlock


def round_half_up(value: float) -> int:
    if value >= 0:
        return int(math.floor(value + 0.5))
    return int(math.ceil(value - 0.5))


def _reference_kg(profile: ProfileInput, ruleset: dict[str, Any]) -> float:
    height_m = profile["height_cm"] / 100.0
    weight = profile["weight_kg"]
    bmi = weight / (height_m**2)
    ref = ruleset["reference_weight"]
    if bmi >= float(ref["obesity_bmi_min"]):
        return float(ref["obesity_reference_bmi"]) * (height_m**2)
    return weight


def _resolve_weight_rate(
    goal_block: dict[str, Any],
    profile: ProfileInput,
    ruleset: dict[str, Any],
    *,
    screening_limited: bool,
    obstetric_flag: bool,
) -> dict[str, Any]:
    if obstetric_flag:
        return {
            "enabled": False,
            "kind": "stable",
            "pct_min": 0.0,
            "pct_max": 0.0,
            "copy_key": WEEKLY_WEIGHT_RATE_KEY,
        }
    if screening_limited:
        return {
            "enabled": True,
            "kind": "stable",
            "pct_min": 0.0,
            "pct_max": 0.0,
            "copy_key": WEEKLY_WEIGHT_RATE_KEY,
        }

    raw = goal_block["weight_rate"]
    kind = str(raw["kind"])

    if kind == "gain":
        return {
            "enabled": True,
            "kind": "gain",
            "pct_min": float(raw["pct_min"]),
            "pct_max": float(raw["pct_max"]),
            "copy_key": WEEKLY_WEIGHT_RATE_KEY,
        }

    if kind == "loss":
        height_m = profile["height_cm"] / 100.0
        bmi = profile["weight_kg"] / (height_m**2)
        lean = bmi <= float(ruleset["lean_fat_loss"]["bmi_max_inclusive"])
        if lean:
            pct_min = float(raw["lean_pct_min"])
            pct_max = float(raw["lean_pct_max"])
        else:
            pct_min = float(raw["pct_min"])
            pct_max = float(raw["pct_max"])
        return {
            "enabled": True,
            "kind": "loss",
            "pct_min": pct_min,
            "pct_max": pct_max,
            "copy_key": WEEKLY_WEIGHT_RATE_KEY,
        }

    if kind == "stable_band":
        band = float(raw["band_pct"])
        return {
            "enabled": True,
            "kind": "stable_band",
            "pct_min": -band,
            "pct_max": band,
            "copy_key": WEEKLY_WEIGHT_RATE_KEY,
        }

    return {
        "enabled": True,
        "kind": "stable",
        "pct_min": 0.0,
        "pct_max": 0.0,
        "copy_key": WEEKLY_WEIGHT_RATE_KEY,
    }


def compute_anchors(
    profile: ProfileInput,
    effective_screening_status: str,
    obstetric_flag: bool,
    ruleset: dict[str, Any] | None = None,
) -> AnchorResult:
    rs = ruleset or load_anchors_ruleset()
    screening_limited = effective_screening_status != "cleared"
    safety = rs["safety"]

    effective_goal = (
        str(safety["limited_screening_effective_goal"])
        if screening_limited
        else str(profile["goal"])
    )
    goal_block = rs["goals"][effective_goal]

    ref_kg = _reference_kg(profile, rs)
    grams_min = round_half_up(float(rs["reference_weight"]["protein_g_per_kg_min"]) * ref_kg)
    grams_max = round_half_up(float(rs["reference_weight"]["protein_g_per_kg_max"]) * ref_kg)
    display_grams = round_half_up((grams_min + grams_max) / 2.0)

    weight_rate = _resolve_weight_rate(
        goal_block,
        profile,
        rs,
        screening_limited=screening_limited,
        obstetric_flag=obstetric_flag,
    )
    weight_rate_hidden = obstetric_flag
    weight_tracking_allowed = not obstetric_flag

    referral: str | None = None
    if obstetric_flag:
        referral = str(safety["obstetric_referral_key"])
    elif screening_limited:
        referral = str(safety["limited_referral_key"])

    anchors: list[dict[str, str]] = [
        {"id": "protein_meals", "copy_key": str(goal_block["protein_meals_key"])},
    ]
    if weight_rate["enabled"]:
        anchors.append({"id": "weight_rate", "copy_key": WEEKLY_WEIGHT_RATE_KEY})
    anchors.append({"id": "extra", "copy_key": str(goal_block["extra_anchor_key"])})

    return {
        "ruleset_version": str(rs["version"]),
        "effective_goal": effective_goal,
        "phase_key": str(goal_block["phase_key"]),
        "protein": {
            "grams_per_meal_min": grams_min,
            "grams_per_meal_max": grams_max,
            "display_grams_per_meal": display_grams,
            "meals_per_day_min": int(goal_block["meals_per_day_min"]),
            "meals_per_day_max": int(goal_block["meals_per_day_max"]),
            "every_meal": bool(goal_block["every_meal"]),
            "context_key": str(rs["protein_context_key"]),
            "examples_key": str(rs["protein_examples_key"]),
        },
        "weight_rate": weight_rate,
        "anchors": anchors,
        "guardrails": {
            "screening_limited": screening_limited,
            "obstetric": obstetric_flag,
            "weight_rate_hidden": weight_rate_hidden,
            "weight_tracking_allowed": weight_tracking_allowed,
            "referral_copy_key": referral,
        },
    }


def anchor_copy_keys(result: AnchorResult) -> list[str]:
    return [item["copy_key"] for item in result["anchors"]]
