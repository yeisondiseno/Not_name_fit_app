"""Block setup state (v3 TRD §7.14)."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import active_context, db_session
from app.modules.onboarding.service import UserContext, reload_context
from app.modules.setup.schemas import SetupBlock, SetupPatchRequest, TrainingCompleteRequest
from app.modules.setup.service import (
    complete_training_setup,
    patch_setup_block,
    shared_goal_set,
    sleep_schedule_fields,
)

router = APIRouter(tags=["setup"])


def _setup_payload(ctx: UserContext) -> dict[str, Any]:
    profile = ctx.profile

    def block(step: int, completed: datetime | None) -> dict[str, Any]:
        return {"step": step, "completed_at": completed.isoformat() if completed else None}

    return {
        "training": block(profile.training_setup_step, profile.training_setup_completed_at),
        "food": block(profile.food_setup_step, profile.food_setup_completed_at),
        "sleep": {
            **block(profile.sleep_setup_step, profile.sleep_setup_completed_at),
            **sleep_schedule_fields(profile),
        },
        "shared": {
            "health_check_answered": ctx.screening is not None,
            "goal_set": shared_goal_set(profile),
        },
        "server_time": datetime.now(UTC).isoformat(),
    }


@router.get("/setup")
async def get_setup(
    ctx: UserContext = Depends(active_context),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    ctx = await reload_context(session, ctx)
    return _setup_payload(ctx)


@router.patch("/setup/{block}")
async def patch_setup(
    block: SetupBlock,
    body: SetupPatchRequest,
    ctx: UserContext = Depends(active_context),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    ctx = await reload_context(session, ctx)
    result = await patch_setup_block(
        session,
        ctx,
        block,
        step=body.step,
        values=body.values,
        client_updated_at=body.client_updated_at,
    )
    if block == "training":
        return {"training": result}
    if block == "food":
        return {"food": result}
    if block == "sleep":
        return {"sleep": result}
    return {block: result}


@router.post("/setup/training/complete")
async def post_training_complete(
    body: TrainingCompleteRequest,
    ctx: UserContext = Depends(active_context),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    ctx = await reload_context(session, ctx)
    return await complete_training_setup(session, ctx, body)