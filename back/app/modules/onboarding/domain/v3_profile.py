"""Apply v3 About-you fields and dual-write v2 mirrors (TRD §6.8)."""

from __future__ import annotations

from datetime import datetime
from decimal import Decimal

from app.db.models import HeightUnit, UnitSystem, UserProfile, WeightUnit
from app.modules.units.domain.units import Quantity, clamp_to_mirror_cm, clamp_to_mirror_kg


def apply_about_you_v3(
    profile: UserProfile,
    *,
    birth_year: int,
    sex_db,
    unit_system: UnitSystem,
    weight: Quantity,
    height: Quantity,
    country: str | None,
    region_source: str | None,
    age_confirmed_at: datetime,
) -> None:
    profile.birth_year = birth_year
    profile.biological_sex = sex_db
    profile.age_confirmed_at = age_confirmed_at
    profile.unit_system = unit_system
    profile.weight_value = Decimal(str(weight.value)).quantize(Decimal("0.1"))
    profile.weight_unit = WeightUnit(weight.unit)
    profile.height_value = Decimal(str(height.value)).quantize(Decimal("0.1"))
    profile.height_unit = HeightUnit.cm if height.unit == "cm" else HeightUnit.in_
    profile.country = country
    profile.region_source = region_source
    profile.weight_kg = Decimal(str(clamp_to_mirror_kg(weight))).quantize(Decimal("0.1"))
    profile.height_cm = clamp_to_mirror_cm(height)