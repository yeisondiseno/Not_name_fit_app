from uuid import UUID

from fastapi import APIRouter, Depends, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import active_context, db_session
from app.modules.onboarding.service import UserContext, reload_context
from app.modules.profile.editing import patch_profile, put_profile_v1
from app.modules.profile.schemas import (
    ProfilePatchRequest,
    ProfilePatchResponse,
    ProfileV1UpdateRequest,
    ProfileV2,
    RecurringActivitiesOut,
    RecurringActivitiesPut,
    RecurringActivityOut,
    RecurringActivityPatch,
)
from app.modules.profile.service import (
    active_activities,
    activity_out,
    build_profile_v2,
    delete_activity,
    patch_activity,
    replace_activities,
)
from app.shared.errors import ConflictError

router = APIRouter(tags=["profile"])


@router.get("/profile")
async def get_profile(
    ctx: UserContext = Depends(active_context),
    session: AsyncSession = Depends(db_session),
) -> ProfileV2:
    return await build_profile_v2(session, ctx.profile)


@router.patch("/profile")
async def patch_profile_v2(
    body: ProfilePatchRequest,
    ctx: UserContext = Depends(active_context),
    session: AsyncSession = Depends(db_session),
) -> ProfilePatchResponse:
    await patch_profile(session, ctx, body)
    ctx = await reload_context(session, ctx)
    profile = await build_profile_v2(session, ctx.profile)
    return ProfilePatchResponse(**profile.model_dump(), account_state=ctx.account_state)


@router.put("/profile", deprecated=True)
async def put_profile(
    body: ProfileV1UpdateRequest,
    ctx: UserContext = Depends(active_context),
    session: AsyncSession = Depends(db_session),
) -> ProfileV2:
    await put_profile_v1(session, ctx, body)
    await session.refresh(ctx.profile)
    return await build_profile_v2(session, ctx.profile)


def _require_completed(ctx: UserContext) -> None:
    if ctx.profile.onboarding_completed_at is None:
        raise ConflictError(
            "During onboarding, activities are saved with screen 5",
            code="onboarding_incomplete",
        )


@router.get("/recurring-activities")
async def list_recurring_activities(
    ctx: UserContext = Depends(active_context),
    session: AsyncSession = Depends(db_session),
) -> RecurringActivitiesOut:
    rows = await active_activities(session, ctx.user_id)
    return RecurringActivitiesOut(items=[activity_out(r) for r in rows])


@router.put("/recurring-activities")
async def put_recurring_activities(
    body: RecurringActivitiesPut,
    ctx: UserContext = Depends(active_context),
    session: AsyncSession = Depends(db_session),
) -> RecurringActivitiesOut:
    _require_completed(ctx)
    await replace_activities(session, ctx.user_id, body.items)
    await session.commit()
    rows = await active_activities(session, ctx.user_id)
    return RecurringActivitiesOut(items=[activity_out(r) for r in rows])


@router.patch("/recurring-activities/{activity_id}")
async def patch_recurring_activity(
    activity_id: UUID,
    body: RecurringActivityPatch,
    ctx: UserContext = Depends(active_context),
    session: AsyncSession = Depends(db_session),
) -> RecurringActivityOut:
    _require_completed(ctx)
    row = await patch_activity(session, ctx.user_id, activity_id, body)
    return activity_out(row)


@router.delete("/recurring-activities/{activity_id}", status_code=204)
async def delete_recurring_activity(
    activity_id: UUID,
    ctx: UserContext = Depends(active_context),
    session: AsyncSession = Depends(db_session),
) -> Response:
    _require_completed(ctx)
    await delete_activity(session, ctx.user_id, activity_id)
    return Response(status_code=204)
