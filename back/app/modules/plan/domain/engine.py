"""Deterministic plan generator and band adjuster (TRD §13.1, PO training_plan.v0).

Must stay in lockstep with `front/src/plan/`. Rounding: half-up at every integer
boundary. Output keys are exactly the PO contract — do not add extras.
"""

from __future__ import annotations

import copy
import math
from collections.abc import Mapping, Sequence
from typing import Any, NotRequired, TypedDict, cast

PLAN_SCHEMA = "training_plan.v0"


class Exercise(TypedDict):
    id: str
    name_key: str
    movement: str
    muscles_primary: list[str]
    muscles_secondary: list[str]
    sets: int
    rep_min: int
    rep_max: int
    rir_min: int
    rir_max: int
    optional: bool


class Session(TypedDict):
    day_index: int
    weekday: int
    kind: str
    name_key: str
    planned_minutes: int
    recurring_activity_kind: str | None
    exercises: list[Exercise]


class Week(TypedDict):
    week_index: int
    is_deload: bool
    sessions: list[Session]


class Screening(TypedDict):
    status: str


class Plan(TypedDict):
    schema: str
    template_version: str
    generator_version: str
    plan_name_key: str
    why_key: str
    phase_key: str
    goal: str
    training_status: str
    days_per_week: int
    session_minutes: int
    equipment: str
    mesocycle_weeks: int
    screening: Screening
    weeks: list[Week]
    walk_level: NotRequired[int]
    day_kinds: NotRequired[dict[str, Any]]


class Prescription(TypedDict):
    session: Session
    adjustment_key: str
    adjustment_params: dict[str, Any]


def round_half_up(value: float) -> int:
    if value >= 0:
        return int(math.floor(value + 0.5))
    return int(math.ceil(value - 0.5))


def _catalog_by_id(templates: Mapping[str, Any]) -> dict[str, Mapping[str, Any]]:
    return {str(item["id"]): item for item in templates["exercise_catalog"]}


def _slot_budget(session_minutes: int, minutes_budget: Mapping[str, Any]) -> int:
    keys = sorted(int(key) for key in minutes_budget)
    eligible = [key for key in keys if key <= session_minutes]
    chosen = max(eligible) if eligible else min(keys)
    return int(minutes_budget[str(chosen)])


def _volume_sets(
    movement: str,
    status: str,
    has_recurring: bool,
    templates: Mapping[str, Any],
) -> int:
    rules = templates["generator_rules"]
    kind = "compound" if movement in rules["compound_movements"] else "isolation"
    block = templates["volume_by_status"][status][kind]
    key = "sets_with_recurring" if has_recurring else "sets"
    return int(block[key])


def _volume_rir(
    movement: str,
    status: str,
    goal: str,
    templates: Mapping[str, Any],
) -> tuple[int, int]:
    rules = templates["generator_rules"]
    kind = "compound" if movement in rules["compound_movements"] else "isolation"
    low, high = (int(v) for v in templates["volume_by_status"][status][kind]["rir"])
    rir_add = int(templates["rep_zones_by_goal"][goal].get("rir_add", 0))
    return low + rir_add, high + rir_add


def _rep_zone(
    movement: str,
    goal: str,
    templates: Mapping[str, Any],
) -> tuple[int, int]:
    rules = templates["generator_rules"]
    kind = "compound" if movement in rules["compound_movements"] else "isolation"
    zone = templates["rep_zones_by_goal"][goal][kind]
    return int(zone[0]), int(zone[1])


def _drop_optional_from_end(slots: list[Mapping[str, Any]], budget: int) -> list[Mapping[str, Any]]:
    kept = list(slots)
    while len(kept) > budget:
        idx = next((i for i in range(len(kept) - 1, -1, -1) if kept[i].get("optional")), None)
        if idx is None:
            break
        kept.pop(idx)
    return kept


def _pick_catalog(
    catalog: Sequence[Mapping[str, Any]],
    *,
    movement: str,
    equipment: str,
    used_ids: set[str],
    prefer_muscles: Sequence[str] | None,
    optional: bool,
) -> Mapping[str, Any] | None:
    matching = [
        item
        for item in catalog
        if item["movement"] == movement and equipment in item["equipment"]
    ]
    if prefer_muscles:
        prefer_set = set(prefer_muscles)
        preferred = [
            item for item in matching if prefer_set.intersection(item["muscles_primary"])
        ]
        rest = [item for item in matching if item not in preferred]
        ordered = preferred + rest
    else:
        ordered = matching
    unused = [item for item in ordered if item["id"] not in used_ids]
    if unused:
        return unused[0]
    if optional:
        return None
    return ordered[0] if ordered else None


def _to_exercise(
    item: Mapping[str, Any],
    *,
    sets: int,
    rep_min: int,
    rep_max: int,
    rir_min: int,
    rir_max: int,
    optional: bool,
) -> Exercise:
    return {
        "id": str(item["id"]),
        "name_key": str(item["name_key"]),
        "movement": str(item["movement"]),
        "muscles_primary": list(item["muscles_primary"]),
        "muscles_secondary": list(item["muscles_secondary"]),
        "sets": sets,
        "rep_min": rep_min,
        "rep_max": rep_max,
        "rir_min": rir_min,
        "rir_max": rir_max,
        "optional": optional,
    }


def _apply_strength_slot(exercises: list[Exercise], goal: str, templates: Mapping[str, Any]) -> None:
    slot = templates["rep_zones_by_goal"][goal].get("strength_slot")
    if not slot:
        return
    movements = list(slot["apply_to_first_matching_movement"])
    lo, hi = int(slot["reps"][0]), int(slot["reps"][1])
    for exercise in exercises:
        if exercise["movement"] in movements:
            exercise["rep_min"] = lo
            exercise["rep_max"] = hi
            return


def _apply_deload(exercises: list[Exercise], templates: Mapping[str, Any]) -> None:
    rir_floor = int(templates["deload"]["rir_min"])
    for exercise in exercises:
        # 40% reduction → keep 60%, round half-up, min 1.
        exercise["sets"] = max(1, round_half_up(exercise["sets"] * 0.60))
        exercise["rir_min"] = max(exercise["rir_min"], rir_floor)
        exercise["rir_max"] = max(exercise["rir_max"], rir_floor)


def _previous_weekday(weekday: int) -> int:
    return 7 if weekday == 1 else weekday - 1


def _hard_activity_weekdays(activities: Sequence[Mapping[str, Any]], hard_effort: str) -> set[int]:
    days: set[int] = set()
    for activity in activities:
        if activity.get("effort") != hard_effort:
            continue
        days.update(int(day) for day in activity.get("weekdays") or [])
    return days


def _fill_slots(
    name_key: str,
    *,
    templates: Mapping[str, Any],
    equipment: str,
    status: str,
    goal: str,
    session_minutes: int,
    has_recurring: bool,
    drop_hard_lower: bool,
    used_ids: set[str],
    is_deload: bool,
) -> list[Exercise]:
    blueprints: Mapping[str, Any] = templates["session_blueprints"]
    blueprint = blueprints.get(name_key)
    if blueprint is None:
        return []
    slots: list[Mapping[str, Any]] = list(blueprint["slots"])
    hard_lower = set(templates["recurring_rules"]["hard_lower_movements"])
    if drop_hard_lower:
        slots = [slot for slot in slots if slot["movement"] not in hard_lower]
    slots = _drop_optional_from_end(slots, _slot_budget(session_minutes, templates["minutes_budget"]))

    catalog: list[Mapping[str, Any]] = list(templates["exercise_catalog"])
    exercises: list[Exercise] = []
    for slot in slots:
        optional = bool(slot.get("optional"))
        picked = _pick_catalog(
            catalog,
            movement=str(slot["movement"]),
            equipment=equipment,
            used_ids=used_ids,
            prefer_muscles=slot.get("prefer_muscles"),
            optional=optional,
        )
        if picked is None:
            continue
        used_ids.add(str(picked["id"]))
        movement = str(picked["movement"])
        rir_min, rir_max = _volume_rir(movement, status, goal, templates)
        rep_min, rep_max = _rep_zone(movement, goal, templates)
        exercises.append(
            _to_exercise(
                picked,
                sets=_volume_sets(movement, status, has_recurring, templates),
                rep_min=rep_min,
                rep_max=rep_max,
                rir_min=rir_min,
                rir_max=rir_max,
                optional=optional,
            )
        )
    _apply_strength_slot(exercises, goal, templates)
    if is_deload:
        _apply_deload(exercises, templates)
    return exercises


def _light_activity_plan(inputs: Mapping[str, Any], templates: Mapping[str, Any]) -> Plan:
    light = templates["light_activity"]
    status = str(inputs["training_status"])
    weekday = int((inputs.get("training_weekdays") or [1])[0])
    session: Session = {
        "day_index": 1,
        "weekday": weekday,
        "kind": "recovery",
        "name_key": str(light["session_name_key"]),
        "planned_minutes": int(light["minutes"]),
        "recurring_activity_kind": None,
        "exercises": [],
    }
    return {
        "schema": PLAN_SCHEMA,
        "template_version": str(templates["version"]),
        "generator_version": str(templates["generator_version"]),
        "plan_name_key": str(light["plan_name_key"]),
        "why_key": str(light["why_key"]),
        "phase_key": str(templates["phase_by_goal"][inputs["goal"]]),
        "goal": str(inputs["goal"]),
        "training_status": status,
        "days_per_week": int(inputs["days_per_week"]),
        "session_minutes": int(inputs["session_minutes"]),
        "equipment": str(inputs["equipment"]),
        "mesocycle_weeks": int(templates["mesocycle_weeks_by_status"][status]),
        "screening": {"status": str(inputs["effective_screening_status"])},
        "weeks": [{"week_index": 1, "is_deload": False, "sessions": [session]}],
    }


def generate_plan(inputs: Mapping[str, Any], templates: Mapping[str, Any]) -> Plan:
    """Build a `training_plan.v0` object. No ids or dates (those are persist-time)."""
    from app.modules.plan.domain.day_kinds import compute_day_kinds

    if str(inputs["effective_screening_status"]) != "cleared":
        return _light_activity_plan(inputs, templates)

    days = int(inputs["days_per_week"])
    split = templates["split_by_days"][str(days)]
    split_keys = [str(item["session_name_key"]) for item in split["sessions"]]
    status = str(inputs["training_status"])
    mesocycle_weeks = int(templates["mesocycle_weeks_by_status"][status])
    weekdays = [int(day) for day in inputs["training_weekdays"]]
    activities: list[Mapping[str, Any]] = list(inputs.get("recurring_activities") or [])
    has_recurring = bool(activities)
    equipment = str(inputs["equipment"])
    goal = str(inputs["goal"])
    session_minutes = int(inputs["session_minutes"])
    rules = templates["recurring_rules"]
    hard_days = _hard_activity_weekdays(activities, str(rules["hard_effort"]))
    constrained = {_previous_weekday(day) for day in hard_days}
    named_lower = set(rules["hard_lower_session_name_keys"])
    swap_to = str(rules["swap_to_session_name_key"])

    weeks: list[Week] = []
    for week_index in range(1, mesocycle_weeks + 1):
        is_deload = week_index == mesocycle_weeks
        used_ids: set[str] = set()
        built: list[Session] = []

        for offset, weekday in enumerate(weekdays):
            name_key = split_keys[offset % len(split_keys)]
            drop_hard_lower = False
            if weekday in constrained:
                if name_key in named_lower:
                    name_key = swap_to
                else:
                    drop_hard_lower = True
            blueprint_key = name_key
            kind = "deload" if is_deload else "strength"
            output_name = str(templates["deload"]["session_name_key"]) if is_deload else name_key
            exercises = _fill_slots(
                blueprint_key,
                templates=templates,
                equipment=equipment,
                status=status,
                goal=goal,
                session_minutes=session_minutes,
                has_recurring=has_recurring,
                drop_hard_lower=drop_hard_lower,
                used_ids=used_ids,
                is_deload=is_deload,
            )
            built.append(
                {
                    "day_index": 0,
                    "weekday": weekday,
                    "kind": kind,
                    "name_key": output_name,
                    "planned_minutes": session_minutes,
                    "recurring_activity_kind": None,
                    "exercises": exercises,
                }
            )

        for activity in activities:
            for weekday in (int(day) for day in activity["weekdays"]):
                built.append(
                    {
                        "day_index": 0,
                        "weekday": weekday,
                        "kind": "recurring_block",
                        "name_key": "plan.session.recurring_block",
                        "planned_minutes": int(activity["minutes"]),
                        "recurring_activity_kind": str(activity["kind"]),
                        "exercises": [],
                    }
                )

        built.sort(key=lambda item: (item["weekday"], 1 if item["kind"] == "recurring_block" else 0))
        for index, session in enumerate(built, start=1):
            session["day_index"] = index
        weeks.append({"week_index": week_index, "is_deload": is_deload, "sessions": built})

    template_version = str(templates["version"])
    day_kinds = None
    walk_level = None
    if template_version == "plan_templates.v2" and days in (2, 3, 4):
        day_kinds = compute_day_kinds(weekdays, days)  # type: ignore[arg-type]
        walk_level = 2

    payload: Plan = {
        "schema": PLAN_SCHEMA,
        "template_version": template_version,
        "generator_version": str(templates["generator_version"]),
        "plan_name_key": str(split["plan_name_key"]),
        "why_key": str(split["why_key"]),
        "phase_key": str(templates["phase_by_goal"][goal]),
        "goal": goal,
        "training_status": status,
        "days_per_week": days,
        "session_minutes": session_minutes,
        "equipment": equipment,
        "mesocycle_weeks": mesocycle_weeks,
        "screening": {"status": str(inputs["effective_screening_status"])},
        "weeks": weeks,
    }
    if walk_level is not None:
        payload["walk_level"] = walk_level
    if day_kinds is not None:
        payload["day_kinds"] = day_kinds
    return payload


def _swap_pain(
    session: Session,
    pain_areas: Sequence[str],
    templates: Mapping[str, Any],
) -> Session:
    if not pain_areas:
        return session
    pain = set(pain_areas)
    by_id = _catalog_by_id(templates)
    swapped: list[Exercise] = []
    for exercise in session["exercises"]:
        catalog_item = by_id.get(exercise["id"])
        if catalog_item is None:
            swapped.append(exercise)
            continue
        loads = set(catalog_item.get("loads_area") or [])
        if not loads.intersection(pain):
            swapped.append(exercise)
            continue
        replacement: Mapping[str, Any] | None = None
        original_equipment = set(catalog_item.get("equipment") or [])
        for sub_id in catalog_item.get("substitutions") or []:
            candidate = by_id.get(str(sub_id))
            if candidate is None:
                continue
            cand_loads = set(candidate.get("loads_area") or [])
            if cand_loads.intersection(pain):
                continue
            cand_equipment = set(candidate.get("equipment") or [])
            if not cand_equipment.intersection(original_equipment):
                continue
            replacement = candidate
            break
        if replacement is None:
            continue
        swapped.append(
            {
                **exercise,
                "id": str(replacement["id"]),
                "name_key": str(replacement["name_key"]),
                "movement": str(replacement["movement"]),
                "muscles_primary": list(replacement["muscles_primary"]),
                "muscles_secondary": list(replacement["muscles_secondary"]),
            }
        )
    session["exercises"] = swapped
    return session


def _looks_like_cardio(session: Session) -> bool:
    return session["kind"] == "cardio"


def _apply_trim(session: Session, rule: Mapping[str, Any], templates: Mapping[str, Any]) -> dict[str, Any]:
    pct = float(rule["set_reduction_pct"])
    rir_add = int(rule.get("rir_add", 0))
    rir_floor = int(rule.get("rir_floor", 0))
    sets_removed = 0
    rir_min = 0
    rir_max = 0
    for exercise in session["exercises"]:
        before = exercise["sets"]
        removed = round_half_up(before * pct / 100.0)
        exercise["sets"] = max(1, before - removed)
        sets_removed += before - exercise["sets"]
        exercise["rir_min"] = max(exercise["rir_min"] + rir_add, rir_floor)
        exercise["rir_max"] = max(exercise["rir_max"] + rir_add, rir_floor)
        rir_min = exercise["rir_min"]
        rir_max = exercise["rir_max"]
    if rule.get("intervals_to_easy_cardio") and _looks_like_cardio(session):
        light = templates["light_activity"]
        session["kind"] = "cardio"
        session["name_key"] = str(light["session_name_key"])
        session["exercises"] = []
    return {
        "sets_removed": sets_removed,
        "rir_min": rir_min,
        "rir_max": rir_max,
        "allow_failure": False,
    }


def _apply_recovery(session: Session, rule: Mapping[str, Any]) -> dict[str, Any]:
    minutes_min = int(rule["minutes_min"])
    minutes_max = int(rule["minutes_max"])
    session["planned_minutes"] = max(minutes_min, min(minutes_max, session["planned_minutes"]))
    volume_pct = float(rule["volume_pct_max"])
    rir_floor = int(rule["rir_min"])
    session["kind"] = "recovery"
    session["name_key"] = str(rule["session_name_key"])
    for exercise in session["exercises"]:
        exercise["sets"] = max(1, round_half_up(exercise["sets"] * volume_pct / 100.0))
        exercise["rir_min"] = max(exercise["rir_min"], rir_floor)
        exercise["rir_max"] = max(exercise["rir_max"], rir_floor)
    return {
        "volume_pct_max": int(volume_pct),
        "rir_min": rir_floor,
        "minutes_min": minutes_min,
        "minutes_max": minutes_max,
    }


def _apply_light_or_rest(session: Session, rule: Mapping[str, Any], templates: Mapping[str, Any]) -> dict[str, Any]:
    light = templates["light_activity"]
    session["kind"] = "recovery"
    session["name_key"] = str(rule.get("session_name_key") or light["session_name_key"])
    session["planned_minutes"] = int(light["minutes"])
    session["exercises"] = []
    return {"gather_information": True}


def adjust_session(
    session: Mapping[str, Any],
    band: str,
    confidence: str,
    pain_areas: Sequence[str],
    templates: Mapping[str, Any],
) -> Prescription:
    """Apply pain swaps first, then the band × confidence rule."""
    working = cast(Session, copy.deepcopy(dict(session)))
    working = _swap_pain(working, list(pain_areas), templates)
    rule = templates["band_adjustments"][band][confidence]
    mode = str(rule["mode"])
    params: dict[str, Any] = {"band": band, "confidence": confidence}
    if mode == "as_planned":
        params["progression_allowed"] = bool(rule.get("progression_allowed", False))
        if rule.get("no_top_sets"):
            params["no_top_sets"] = True
    elif mode == "trim":
        params.update(_apply_trim(working, rule, templates))
    elif mode == "recovery":
        params.update(_apply_recovery(working, rule))
    elif mode == "light_or_rest":
        params.update(_apply_light_or_rest(working, rule, templates))
    return {"session": working, "adjustment_key": mode, "adjustment_params": params}
