"""Post-apply proposal safety checks (TRD §13.4, app-flow §12.4)."""

from __future__ import annotations

from collections import defaultdict
from collections.abc import Mapping, Sequence
from typing import Any, Literal, TypedDict


class SafetyOk(TypedDict):
    valid: Literal[True]


class SafetyFail(TypedDict):
    valid: Literal[False]
    code: str


SafetyResult = SafetyOk | SafetyFail


def _validation_rules(templates: Mapping[str, Any]) -> Mapping[str, Any]:
    rules = templates.get("proposal_validation")
    if not isinstance(rules, dict):
        raise ValueError("plan_templates missing proposal_validation")
    return rules


def _catalog_by_id(templates: Mapping[str, Any]) -> dict[str, Mapping[str, Any]]:
    return {str(item["id"]): item for item in templates["exercise_catalog"]}


def weekly_muscle_fractional_sets(
    plan: Mapping[str, Any],
    *,
    week_index: int,
    secondary_fraction: float,
) -> dict[str, float]:
    totals: dict[str, float] = defaultdict(float)
    for week in plan.get("weeks") or []:
        if int(week.get("week_index", 0)) != week_index:
            continue
        for session in week.get("sessions") or []:
            kind = session.get("kind")
            if kind not in ("strength", "deload", "recovery"):
                continue
            for exercise in session.get("exercises") or []:
                sets = int(exercise.get("sets") or 0)
                for muscle in exercise.get("muscles_primary") or []:
                    totals[str(muscle)] += float(sets)
                for muscle in exercise.get("muscles_secondary") or []:
                    totals[str(muscle)] += float(sets) * secondary_fraction
        break
    return dict(totals)


def validate_applied_plan(
    baseline_plan: Mapping[str, Any],
    modified_plan: Mapping[str, Any],
    *,
    equipment: str,
    session_minutes: int,
    pain_areas: Sequence[str],
    templates: Mapping[str, Any],
) -> SafetyResult:
    """Validate a plan after applying a proposal diff."""
    rules = _validation_rules(templates)
    secondary_fraction = float(rules["secondary_muscle_fraction"])
    max_sets_per_exercise = int(rules["max_sets_per_exercise"])
    max_muscle_increase = float(rules["max_fractional_sets_increase_per_muscle_per_week"])
    status = str(modified_plan.get("training_status") or baseline_plan.get("training_status") or "novice")
    muscle_caps = rules["max_fractional_sets_per_muscle_per_week"]
    if not isinstance(muscle_caps, dict):
        return {"valid": False, "code": "invalid_templates"}
    cap_raw = muscle_caps.get(status, muscle_caps.get("novice", 20))
    absolute_cap = float(cap_raw if cap_raw is not None else 20)

    catalog = _catalog_by_id(templates)
    pain = {str(item) for item in pain_areas}

    week_indices = {
        int(week.get("week_index", 0))
        for week in modified_plan.get("weeks") or []
        if isinstance(week, dict)
    }

    for week_index in sorted(week_indices):
        before = weekly_muscle_fractional_sets(
            baseline_plan,
            week_index=week_index,
            secondary_fraction=secondary_fraction,
        )
        after = weekly_muscle_fractional_sets(
            modified_plan,
            week_index=week_index,
            secondary_fraction=secondary_fraction,
        )
        muscles = set(before) | set(after)
        for muscle in muscles:
            after_val = after.get(muscle, 0.0)
            before_val = before.get(muscle, 0.0)
            if after_val > absolute_cap + 1e-6:
                return {"valid": False, "code": "muscle_volume_exceeds_max"}
            if after_val > before_val + max_muscle_increase + 1e-6:
                return {"valid": False, "code": "muscle_volume_exceeds_progression"}

    for week in modified_plan.get("weeks") or []:
        for session in week.get("sessions") or []:
            planned = int(session.get("planned_minutes") or 0)
            if planned > session_minutes:
                return {"valid": False, "code": "session_minutes_exceeded"}
            for exercise in session.get("exercises") or []:
                sets = int(exercise.get("sets") or 0)
                if sets < 1 or sets > max_sets_per_exercise:
                    return {"valid": False, "code": "sets_out_of_range"}
                rir_min = int(exercise.get("rir_min") or 0)
                rir_max = int(exercise.get("rir_max") or rir_min)
                if rir_min < 0 or rir_max < rir_min:
                    return {"valid": False, "code": "invalid_rir"}
                exercise_id = str(exercise.get("id") or "")
                item = catalog.get(exercise_id)
                if item is None:
                    return {"valid": False, "code": "exercise_not_in_catalog"}
                allowed_equipment = item.get("equipment") or []
                if equipment not in allowed_equipment:
                    return {"valid": False, "code": "equipment_not_allowed"}
                loads = {str(area) for area in item.get("loads_area") or []}
                if pain and loads.intersection(pain):
                    return {"valid": False, "code": "pain_area_conflict"}

    return {"valid": True}
