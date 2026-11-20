"""Body weight log accessors (v3 quantities only, post-0013)."""

from __future__ import annotations

from decimal import Decimal

from app.db.models import BodyWeightLog, WeightUnit
from app.modules.units.domain.units import Quantity, convert_quantity


def log_weight_kg(row: BodyWeightLog) -> float:
    unit = row.weight_unit.value
    q = Quantity(float(row.weight_value), unit)
    return float(convert_quantity(q, "kg", category="body_weight").value)