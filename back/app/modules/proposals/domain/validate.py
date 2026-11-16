"""Proposal diff document validation — twin of `front/src/plan/applyDiff.ts` (`validateDiffDocument`)."""

from __future__ import annotations

from typing import Any, Literal, TypedDict

from app.modules.plan.domain.day_kinds import weekday_allows_move_target


class ValidateOk(TypedDict):
    valid: Literal[True]


class ValidateFail(TypedDict):
    valid: Literal[False]
    code: str


ValidateResult = ValidateOk | ValidateFail

ALLOWED_OPS = frozenset({"add_sets", "remove_sets", "swap_exercise", "deload_week", "move_session"})


def _validate_op(op: dict[str, Any], *, day_kinds: dict[str, str] | None = None) -> ValidateResult:
    name = op.get("op")
    if name not in ALLOWED_OPS:
        return {"valid": False, "code": "unknown_op"}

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
