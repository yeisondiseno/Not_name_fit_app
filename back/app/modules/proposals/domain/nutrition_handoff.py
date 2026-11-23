"""Deterministic nutrition handoff check (T20) before system proposals."""

from __future__ import annotations

from typing import Any, Literal, cast
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import TrainingPlan, UserProfile
from app.modules.plan.domain.walk_levels import WalkLevelInputs, evaluate_walk_levels
from app.modules.plan.service import server_effective_screening_status
from app.modules.plan.walk_level_sync import offered_walk_levels

StrengthDays = Literal[2, 3, 4]
ScreeningStatus = Literal["cleared", "limited"]


async def nutrition_handoff_allowed(
    session: AsyncSession,
    user_id: UUID,
    *,
    decision: str,
    plan: TrainingPlan,
    diff: dict[str, Any],
) -> bool:
    profile = await session.get(UserProfile, user_id)
    if profile is None:
        return False

    from app.modules.food_setup.service import build_food_flags_owner

    food_done = profile.food_setup_completed_at is not None
    ed_signals = low_ea_signals = clinical = obstetric = False
    if food_done:
        owner = await build_food_flags_owner(session, profile)
        ed_signals = owner.ed_signals
        low_ea_signals = owner.low_ea_signals
        clinical = owner.clinical_exclusion
        obstetric = owner.obstetric_or_lactation

    if ed_signals or clinical:
        return False
    if low_ea_signals and decision in {"add_day", "reduce_days_or_minutes"}:
        return False
    if obstetric and decision == "add_day":
        return False

    snapshot = plan.inputs_snapshot if isinstance(plan.inputs_snapshot, dict) else {}
    days = snapshot.get("days_per_week", 3)
    strength_days: StrengthDays = cast(StrengthDays, days if days in (2, 3, 4) else 3)
    screening = await server_effective_screening_status(session, user_id)
    effective: ScreeningStatus = "cleared" if screening == "cleared" else "limited"
    band = snapshot.get("band", "green")

    for op in diff.get("ops", []):
        if not isinstance(op, dict):
            continue
        if op.get("op") == "set_walk_level":
            level = int(op.get("level", 0))
            offered = await offered_walk_levels(
                session,
                user_id,
                strength_days_per_week=strength_days,
                chosen_level=plan.walk_level,
                band=band if band in ("green", "yellow", "red") else "green",
            )
            if level not in offered:
                return False
            if level > (plan.walk_level or 1):
                inp = WalkLevelInputs(
                    chosen_level=cast(Literal[1, 2, 3], level),
                    food_setup_completed=food_done,
                    ed_signals=ed_signals,
                    low_ea_signals=low_ea_signals,
                    obstetric_or_lactation=obstetric,
                    clinical_exclusion=clinical,
                    effective_screening_status=effective,
                    band=band if band in ("green", "yellow", "red") else "green",
                    strength_days_per_week=strength_days,
                )
                if level not in evaluate_walk_levels(inp).offered_levels:
                    return False

    return True