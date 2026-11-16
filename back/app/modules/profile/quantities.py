"""Derive canonical kg/cm from v3 profile quantities (post–dual-write reads)."""

from __future__ import annotations

from app.db.models import HeightUnit, UserProfile, WeightUnit
from app.modules.units.domain.units import Quantity, convert_quantity


def profile_weight_kg(profile: UserProfile) -> float | None:
    if profile.weight_value is not None and profile.weight_unit is not None:
        unit = profile.weight_unit.value
        q = Quantity(float(profile.weight_value), unit)
        return float(convert_quantity(q, "kg", category="body_weight").value)
    if profile.weight_kg is not None:
        return float(profile.weight_kg)
    return None


def profile_height_cm(profile: UserProfile) -> int | None:
    if profile.height_value is not None and profile.height_unit is not None:
        unit = "cm" if profile.height_unit == HeightUnit.cm else "in"
        q = Quantity(float(profile.height_value), unit)
        return int(round(convert_quantity(q, "cm", category="body_height").value))
    if profile.height_cm is not None:
        return int(profile.height_cm)
    return None


def profile_has_body_metrics(profile: UserProfile) -> bool:
    return profile_weight_kg(profile) is not None and profile_height_cm(profile) is not None