"""Body weight log accessors (v3-first, pre-0013 mirror fallback)."""

from __future__ import annotations

from decimal import Decimal

from app.db.models import BodyWeightLog, WeightUnit
from app.modules.units.domain.units import Quantity, convert_quantity


def log_weight_kg(row: BodyWeightLog) -> float:
    if row.weight_value is not None and row.weight_unit is not None:
        unit = row.weight_unit.value
        q = Quantity(float(row.weight_value), unit)
        return float(convert_quantity(q, "kg", category="body_weight").value)
    return float(row.weight_kg)