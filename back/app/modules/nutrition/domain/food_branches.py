"""Derive Food safety branches (TRD §6.13, app-flow §7.0)."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Literal, TypedDict, cast

F4Answer = Literal["yes", "prefer_not_to_say"]


class FoodTrainingFlags(TypedDict):
    ed_signals: bool
    low_ea_signals: bool
    obstetric_or_lactation: bool
    clinical_exclusion: bool


class FoodBranchResult(TypedDict):
    branch_table_version: str
    active_branches: list[str]
    lock_sources: list[str]
    referral_key: str | None
    training_flags: FoodTrainingFlags


def _ruleset_path() -> Path:
    return (
        Path(__file__).resolve().parents[5] / "rulesets" / "nutrition" / "food_branches.v1.json"
    )


def load_food_branches_ruleset() -> dict[str, Any]:
    return cast(dict[str, Any], json.loads(_ruleset_path().read_text(encoding="utf-8")))


def _ed_triggered(f4_stored: dict[str, F4Answer], rs: dict[str, Any]) -> bool:
    for code in rs["ed_trigger_codes"]:
        if code in f4_stored:
            return True
    return False


def _low_ea_triggered(f4_stored: dict[str, F4Answer], rs: dict[str, Any]) -> bool:
    code = rs["low_ea_trigger_code"]
    return code in f4_stored


def _clinical_triggered(f3: dict[str, Any], rs: dict[str, Any]) -> bool:
    kinds = set(f3.get("condition_kind") or [])
    if kinds.intersection(rs["clinical_condition_kinds"]):
        return True
    if f3.get("weight_loss_medication"):
        return True
    if f3.get("bariatric_surgery"):
        return True
    if f3.get("prescribed_diet"):
        return True
    return False


def _obstetric_triggered(*, screening_obstetric: bool, breastfeeding: bool) -> bool:
    return screening_obstetric or breastfeeding


def derive_food_branches(
    *,
    f4_stored: dict[str, F4Answer],
    f3: dict[str, Any] | None = None,
    screening_limited: bool = False,
    screening_obstetric: bool = False,
    breastfeeding: bool = False,
    ruleset: dict[str, Any] | None = None,
) -> FoodBranchResult:
    """From stored F4 trigger codes (yes / prefer_not_to_say only) and F3 context."""
    rs = ruleset or load_food_branches_ruleset()
    f3 = f3 or {}
    active: list[str] = []
    lock_sources: list[str] = []
    branches = rs["branches"]

    if _ed_triggered(f4_stored, rs):
        active.append("ed")
        lock_sources.extend(branches["ed"]["lock_sources"])
    if _low_ea_triggered(f4_stored, rs):
        active.append("low_ea")
        lock_sources.extend(branches["low_ea"]["lock_sources"])
    if _clinical_triggered(f3, rs):
        active.append("clinical")
        lock_sources.extend(branches["clinical"]["lock_sources"])
    if _obstetric_triggered(screening_obstetric=screening_obstetric, breastfeeding=breastfeeding):
        active.append("obstetric")
        lock_sources.extend(branches["obstetric"]["lock_sources"])
    if screening_limited:
        active.append("limited_screening")

    lock_sources = sorted(set(lock_sources))

    training: FoodTrainingFlags = {
        "ed_signals": "ed" in active,
        "low_ea_signals": "low_ea" in active,
        "obstetric_or_lactation": "obstetric" in active,
        "clinical_exclusion": "clinical" in active,
    }

    referral_key: str | None = None
    for branch_id in rs["referral_priority"]:
        if branch_id in active:
            referral_key = branches[branch_id]["referral_key"]
            break

    return {
        "branch_table_version": str(rs["version"]),
        "active_branches": active,
        "lock_sources": lock_sources,
        "referral_key": referral_key,
        "training_flags": training,
    }


def f4_codes_for_storage(values: dict[str, Any], rs: dict[str, Any] | None = None) -> dict[str, F4Answer]:
    """Keep only positive F4 answers (yes / prefer_not_to_say); drop nos."""
    rs = rs or load_food_branches_ruleset()
    positive = set(rs["f4_positive_values"])
    stored: dict[str, F4Answer] = {}
    for key, raw in values.items():
        if raw in positive:
            stored[key] = cast(F4Answer, raw)
    return stored