"""Quantity conversion and range checks from `rulesets/units/units.v1.json` (TRD §5.1).

Twin of `front/src/units/convert.ts`; parity via `rulesets/units/fixtures/`.
"""

from __future__ import annotations

import json
from dataclasses import dataclass
from decimal import ROUND_HALF_UP, Decimal
from functools import lru_cache
from pathlib import Path
from typing import Any, Literal, cast

UNIT_RULESET_VERSION = "units.v1"
RULESET_PATH = Path(__file__).resolve().parents[5] / "rulesets" / "units" / "units.v1.json"

WeightUnit = Literal["kg", "lb"]
HeightUnit = Literal["cm", "in"]
RangeCategory = Literal["body_weight", "body_height", "inventory_weight", "set_load"]


@dataclass(frozen=True, slots=True)
class Quantity:
    value: float
    unit: str


@dataclass(frozen=True, slots=True)
class Ruleset:
    version: str
    factors: dict[str, float]
    accepted_ranges: dict[str, Any]
    max_decimals_by_unit: dict[str, dict[str, int]]


def _load_raw() -> dict[str, Any]:
    return cast(dict[str, Any], json.loads(RULESET_PATH.read_text(encoding="utf-8")))


@lru_cache
def load_ruleset() -> Ruleset:
    raw = _load_raw()
    if raw["version"] != UNIT_RULESET_VERSION:
        raise ValueError(f"Unsupported units ruleset {raw['version']}")
    md: dict[str, dict[str, int]] = {}
    for category, by_unit in raw["accepted_ranges"].items():
        md[category] = {
            unit: int(spec["max_decimals"]) for unit, spec in by_unit.items()
        }
    return Ruleset(
        version=raw["version"],
        factors={k: float(v) for k, v in raw["factors"].items()},
        accepted_ranges=raw["accepted_ranges"],
        max_decimals_by_unit=md,
    )


def _round_half_up(value: Decimal, max_decimals: int) -> float:
    quant = Decimal(10) ** -max_decimals
    return float(value.quantize(quant, rounding=ROUND_HALF_UP))


def _factor_key(from_unit: str, to_unit: str) -> str | None:
    direct = f"{from_unit}_to_{to_unit}"
    if direct in load_ruleset().factors:
        return direct
    return None


def convert_quantity(
    quantity: Quantity,
    to_unit: str,
    *,
    category: RangeCategory = "body_weight",
) -> Quantity:
    """Convert `quantity` to `to_unit`, rounding half-up at output only."""
    if quantity.unit == to_unit:
        return quantity
    rs = load_ruleset()
    key = _factor_key(quantity.unit, to_unit)
    if key is None:
        inverse = _factor_key(to_unit, quantity.unit)
        if inverse is None:
            raise ValueError(f"Cannot convert {quantity.unit} → {to_unit}")
        factor = Decimal(1) / Decimal(str(rs.factors[inverse]))
    else:
        factor = Decimal(str(rs.factors[key]))
    raw = Decimal(str(quantity.value)) * factor
    max_dec = rs.max_decimals_by_unit.get(category, {}).get(to_unit, 1)
    return Quantity(value=_round_half_up(raw, max_dec), unit=to_unit)


def quantity_in_range(quantity: Quantity, category: RangeCategory) -> bool:
    rs = load_ruleset()
    spec = rs.accepted_ranges.get(category, {}).get(quantity.unit)
    if spec is None:
        return False
    return float(spec["min"]) <= quantity.value <= float(spec["max"])


def clamp_to_mirror_kg(quantity: Quantity) -> float:
    """Dual-write helper: convert to kg and clamp into v2 CHECK (30–250)."""
    kg = convert_quantity(quantity, "kg", category="body_weight")
    return max(30.0, min(250.0, kg.value))


def clamp_to_mirror_cm(quantity: Quantity) -> int:
    cm = convert_quantity(quantity, "cm", category="body_height")
    return int(max(120, min(230, round(cm.value))))