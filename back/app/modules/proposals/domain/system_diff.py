"""Build proposal diffs for system origins from a verified review decision."""

from __future__ import annotations

from typing import Any

from app.db.models import PlanSession, SessionKind, TrainingPlan


def _pick_progression_target(sessions: list[PlanSession]) -> tuple[int, str] | None:
    strength = [
        s
        for s in sessions
        if s.deleted_at is None and s.kind == SessionKind.strength and s.week_index == 1
    ]
    strength.sort(key=lambda item: item.day_index)
    for session in strength:
        exercises = session.exercises or []
        if not exercises:
            continue
        first = exercises[0]
        exercise_id = first.get("id") if isinstance(first, dict) else None
        if exercise_id:
            return session.day_index, str(exercise_id)
    return None


def _plan_snapshot(plan: TrainingPlan) -> dict[str, Any]:
    snapshot = plan.inputs_snapshot or {}
    meso = plan.mesocycle_index if plan.mesocycle_index is not None else snapshot.get("mesocycle_index", 1)
    return {
        "mesocycle_index": int(meso),
        "days_per_week": int(snapshot.get("days_per_week", 3)),
        "session_minutes": int(snapshot.get("session_minutes", 60)),
        "training_weekdays": list(snapshot.get("training_weekdays") or [1, 3, 5]),
        "place": snapshot.get("place", "gym"),
        "inventory_hash": snapshot.get("inventory_hash"),
    }


def build_diff_for_decision(
    decision_code: str,
    plan: TrainingPlan,
    sessions: list[PlanSession],
    params: dict[str, Any] | None = None,
) -> dict[str, Any]:
    params = params or {}
    meta = _plan_snapshot(plan)
    next_meso = meta["mesocycle_index"] + 1
    document: dict[str, Any] = {"schema_version": "diff.schema.v1", "ops": []}

    if decision_code == "keep_repeat_insufficient_data":
        document["ops"] = [
            {
                "op": "new_mesocycle",
                "mesocycle_index": next_meso,
                "adjustments": ["repeat_insufficient_data"],
            }
        ]
        return document

    if decision_code == "keep_progress":
        adjustments = params.get("adjustments")
        if not isinstance(adjustments, list):
            adjustments = ["progression_light"]
        document["ops"] = [
            {"op": "new_mesocycle", "mesocycle_index": next_meso, "adjustments": adjustments[:8]}
        ]
        return document

    if decision_code == "add_sets_stalled":
        target = _pick_progression_target(sessions)
        if target is None:
            document["ops"] = [
                {"op": "new_mesocycle", "mesocycle_index": next_meso, "adjustments": ["stall_no_target"]}
            ]
            return document
        day_index, exercise_id = target
        sets = int(params.get("sets", 1))
        document["ops"] = [
            {
                "op": "add_sets",
                "session_day_index": day_index,
                "exercise_id": exercise_id,
                "sets": sets,
            },
            {"op": "new_mesocycle", "mesocycle_index": next_meso, "adjustments": []},
        ]
        return document

    if decision_code in ("reactive_deload", "cut_volume_or_deload"):
        factor = float(params.get("volume_factor", params.get("volume_cut_factor", 0.6)))
        if factor > 1:
            factor = 0.6
        document["ops"] = [
            {"op": "deload_week", "volume_factor": factor, "rir_min": 3},
            {"op": "new_mesocycle", "mesocycle_index": next_meso, "adjustments": []},
        ]
        return document

    if decision_code == "reduce_days_or_minutes":
        days = max(2, meta["days_per_week"] - 1)
        weekdays = meta["training_weekdays"][:days]
        op: dict[str, Any] = {
            "op": "change_days",
            "days_per_week": days,
            "weekdays": weekdays,
        }
        if "session_minutes" in params:
            op["session_minutes"] = int(params["session_minutes"])
        document["ops"] = [op, {"op": "new_mesocycle", "mesocycle_index": next_meso, "adjustments": []}]
        return document

    if decision_code == "add_day":
        days = min(4, meta["days_per_week"] + 1)
        weekdays = list(meta["training_weekdays"])
        while len(weekdays) < days:
            for candidate in range(1, 8):
                if candidate not in weekdays:
                    weekdays.append(candidate)
                    break
        document["ops"] = [
            {
                "op": "change_days",
                "days_per_week": days,
                "weekdays": weekdays[:days],
            },
            {"op": "new_mesocycle", "mesocycle_index": next_meso, "adjustments": []},
        ]
        return document

    if decision_code in ("swap_for_pain", "replace_exercise"):
        swap_exercise_id = params.get("exercise_id")
        swap_replacement = params.get("replacement_exercise_id")
        if swap_exercise_id and swap_replacement:
            day_index = int(params.get("session_day_index", 1))
            document["ops"] = [
                {
                    "op": "swap_exercise",
                    "session_day_index": day_index,
                    "exercise_id": str(swap_exercise_id),
                    "replacement_exercise_id": str(swap_replacement),
                }
            ]
        return document

    if decision_code == "raise_load_or_effort":
        document["ops"] = [
            {
                "op": "new_mesocycle",
                "mesocycle_index": next_meso,
                "adjustments": ["raise_load_or_effort"],
            }
        ]
        return document

    if decision_code == "change_equipment":
        document["ops"] = [
            {
                "op": "change_equipment",
                "place": params.get("place", meta["place"]),
                "inventory_hash": params.get("inventory_hash", meta.get("inventory_hash") or ""),
            }
        ]
        return document

    document["ops"] = [
        {"op": "new_mesocycle", "mesocycle_index": next_meso, "adjustments": [decision_code]}
    ]
    return document