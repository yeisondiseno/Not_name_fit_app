from collections.abc import Awaitable, Callable
from uuid import UUID

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_session
from app.modules.auth.service import AuthService
from app.modules.onboarding.domain.state import AccountState
from app.modules.onboarding.service import UserContext, load_context
from app.shared.errors import (
    AppError,
    ConflictError,
    ForbiddenError,
    NotFoundError,
    RateLimitedError,
    UnauthorizedError,
    UnprocessableError,
)

security = HTTPBearer(auto_error=False)

NOT_BLOCKED: tuple[AccountState, ...] = ("onboarding", "active", "active_limited")


async def db_session(session: AsyncSession = Depends(get_session)) -> AsyncSession:
    return session


def auth_service() -> AuthService:
    return AuthService()


def _unauthorized(message: str) -> HTTPException:
    return HTTPException(status_code=401, detail={"code": "unauthorized", "message": message})


async def current_context(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    auth: AuthService = Depends(auth_service),
    session: AsyncSession = Depends(db_session),
) -> UserContext:
    """Valid access token AND a live user row: deleted accounts are rejected immediately."""
    if credentials is None:
        raise _unauthorized("Missing authorization")
    try:
        user_id = auth.decode_access(credentials.credentials)
    except UnauthorizedError as exc:
        raise _unauthorized(exc.message) from exc
    ctx = await load_context(session, user_id)
    if ctx is None:
        raise _unauthorized("Account no longer exists")
    return ctx


async def current_user_id(ctx: UserContext = Depends(current_context)) -> UUID:
    return ctx.user_id


def require_state(*allowed: AccountState) -> Callable[..., Awaitable[UserContext]]:
    async def dependency(ctx: UserContext = Depends(current_context)) -> UserContext:
        state = ctx.account_state
        if state not in allowed:
            code = "account_blocked" if state == "blocked" else "account_state_not_allowed"
            raise map_app_error(ForbiddenError("Not available for this account", code=code))
        return ctx

    return dependency


active_context = require_state(*NOT_BLOCKED)


async def active_user_id(ctx: UserContext = Depends(active_context)) -> UUID:
    return ctx.user_id


def map_app_error(exc: AppError) -> HTTPException:
    status = 400
    if isinstance(exc, NotFoundError):
        status = 404
    elif isinstance(exc, UnauthorizedError):
        status = 401
    elif isinstance(exc, ForbiddenError):
        status = 403
    elif isinstance(exc, ConflictError):
        status = 409
    elif isinstance(exc, UnprocessableError):
        status = 422
    elif isinstance(exc, RateLimitedError) or exc.code == "coach_cap_reached":
        status = 429
    return HTTPException(
        status_code=status, detail={"code": exc.code, "message": exc.message, **exc.extra}
    )
