from uuid import UUID

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_session
from app.modules.auth.service import AuthService
from app.shared.errors import AppError, NotFoundError, UnauthorizedError

security = HTTPBearer(auto_error=False)


async def db_session(session: AsyncSession = Depends(get_session)) -> AsyncSession:
    return session


def auth_service() -> AuthService:
    return AuthService()


async def current_user_id(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
    auth: AuthService = Depends(auth_service),
) -> UUID:
    if credentials is None:
        raise HTTPException(status_code=401, detail="Missing authorization")
    try:
        return auth.decode_access(credentials.credentials)
    except UnauthorizedError as exc:
        raise HTTPException(status_code=401, detail=exc.message) from exc


def map_app_error(exc: AppError) -> HTTPException:
    status = 400
    if isinstance(exc, NotFoundError):
        status = 404
    elif isinstance(exc, UnauthorizedError):
        status = 401
    elif exc.code == "coach_cap_reached":
        status = 429
    return HTTPException(status_code=status, detail={"code": exc.code, "message": exc.message})
