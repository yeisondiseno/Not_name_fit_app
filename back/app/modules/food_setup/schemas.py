"""Food setup API shapes (owner vs public)."""

from __future__ import annotations

from typing import Literal

from app.modules.onboarding.schemas import StrictModel


FoodStatusPublic = Literal["ok", "restricted", "pending"]


class FoodFlagsOwner(StrictModel):
    food_setup_completed: bool
    ed_signals: bool
    low_ea_signals: bool
    obstetric_or_lactation: bool
    clinical_exclusion: bool
    weight_tracking_locked: bool
    referral_key: str | None = None
    status: FoodStatusPublic


class FoodSetupStatusResponse(StrictModel):
    flags: FoodFlagsOwner