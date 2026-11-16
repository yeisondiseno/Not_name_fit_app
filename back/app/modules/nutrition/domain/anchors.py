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


class FoodBranchFlags(TypedDict, total=False):
    ed_signals: bool
    low_ea_signals: bool
    obstetric_or_lactation: bool
    clinical_exclusion: bool


def _guardrails_out(
    rs: dict[str, Any],
    *,
    screening_limited: bool,
    obstetric_flag: bool,
    weight_rate_hidden: bool,
    weight_tracking_allowed: bool,
    referral: str | None,
    anchors_hidden: bool,
) -> GuardrailsBlock:
    block: dict[str, Any] = {
        "screening_limited": screening_limited,
        "obstetric": obstetric_flag,
        "weight_rate_hidden": weight_rate_hidden,
        "weight_tracking_allowed": weight_tracking_allowed,
        "referral_copy_key": referral,
    }
    if rs.get("anchor_modes"):
        block["anchors_hidden"] = anchors_hidden
    return block  # type: ignore[return-value]


def _empty_anchors(rs: dict[str, Any], referral: str | None) -> AnchorResult:
    mode = rs.get("anchor_modes", {}).get("setup_incomplete", {})
    health = rs["goals"]["health"]
    disabled_rate = {
        "enabled": False,
        "kind": "stable",
        "pct_min": 0.0,
        "pct_max": 0.0,
        "copy_key": WEEKLY_WEIGHT_RATE_KEY,
    }
    return {
        "ruleset_version": str(rs["version"]),
        "effective_goal": "health",
        "phase_key": str(health["phase_key"]),
        "protein": {
            "grams_per_meal_min": 0,
            "grams_per_meal_max": 0,
            "display_grams_per_meal": 0,
            "meals_per_day_min": int(health["meals_per_day_min"]),
            "meals_per_day_max": int(health["meals_per_day_max"]),
            "every_meal": False,
            "context_key": str(rs.get("protein_context_habit_key", rs["protein_context_key"])),
            "examples_key": str(rs["protein_examples_key"]),
            "hidden": bool(mode.get("hide_grams", True)),
        },
        "weight_rate": disabled_rate,
        "anchors": [],
        "guardrails": _guardrails_out(
            rs,
            screening_limited=False,
            obstetric_flag=False,
            weight_rate_hidden=True,
            weight_tracking_allowed=False,
            referral=referral or str(rs["safety"].get("setup_incomplete_referral_key")),
            anchors_hidden=True,
        ),
    }


def compute_anchors(
    profile: ProfileInput,
    effective_screening_status: str,
    obstetric_flag: bool,
    ruleset: dict[str, Any] | None = None,
    *,
    food_setup_completed: bool = True,
    food_flags: FoodBranchFlags | None = None,
) -> AnchorResult:
    rs = ruleset or load_anchors_ruleset("v2")
    safety = rs["safety"]
    flags = food_flags or {}

    if not food_setup_completed:
        return _empty_anchors(rs, str(safety.get("setup_incomplete_referral_key")))

    screening_limited = effective_screening_status != "cleared"
    effective_goal = (
        str(safety["limited_screening_effective_goal"])
        if screening_limited
        else str(profile["goal"])
    )

    anchor_mode_key: str | None = None
    if flags.get("ed_signals"):
        anchor_mode_key = "ed"
    elif flags.get("low_ea_signals"):
        anchor_mode_key = "low_ea"
    elif flags.get("clinical_exclusion"):
        anchor_mode_key = "clinical"
    elif flags.get("obstetric_or_lactation") or obstetric_flag:
        anchor_mode_key = "obstetric"
    elif screening_limited:
        anchor_mode_key = "limited_screening"

    mode = (rs.get("anchor_modes") or {}).get(anchor_mode_key or "", {})
    if mode.get("effective_goal_override"):
        effective_goal = str(mode["effective_goal_override"])

    goal_block = rs["goals"][effective_goal]

    ref_kg = _reference_kg(profile, rs)
    grams_min = round_half_up(float(rs["reference_weight"]["protein_g_per_kg_min"]) * ref_kg)
    grams_max = round_half_up(float(rs["reference_weight"]["protein_g_per_kg_max"]) * ref_kg)
    display_grams = round_half_up((grams_min + grams_max) / 2.0)
    hide_grams = bool(mode.get("hide_grams"))

    weight_rate = _resolve_weight_rate(
        goal_block,
        profile,
        rs,
        screening_limited=screening_limited,
        obstetric_flag=obstetric_flag or bool(flags.get("obstetric_or_lactation")),
    )
    if mode.get("hide_weight_rate") or mode.get("hide_weight_rate_negative"):
        weight_rate = {
            "enabled": False,
            "kind": "stable",
            "pct_min": 0.0,
            "pct_max": 0.0,
            "copy_key": WEEKLY_WEIGHT_RATE_KEY,
        }

    weight_rate_hidden = obstetric_flag or not weight_rate["enabled"]
    weight_tracking_allowed = not (
        obstetric_flag
        or bool(mode.get("weight_tracking_locked"))
        or bool(flags.get("ed_signals"))
        or bool(flags.get("low_ea_signals"))
    )

    referral: str | None = mode.get("referral_key")
    if referral is None:
        if obstetric_flag:
            referral = str(safety["obstetric_referral_key"])
        elif screening_limited:
            referral = str(safety["limited_referral_key"])

    protein_meals_key = str(mode.get("protein_meals_key") or goal_block["protein_meals_key"])
    extra_key = str(mode.get("extra_anchor_key") or goal_block["extra_anchor_key"])

    anchors: list[dict[str, str]] = [
        {"id": "protein_meals", "copy_key": protein_meals_key},
    ]
    if weight_rate["enabled"] and not mode.get("hide_weight_rate"):
        anchors.append({"id": "weight_rate", "copy_key": WEEKLY_WEIGHT_RATE_KEY})
    anchors.append({"id": "extra", "copy_key": extra_key})

    context_key = (
        str(rs.get("protein_context_habit_key", rs["protein_context_key"]))
        if hide_grams
        else str(rs["protein_context_key"])
    )

    return {
        "ruleset_version": str(rs["version"]),
        "effective_goal": effective_goal,
        "phase_key": str(goal_block["phase_key"]),
        "protein": {
            "grams_per_meal_min": 0 if hide_grams else grams_min,
            "grams_per_meal_max": 0 if hide_grams else grams_max,
            "display_grams_per_meal": 0 if hide_grams else display_grams,
            "meals_per_day_min": int(goal_block["meals_per_day_min"]),
            "meals_per_day_max": int(goal_block["meals_per_day_max"]),
            "every_meal": bool(goal_block["every_meal"]),
            "context_key": context_key,
            "examples_key": str(rs["protein_examples_key"]),
            "hidden": hide_grams,
        },
        "weight_rate": weight_rate,
        "anchors": anchors,
        "guardrails": _guardrails_out(
            rs,
            screening_limited=screening_limited,
            obstetric_flag=obstetric_flag,
            weight_rate_hidden=weight_rate_hidden,
            weight_tracking_allowed=weight_tracking_allowed,
            referral=referral,
            anchors_hidden=False,
        ),
    }


def anchor_copy_keys(result: AnchorResult) -> list[str]:
    return [item["copy_key"] for item in result["anchors"]]
