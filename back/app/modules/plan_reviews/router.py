"""Plan review HTTP routes (TRD §7.19)."""

from __future__ import annotations

from typing import Any
from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import active_user_id, db_session, map_app_error
from app.modules.config.flags import get_flags
from app.modules.plan_reviews import service as review_service
from app.modules.plan_reviews.schemas import PlanReviewCreateBody
from app.shared.errors import AppError, ForbiddenError

router = APIRouter(prefix="/plan-reviews", tags=["plan-reviews"])


def _require_closing_flag() -> None:
    if not get_flags().get("v3_mesocycle_closing"):
        raise ForbiddenError("Mesocycle closing is disabled", code="feature_disabled")


@router.post("")
async def post_plan_review(
    body: PlanReviewCreateBody,
    user_id: UUID = Depends(active_user_id),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    _require_closing_flag()
    try:
        return await review_service.create_plan_review(
            session,
            user_id,
            client_id=UUID(body.client_id),
            plan_id=UUID(body.plan_id),
            kind=body.kind,
            function_version=body.function_version,
            decision_code=body.decision_code,
            inputs_summary=body.inputs_summary,
        )
    except AppError as exc:
        raise map_app_error(exc) from exc


@router.get("/current")
async def get_plan_review_current(
    user_id: UUID = Depends(active_user_id),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    _require_closing_flag()
    try:
        return await review_service.get_current_plan_review(session, user_id)
    except AppError as exc:
        raise map_app_error(exc) from exc