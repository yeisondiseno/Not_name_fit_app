"""Twin of `front/src/plan/dayKinds.ts`."""

from __future__ import annotations

from typing import Literal, cast

DayKind = Literal["strength", "complementary", "walk", "rest"]
StrengthDays = Literal[2, 3, 4]

_SLOT_COUNTS: dict[StrengthDays, dict[str, int]] = {
    2: {"complementary": 2, "walk": 2, "rest": 1},
    3: {"complementary": 2, "walk": 1, "rest": 1},
    4: {"complementary": 1, "walk": 1, "rest": 1},
}


def _norm(day: int) -> int:
    return (day - 1 + 7) % 7 + 1


def _pick_rest_day(strength_days: list[int]) -> int:
    sorted_days = sorted(strength_days)
    for i in range(len(sorted_days) - 1):
        if sorted_days[i + 1] - sorted_days[i] == 1:
            return _norm(sorted_days[i + 1] + 1)
    if len(sorted_days) >= 2 and sorted_days[0] == 1 and sorted_days[-1] == 7:
        return _norm(sorted_days[-1] + 1)
    first = sorted_days[0] if sorted_days else 1
    return _norm(first - 1)


def _validate_strength_days(strength_weekdays: list[int], days_per_week: int) -> None:
    if len(strength_weekdays) != days_per_week:
        raise ValueError("strength_weekdays_mismatch")
    if len(set(strength_weekdays)) != len(strength_weekdays):
        raise ValueError("strength_weekdays_duplicate")
    for day in strength_weekdays:
        if day < 1 or day > 7:
            raise ValueError("strength_weekday_out_of_range")


def compute_day_kinds(
    strength_weekdays: list[int],
    strength_days_per_week: StrengthDays,
) -> dict[str, DayKind]:
    _validate_strength_days(strength_weekdays, strength_days_per_week)
    counts = _SLOT_COUNTS[strength_days_per_week]
    strength = set(strength_weekdays)
    rest_day = _pick_rest_day(strength_weekdays)
    result: dict[str, DayKind] = {}

    for w in range(1, 8):
        if w in strength:
            result[str(w)] = "strength"
    result[str(rest_day)] = "rest"

    open_days = [w for w in range(1, 8) if w not in strength and w != rest_day]
    complementary_left = counts["complementary"]
    walk_left = counts["walk"]
    assigned: dict[int, DayKind] = {}

    for day in open_days:
        if complementary_left > 0 and walk_left > 0:
            prev = assigned.get(_norm(day - 1))
            nxt = assigned.get(_norm(day + 1))
            if prev == "complementary" or nxt == "complementary":
                assigned[day] = "walk"
                walk_left -= 1
            else:
                assigned[day] = "complementary"
                complementary_left -= 1
        elif complementary_left > 0:
            assigned[day] = "complementary"
            complementary_left -= 1
        elif walk_left > 0:
            assigned[day] = "walk"
            walk_left -= 1

    for day, kind in assigned.items():
        result[str(day)] = kind

    return result


def summarize_day_kinds(day_kinds: dict[str, DayKind]) -> dict[DayKind, int]:
    tally: dict[DayKind, int] = {"strength": 0, "complementary": 0, "walk": 0, "rest": 0}
    for w in range(1, 8):
        kind = day_kinds.get(str(w))
        if kind:
            tally[kind] += 1
    return tally


_DAY_KIND_VALUES = frozenset({"strength", "complementary", "walk", "rest"})


def validate_day_kinds_shape(
    day_kinds: object,
    *,
    strength_days_per_week: int | None = None,
) -> None:
    """Raise ValueError when `day_kinds` is not a valid 7-day map (NULL allowed)."""
    if day_kinds is None:
        return
    if not isinstance(day_kinds, dict):
        raise ValueError("day_kinds_not_object")
    expected_keys = {str(i) for i in range(1, 8)}
    if set(day_kinds.keys()) != expected_keys:
        raise ValueError("day_kinds_incomplete_week")
    for value in day_kinds.values():
        if value not in _DAY_KIND_VALUES:
            raise ValueError("day_kinds_invalid_kind")
    summary = summarize_day_kinds(cast(dict[str, DayKind], day_kinds))
    if summary["rest"] != 1:
        raise ValueError("day_kinds_rest_count")
    if strength_days_per_week is not None and summary["strength"] != strength_days_per_week:
        raise ValueError("day_kinds_strength_count")


def weekday_allows_move_target(day_kinds: dict[str, DayKind] | None, target_weekday: int) -> bool:
    """`move_session` may target walk/complementary days only, never rest (TRD §13.5)."""
    if day_kinds is None:
        return True
    kind = day_kinds.get(str(target_weekday))
    return kind in ("walk", "complementary")