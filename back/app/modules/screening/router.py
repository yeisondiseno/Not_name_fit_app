from typing import Any

from fastapi import APIRouter, Depends, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import active_context, db_session
from app.modules.onboarding.domain.state import effective_screening_status
from app.modules.onboarding.service import UserContext
from app.modules.screening.schemas import ClearanceRequest, ScreeningSubmitRequest
from app.modules.screening.service import (
    confirm_clearance,
    current_view,
    get_current_screening,
    submit_screening,
)
from app.shared.errors import NotFoundError

router = APIRouter(tags=["screening"])


@router.post("/health-screenings", status_code=201)
async def post_screening(
    body: ScreeningSubmitRequest,
    response: Response,
    ctx: UserContext = Depends(active_context),
    session: AsyncSession = Depends(db_session),
) -> dict[str, str]:
    result = await submit_screening(
        session,
        ctx.profile,
        client_id=body.client_id,
        questionnaire_version=body.questionnaire_version,
        answers=body.answers,
        answered_at=body.answered_at,
        answered_in=body.answered_in,
    )
    if not result.created:
        response.status_code = 200
    return {"status": result.status}


@router.get("/health-screenings/current")
async def get_current(
    ctx: UserContext = Depends(active_context),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    row = await get_current_screening(session, ctx.user_id)
    if row is None:
        raise NotFoundError("No health screening")
    return current_view(row)


@router.post("/health-screenings/current/clearance")
async def post_clearance(
    body: ClearanceRequest,
    ctx: UserContext = Depends(active_context),
    session: AsyncSession = Depends(db_session),
) -> dict[str, str | None]:
    row = await confirm_clearance(
        session, ctx.user_id, kind=body.kind, wording_version=body.wording_version
    )
    return {
        "status": row.status.value,
        "effective_status": effective_screening_status(
            row.status.value, row.clearance_confirmed_at
        ),
    }
