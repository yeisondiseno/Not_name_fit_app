"""Apply validated proposal diffs — twin of `front/src/plan/applyDiff.ts` (`applyDiff`)."""

from __future__ import annotations

import copy
import math
from typing import Any, Literal, TypedDict, cast

from app.modules.proposals.domain.validate import validate_diff_document


class ApplyOk(TypedDict):
    ok: Literal[True]
    plan: dict[str, Any]


class ApplyFail(TypedDict):
    ok: Literal[False]
    code: str


ApplyResult = ApplyOk | ApplyFail


def round_half_up(value: float) -> int:
    if value >= 0:
        return int(math.floor(value + 0.5))
    return int(math.ceil(value - 0.5))


def _find_session(plan: dict[str, Any], day_index: int) -> dict[str, Any] | None:
    for week in plan.get("weeks", []):
        for session in week.get("sessions", []):
            if session.get("day_index") == day_index:
                return cast(dict[str, Any], session)
    return None


def _find_exercise(session: dict[str, Any], exercise_id: str) -> dict[str, Any] | None:
    for item in session.get("exercises", []):
        if item.get("id") == exercise_id:
            return cast(dict[str, Any], item)
    return None


def _apply_op(plan: dict[str, Any], op: dict[str, Any]) -> ApplyResult:
    name = op["op"]

    if name in ("add_sets", "remove_sets", "swap_exercise"):
        session = _find_session(plan, int(op["session_day_index"]))
        if session is None:
            return {"ok": False, "code": "session_not_found"}
        exercise = _find_exercise(session, str(op["exercise_id"]))
        if exercise is None:
            return {"ok": False, "code": "exercise_not_found"}
        if name == "add_sets":
            exercise["sets"] = int(exercise.get("sets", 0)) + int(op["sets"])
            return {"ok": True, "plan": plan}
        if name == "remove_sets":
            exercise["sets"] = max(1, int(exercise.get("sets", 0)) - int(op["sets"]))
            return {"ok": True, "plan": plan}
        exercise["id"] = str(op["replacement_exercise_id"])
        return {"ok": True, "plan": plan}

    if name == "deload_week":
        factor = float(op["volume_factor"])
        rir_min = int(op["rir_min"])
        for week in plan.get("weeks", []):
            week["is_deload"] = True
            for session in week.get("sessions", []):
                if session.get("kind") != "strength":
                    continue
                for exercise in session.get("exercises", []):
                    exercise["sets"] = max(
                        1, round_half_up(float(exercise.get("sets", 1)) * factor)
                    )
                    exercise["rir_min"] = max(int(exercise.get("rir_min", 0)), rir_min)
                    exercise["rir_max"] = max(int(exercise.get("rir_max", 0)), rir_min)
        return {"ok": True, "plan": plan}

    session = _find_session(plan, int(op["session_day_index"]))
    if session is None:
        return {"ok": False, "code": "session_not_found"}
    session["weekday"] = int(op["target_weekday"])
    return {"ok": True, "plan": plan}


def apply_diff(plan: dict[str, Any], document: dict[str, Any]) -> ApplyResult:
    validation = validate_diff_document(document)
    if not validation["valid"]:
        return {"ok": False, "code": validation["code"]}

    next_plan = copy.deepcopy(plan)
    for op in document["ops"]:
        result = _apply_op(next_plan, op)
        if not result["ok"]:
            return result
        next_plan = result["plan"]
    return {"ok": True, "plan": next_plan}
