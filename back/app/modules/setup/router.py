"""Block setup state (v3 Slice 1 skeleton — full steps in Slice 2)."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import current_context, db_session
from app.modules.onboarding.service import UserContext, reload_context

router = APIRouter(tags=["setup"])


def _setup_payload(ctx: UserContext) -> dict[str, Any]:
    profile = ctx.profile

    def block(step: int, completed) -> dict[str, Any]:
        return {"step": step, "completed_at": completed.isoformat() if completed else None}

    return {
        "training": block(profile.training_setup_step, profile.training_setup_completed_at),
        "food": block(profile.food_setup_step, profile.food_setup_completed_at),
        "sleep": block(profile.sleep_setup_step, profile.sleep_setup_completed_at),
        "shared": {
            "health_check_answered": ctx.screening is not None,
            "goal_set": profile.training_experience is not None,
        },
        "server_time": datetime.now(UTC).isoformat(),
    }


@router.get("/setup")
async def get_setup(
    ctx: UserContext = Depends(current_context),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    ctx = await reload_context(session, ctx)
    return _setup_payload(ctx)