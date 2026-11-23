"""Server-side walk level allow-list for plan-row sync (TRD §7.18)."""

from __future__ import annotations

from typing import Literal, cast
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import UserProfile
from app.modules.plan.domain.walk_levels import WalkLevelInputs, evaluate_walk_levels
from app.modules.plan.service import server_effective_screening_status

StrengthDays = Literal[2, 3, 4]
ScreeningStatus = Literal["cleared", "limited"]


async def offered_walk_levels(
    session: AsyncSession,
    user_id: UUID,
    *,
    strength_days_per_week: StrengthDays = 3,
    chosen_level: int | None = None,
    band: Literal["green", "yellow", "red"] = "green",
) -> list[int]:
    profile = await session.get(UserProfile, user_id)
    from app.modules.food_setup.service import build_food_flags_owner

    food_done = profile is not None and profile.food_setup_completed_at is not None
    screening = await server_effective_screening_status(session, user_id)
    effective: ScreeningStatus = "cleared" if screening == "cleared" else "limited"
    if profile is not None and food_done:
        owner = await build_food_flags_owner(session, profile)
        ed_signals = owner.ed_signals
        low_ea_signals = owner.low_ea_signals
        obstetric = owner.obstetric_or_lactation
        clinical = owner.clinical_exclusion
    else:
        ed_signals = low_ea_signals = clinical = False
        obstetric = False
    inp = WalkLevelInputs(
        chosen_level=cast(Literal[1, 2, 3] | None, chosen_level),
        food_setup_completed=food_done,
        ed_signals=ed_signals,
        low_ea_signals=low_ea_signals,
        obstetric_or_lactation=obstetric,
        clinical_exclusion=clinical,
        effective_screening_status=effective,
        band=band,
        strength_days_per_week=strength_days_per_week,
    )
    return list(evaluate_walk_levels(inp).offered_levels)