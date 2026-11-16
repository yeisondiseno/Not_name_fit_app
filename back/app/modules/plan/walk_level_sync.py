"""Server-side walk level allow-list for plan-row sync (TRD §7.18)."""

from __future__ import annotations

from typing import Literal, cast
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import UserProfile
from app.modules.plan.domain.walk_levels import WalkLevelInputs, evaluate_walk_levels
from app.modules.plan.service import server_effective_screening_status

StrengthDays = Literal[2, 3, 4]


async def offered_walk_levels(
    session: AsyncSession,
    user_id: UUID,
    *,
    strength_days_per_week: StrengthDays = 3,
    chosen_level: int | None = None,
    band: Literal["green", "yellow", "red"] = "green",
) -> list[int]:
    profile = await session.get(UserProfile, user_id)
    food_done = profile is not None and profile.food_setup_completed_at is not None
    screening = await server_effective_screening_status(session, user_id)
    effective = "cleared" if screening == "cleared" else "limited"
    days = cast(StrengthDays, strength_days_per_week)
    inp = WalkLevelInputs(
        chosen_level=cast(Literal[1, 2, 3] | None, chosen_level),
        food_setup_completed=food_done,
        ed_signals=False,
        low_ea_signals=False,
        obstetric_or_lactation=False,
        clinical_exclusion=False,
        effective_screening_status=effective,
        band=band,
        strength_days_per_week=days,
    )
    return list(evaluate_walk_levels(inp).offered_levels)