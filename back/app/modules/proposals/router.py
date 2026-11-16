"""Proposal HTTP routes (TRD §13.4)."""

from __future__ import annotations

from typing import Any
from uuid import UUID

from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import active_user_id, db_session, map_app_error
from app.modules.config.flags import get_flags
from app.modules.proposals import service as proposal_service
from app.shared.errors import AppError, ForbiddenError

router = APIRouter(prefix="/proposals", tags=["proposals"])


class ProposalRequestBody(BaseModel):
    reason_key: str = Field(min_length=1, max_length=128)
    reason_params: dict[str, Any] = Field(default_factory=dict)


class ProposalDecisionBody(BaseModel):
    decision: str = Field(pattern="^(accept|dismiss)$")
    client_id: UUID


class SystemProposalBody(BaseModel):
    model_config = ConfigDict(extra="forbid")

    client_id: UUID
    origin: str = Field(pattern="^(system_closing|system_review|system_place_change)$")
    plan_id: UUID
    review_id: UUID | None = None


def _require_proposals_flag() -> None:
    if not get_flags().get("slice_e_coach_proposals"):
        raise ForbiddenError("Coach proposals are disabled", code="feature_disabled")


def _require_closing_flag() -> None:
    if not get_flags().get("v3_mesocycle_closing"):
        raise ForbiddenError("Mesocycle closing is disabled", code="feature_disabled")


@router.post("/requests")
async def post_proposal_request(
    body: ProposalRequestBody,
    user_id: UUID = Depends(active_user_id),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    _require_proposals_flag()
    try:
        return await proposal_service.create_proposal_request(
            session,
            user_id,
            reason_key=body.reason_key,
            reason_params=body.reason_params,
        )
    except AppError as exc:
        raise map_app_error(exc) from exc


@router.post("/system")
async def post_system_proposal(
    body: SystemProposalBody,
    user_id: UUID = Depends(active_user_id),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    _require_closing_flag()
    from app.db.models import ProposalOrigin

    try:
        return await proposal_service.create_system_proposal(
            session,
            user_id,
            client_id=body.client_id,
            origin=ProposalOrigin(body.origin),
            plan_id=body.plan_id,
            review_id=body.review_id,
        )
    except AppError as exc:
        raise map_app_error(exc) from exc


@router.get("")
async def get_proposals(
    user_id: UUID = Depends(active_user_id),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    _require_proposals_flag()
    return await proposal_service.list_proposals(session, user_id)


@router.post("/{proposal_id}/decision")
async def post_proposal_decision(
    proposal_id: UUID,
    body: ProposalDecisionBody,
    user_id: UUID = Depends(active_user_id),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    _require_proposals_flag()
    try:
        return await proposal_service.decide_proposal(
            session,
            user_id,
            proposal_id,
            decision=body.decision,
            client_id=body.client_id,
        )
    except AppError as exc:
        raise map_app_error(exc) from exc
