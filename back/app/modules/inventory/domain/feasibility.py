"""Twin of `front/src/inventory/feasibility.ts` (TRD §6.10.1, app-flow §6.0.1)."""

from __future__ import annotations

import json
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any, Literal, cast

TrainingPlace = Literal["gym", "home"]
InventoryDoc = dict[str, Any]

REPO_ROOT = Path(__file__).resolve().parents[5]
RULES_PATH = REPO_ROOT / "rulesets" / "plan" / "plan_templates.v2.json"


@dataclass(frozen=True, slots=True)
class FeasibilityResult:
    offered_days: list[int]
    low_stimulus: bool
    reason_keys: list[str]


@lru_cache(maxsize=1)
def _inventory_rules() -> dict[str, Any]:
    payload = cast(dict[str, Any], json.loads(RULES_PATH.read_text(encoding="utf-8")))
    return cast(dict[str, Any], payload["inventory_feasibility"])


def _band_levels(items: InventoryDoc) -> int:
    bands = items.get("bands") or []
    return len(bands)


def _dumbbell_weight_count(items: InventoryDoc) -> int:
    dumbbells = items.get("dumbbells")
    if not dumbbells:
        return 0
    return len(dumbbells.get("weights") or [])


def _kettlebell_count(items: InventoryDoc) -> int:
    kbs = items.get("kettlebells")
    if not kbs:
        return 0
    return len(kbs)


def _has_barbell_plates(items: InventoryDoc) -> bool:
    barbell = items.get("barbell")
    if not barbell:
        return False
    plates = barbell.get("plates") or []
    return len(plates) >= 1


def _has_pulling_tool(items: InventoryDoc, rules: dict[str, Any]) -> bool:
    for key in rules["pulling_tools_any_of"]:
        if items.get(key):
            return True
    return False


def _has_progressive_load(items: InventoryDoc, rules: dict[str, Any]) -> bool:
    prog = rules["three_day_requires"]["progressive_load_any_of"]
    if _band_levels(items) >= prog["band_levels_min"]:
        return True
    if _dumbbell_weight_count(items) >= prog["dumbbell_weights_min"]:
        return True
    if _kettlebell_count(items) >= prog["kettlebell_weights_min"]:
        return True
    if _has_barbell_plates(items):
        return True
    return False


def _max_strength_days(
    place: TrainingPlace,
    package: str | None,
    items: InventoryDoc,
    rules: dict[str, Any],
) -> tuple[int, list[str]]:
    reasons: list[str] = []
    if place == "gym" or package == "full_gym":
        return 4, [rules["reason_keys"]["full_gym"]]

    two = rules["two_day_requires"]
    if not items.get("bodyweight", True):
        return 0, [rules["reason_keys"]["no_pulling_tool"]]
    has_support = bool(items.get("chair_or_step")) or bool(items.get("bench"))
    if two["chair_or_step"] and not has_support:
        return 0, [rules["reason_keys"]["no_pulling_tool"]]
    if two["pulling_tool"] and not _has_pulling_tool(items, rules):
        return 0, [rules["reason_keys"]["no_pulling_tool"]]

    max_days = 2

    if _has_progressive_load(items, rules):
        max_days = 3
    else:
        reasons.append(rules["reason_keys"]["low_stimulus"])

    four = rules["four_day_requires"]
    load_ok = False
    load_rules = four["load_any_of"]
    if _dumbbell_weight_count(items) >= load_rules["dumbbell_weights_min"]:
        load_ok = True
    elif load_rules["barbell_with_plates"] and _has_barbell_plates(items):
        load_ok = True
    bench_or_chair = items.get("bench") or items.get("chair_or_step")
    vertical_pull = items.get("pull_up_bar")
    if load_ok and bench_or_chair and vertical_pull:
        max_days = 4
    elif max_days >= 3:
        reasons.append(rules["reason_keys"]["capped_days"])

    if max_days >= 3:
        reasons = [r for r in reasons if r != rules["reason_keys"]["low_stimulus"]]

    return max_days, reasons


def inventory_feasibility(
    *,
    place: TrainingPlace,
    package: str | None,
    items: InventoryDoc,
    days_asked: int | None = None,
) -> FeasibilityResult:
    rules = _inventory_rules()
    max_days, reasons = _max_strength_days(place, package, items, rules)
    offered = [d for d in rules["strength_days_offered"] if d <= max_days]
    if days_asked is not None and days_asked in offered:
        pass
    elif days_asked is not None and days_asked > max_days and offered:
        reasons.append(rules["reason_keys"]["capped_days"])

    low_rules = rules["low_stimulus_when"]
    low_stimulus = max_days <= low_rules["max_strength_days"] and (
        max_days < 3 or rules["reason_keys"]["low_stimulus"] in reasons
    )
    if max_days == 2 and place == "home":
        low_stimulus = True

    unique_reasons = list(dict.fromkeys(reasons))
    return FeasibilityResult(
        offered_days=offered,
        low_stimulus=low_stimulus,
        reason_keys=unique_reasons,
    )