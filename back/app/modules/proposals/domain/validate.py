"""Proposal diff document validation — twin of `front/src/plan/applyDiff.ts` (`validateDiffDocument`)."""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path
from typing import Any, Literal, TypedDict, cast

from app.modules.plan.domain.day_kinds import weekday_allows_move_target

REPO_ROOT = Path(__file__).resolve().parents[5]
DIFF_SCHEMA_PATH = REPO_ROOT / "rulesets" / "proposals" / "diff.schema.v1.json"


class ValidateOk(TypedDict):
    valid: Literal[True]


class ValidateFail(TypedDict):
    valid: Literal[False]
    code: str


ValidateResult = ValidateOk | ValidateFail


@lru_cache(maxsize=1)
def _schema() -> dict[str, Any]:
    return cast(dict[str, Any], json.loads(DIFF_SCHEMA_PATH.read_text(encoding="utf-8")))


def allowed_ops() -> frozenset[str]:
    raw = _schema().get("allowed_ops", [])
    return frozenset(str(item) for item in raw)


ALLOWED_OPS = allowed_ops()


def _validate_change_days(op: dict[str, Any]) -> ValidateResult:
    days = op.get("days_per_week")
    weekdays = op.get("weekdays")
    if not isinstance(days, int) or days < 2 or days > 4:
        return {"valid": False, "code": "invalid_days_per_week"}
    if not isinstance(weekdays, list) or len(weekdays) != days:
        return {"valid": False, "code": "invalid_weekdays"}
    for item in weekdays:
        if not isinstance(item, int) or item < 1 or item > 7:
            return {"valid": False, "code": "invalid_weekday"}
    if len(set(weekdays)) != len(weekdays):
        return {"valid": False, "code": "duplicate_weekday"}
    minutes = op.get("session_minutes")
    if minutes is not None:
        if minutes not in (30, 45, 60, 75):
            return {"valid": False, "code": "invalid_session_minutes"}
    return {"valid": True}


def _validate_change_equipment(op: dict[str, Any]) -> ValidateResult:
    place = op.get("place")
    inv_hash = op.get("inventory_hash")
    if place not in ("gym", "home"):
        return {"valid": False, "code": "invalid_place"}
    if not isinstance(inv_hash, str) or not inv_hash:
        return {"valid": False, "code": "invalid_inventory_hash"}
    return {"valid": True}


def _validate_new_mesocycle(op: dict[str, Any]) -> ValidateResult:
    meso = op.get("mesocycle_index")
    if not isinstance(meso, int) or meso < 1:
        return {"valid": False, "code": "invalid_mesocycle_index"}
    adjustments = op.get("adjustments")
    if not isinstance(adjustments, list) or len(adjustments) > 8:
        return {"valid": False, "code": "invalid_adjustments"}
    for item in adjustments:
        if not isinstance(item, str):
            return {"valid": False, "code": "invalid_adjustments"}
    return {"valid": True}


def _validate_op(op: dict[str, Any], *, day_kinds: dict[str, str] | None = None) -> ValidateResult:
    name = op.get("op")
    if name not in ALLOWED_OPS:
        return {"valid": False, "code": "unknown_op"}

    if name == "set_walk_level":
        return {"valid": False, "code": "op_not_implemented"}

    if name in ("add_sets", "remove_sets"):
        sets = op.get("sets")
        if not isinstance(sets, int) or sets < 1 or sets > 3:
            return {"valid": False, "code": "sets_out_of_range"}
        day_index = op.get("session_day_index")
        if not isinstance(day_index, int) or day_index < 1:
            return {"valid": False, "code": "invalid_session_day_index"}
        return {"valid": True}

    if name == "swap_exercise":
        if not op.get("exercise_id") or not op.get("replacement_exercise_id"):
            return {"valid": False, "code": "invalid_swap"}
        day_index = op.get("session_day_index")
        if day_index is not None and (not isinstance(day_index, int) or day_index < 1):
            return {"valid": False, "code": "invalid_session_day_index"}
        return {"valid": True}

    if name == "deload_week":
        factor = op.get("volume_factor")
        rir_min = op.get("rir_min")
        if not isinstance(factor, (int, float)) or factor <= 0 or factor > 1:
            return {"valid": False, "code": "invalid_deload"}
        if not isinstance(rir_min, int) or rir_min < 0:
            return {"valid": False, "code": "invalid_deload"}
        return {"valid": True}

    if name == "move_session":
        weekday = op.get("target_weekday")
        if not isinstance(weekday, int) or weekday < 1 or weekday > 7:
            return {"valid": False, "code": "invalid_weekday"}
        if not weekday_allows_move_target(day_kinds, weekday):  # type: ignore[arg-type]
            return {"valid": False, "code": "move_target_rest"}
        return {"valid": True}

    if name == "change_days":
        return _validate_change_days(op)
    if name == "change_equipment":
        return _validate_change_equipment(op)
    if name == "new_mesocycle":
        return _validate_new_mesocycle(op)

    return {"valid": True}


def validate_diff_document(
    document: Any,
    *,
    day_kinds: dict[str, str] | None = None,
) -> ValidateResult:
    if not isinstance(document, dict):
        return {"valid": False, "code": "invalid_document"}

    if set(document.keys()) - {"schema_version", "ops"}:
        return {"valid": False, "code": "extra_top_level_key"}

    if document.get("schema_version") != "diff.schema.v1":
        return {"valid": False, "code": "invalid_schema_version"}

    ops = document.get("ops")
    if not isinstance(ops, list):
        return {"valid": False, "code": "invalid_ops"}

    for item in ops:
        if not isinstance(item, dict):
            return {"valid": False, "code": "invalid_op"}
        result = _validate_op(item, day_kinds=day_kinds)
        if not result["valid"]:
            return result

    return {"valid": True}