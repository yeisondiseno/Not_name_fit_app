"""Profile v3 quantity helpers (Slice 7)."""

from __future__ import annotations

from decimal import Decimal

from app.db.models import HeightUnit, UserProfile, WeightUnit
from app.modules.profile.quantities import profile_height_cm, profile_weight_kg


def test_profile_quantities_prefer_v3_columns() -> None:
    profile = UserProfile()
    profile.weight_value = Decimal("72.5")
    profile.weight_unit = WeightUnit.kg
    profile.height_value = Decimal("175.0")
    profile.height_unit = HeightUnit.cm
    assert profile_weight_kg(profile) == 72.5
    assert profile_height_cm(profile) == 175