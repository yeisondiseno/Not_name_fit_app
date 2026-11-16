"""Validate and canonicalize equipment inventory documents (TRD §6.10.1, §7.16)."""

from __future__ import annotations

from copy import deepcopy
from typing import Any

from app.shared.errors import UnprocessableError

SCHEMA_VERSION = "equipment_inventory.v1"
ALLOWED_BANDS = frozenset({"light", "medium", "heavy"})
ALLOWED_UNITS = frozenset({"kg", "lb"})
REQUIRED_KEYS = frozenset(
    {
        "schema",
        "bodyweight",
        "bands",
        "dumbbells",
        "kettlebells",
        "barbell",
        "bench",
        "pull_up_bar",
        "chair_or_step",
        "sturdy_table",
    }
)


def _weight_pair(value: dict[str, Any], field: str) -> tuple[float, str]:
    if not isinstance(value, dict):
        raise UnprocessableError("Invalid inventory", fields=[field])
    v = value.get("v")
    u = value.get("u")
    if not isinstance(v, (int, float)) or not isinstance(u, str) or u not in ALLOWED_UNITS:
        raise UnprocessableError("Invalid inventory", fields=[field])
    if v < 0.5 or v > 500:
        raise UnprocessableError("Invalid inventory", fields=[field])
    return round(float(v), 2), u


def _sort_weights(weights: list[dict[str, Any]]) -> list[dict[str, Any]]:
    normalized = [_weight_pair(item, "weights") for item in weights]
    deduped = sorted(set(normalized), key=lambda item: (item[1], item[0]))
    return [{"v": v, "u": u} for v, u in deduped]


def validate_inventory_document(raw: dict[str, Any]) -> dict[str, Any]:
    if raw.get("schema") != SCHEMA_VERSION:
        raise UnprocessableError("Invalid inventory", fields=["schema"])
    extra = set(raw) - REQUIRED_KEYS
    if extra:
        raise UnprocessableError("Invalid inventory", fields=sorted(extra))

    doc = deepcopy(raw)
    if not isinstance(doc.get("bodyweight"), bool):
        raise UnprocessableError("Invalid inventory", fields=["bodyweight"])

    bands = doc.get("bands")
    if not isinstance(bands, list) or len(bands) > 3 or set(bands) - ALLOWED_BANDS:
        raise UnprocessableError("Invalid inventory", fields=["bands"])

    dumbbells = doc.get("dumbbells")
    if dumbbells is not None:
        if not isinstance(dumbbells, dict) or "weights" not in dumbbells or "pairs" not in dumbbells:
            raise UnprocessableError("Invalid inventory", fields=["dumbbells"])
        weights = dumbbells.get("weights")
        if not isinstance(weights, list) or len(weights) > 20:
            raise UnprocessableError("Invalid inventory", fields=["dumbbells"])
        dumbbells["weights"] = _sort_weights(weights)
        if not isinstance(dumbbells["pairs"], bool):
            raise UnprocessableError("Invalid inventory", fields=["dumbbells"])

    kettlebells = doc.get("kettlebells")
    if kettlebells is not None:
        if not isinstance(kettlebells, list) or len(kettlebells) > 10:
            raise UnprocessableError("Invalid inventory", fields=["kettlebells"])
        doc["kettlebells"] = [{"v": v, "u": u} for v, u in _sort_weights(kettlebells)]

    barbell = doc.get("barbell")
    if barbell is not None:
        if not isinstance(barbell, dict):
            raise UnprocessableError("Invalid inventory", fields=["barbell"])
        bar = _weight_pair(barbell.get("bar", {}), "barbell")
        plates = barbell.get("plates")
        if not isinstance(plates, list) or len(plates) > 10:
            raise UnprocessableError("Invalid inventory", fields=["barbell"])
        barbell["bar"] = {"v": bar[0], "u": bar[1]}
        barbell["plates"] = [{"v": v, "u": u} for v, u in _sort_weights(plates)]

    for flag in ("bench", "pull_up_bar", "chair_or_step", "sturdy_table"):
        if not isinstance(doc.get(flag), bool):
            raise UnprocessableError("Invalid inventory", fields=[flag])

    return doc


def empty_home_items() -> dict[str, Any]:
    return {
        "schema": SCHEMA_VERSION,
        "bodyweight": True,
        "bands": [],
        "dumbbells": None,
        "kettlebells": None,
        "barbell": None,
        "bench": False,
        "pull_up_bar": False,
        "chair_or_step": False,
        "sturdy_table": False,
    }