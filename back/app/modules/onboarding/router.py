from typing import Any

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import active_context, current_context, db_session
from app.modules.onboarding.schemas import (
    ConsentRequest,
    OnboardingCompleteRequest,
    OnboardingPatchRequest,
)
from app.modules.onboarding.service import (
    UserContext,
    complete_onboarding,
    onboarding_state,
    patch_screen,
    record_consent,
    reload_context,
)

router = APIRouter(tags=["onboarding"])


@router.get("/onboarding")
async def get_onboarding(
    ctx: UserContext = Depends(current_context),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    return await onboarding_state(session, ctx)


@router.post("/onboarding/consent")
async def post_consent(
    body: ConsentRequest,
    ctx: UserContext = Depends(active_context),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    await record_consent(session, ctx, body)
    return await onboarding_state(session, await reload_context(session, ctx))


@router.patch("/onboarding")
async def patch_onboarding(
    body: OnboardingPatchRequest,
    ctx: UserContext = Depends(active_context),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    await patch_screen(session, ctx, body)
    return await onboarding_state(session, await reload_context(session, ctx))


@router.post("/onboarding/complete")
async def post_complete(
    body: OnboardingCompleteRequest,
    ctx: UserContext = Depends(active_context),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    await complete_onboarding(session, ctx, body)
    return await onboarding_state(session, await reload_context(session, ctx))
