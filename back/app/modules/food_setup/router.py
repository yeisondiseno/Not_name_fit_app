"""GET /food-setup/status (owner flags only)."""

from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import active_context, db_session
from app.modules.food_setup.schemas import FoodSetupStatusResponse
from app.modules.food_setup.service import build_food_flags_owner
from app.modules.onboarding.service import UserContext, reload_context

router = APIRouter(tags=["food-setup"])


@router.get("/food-setup/status")
async def get_food_setup_status(
    ctx: UserContext = Depends(active_context),
    session: AsyncSession = Depends(db_session),
) -> FoodSetupStatusResponse:
    ctx = await reload_context(session, ctx)
    flags = await build_food_flags_owner(session, ctx.profile)
    return FoodSetupStatusResponse(flags=flags)