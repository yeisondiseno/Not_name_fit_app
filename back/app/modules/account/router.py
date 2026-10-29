"""Account export and delete (TRD §7.7). Allowed for blocked users."""

from datetime import UTC, datetime
from typing import Any

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import current_context, db_session
from app.logging_config import get_logger
from app.modules.account.service import build_export, delete_account
from app.modules.coach.rate_limit import check_export_rate
from app.modules.onboarding.service import UserContext
from app.modules.profile.service import build_profile_v2
from app.shared.errors import RateLimitedError

router = APIRouter(tags=["account"])
logger = get_logger(__name__)


@router.get("/account/export")
async def export_account(
    ctx: UserContext = Depends(current_context),
    session: AsyncSession = Depends(db_session),
) -> JSONResponse:
    if not check_export_rate(ctx.user_id):
        raise RateLimitedError("Export rate limit exceeded")
    profile = await build_profile_v2(session, ctx.profile)
    payload: dict[str, Any] = await build_export(session, ctx.user, profile.model_dump())
    logger.info("account_export", user_id=str(ctx.user_id))
    stamp = datetime.now(UTC).date().isoformat()
    return JSONResponse(
        content=payload,
        media_type="application/json",
        headers={
            "Cache-Control": "no-store",
            "Content-Disposition": f'attachment; filename="not-name-fit-export-{stamp}.json"',
        },
    )


@router.delete("/account")
async def delete_account_endpoint(
    ctx: UserContext = Depends(current_context),
    session: AsyncSession = Depends(db_session),
) -> dict[str, str]:
    await delete_account(session, ctx.user_id)
    return {"status": "deleted"}
