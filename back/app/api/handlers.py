"""Exception handlers and Cache-Control for Slice A (TRD §7.1)."""

from __future__ import annotations

from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.responses import Response

from app.api.deps import map_app_error
from app.shared.errors import AppError
from app.shared.validation import field_names

_NO_STORE_PREFIXES = (
    "/api/v1/profile",
    "/api/v1/health-screenings",
    "/api/v1/account/export",
    "/api/v1/onboarding",
)

_SENSITIVE_VALIDATION_PREFIXES = (
    "/api/v1/onboarding",
    "/api/v1/health-screenings",
    "/api/v1/profile",
)


def _path_matches(path: str, prefixes: tuple[str, ...]) -> bool:
    return any(path == prefix or path.startswith(prefix + "/") for prefix in prefixes)


class NoStoreCacheMiddleware(BaseHTTPMiddleware):
    """Cache-Control: no-store on profile, screening, onboarding and export responses."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        response = await call_next(request)
        if _path_matches(request.url.path, _NO_STORE_PREFIXES):
            response.headers["Cache-Control"] = "no-store"
        return response


async def app_error_handler(_request: Request, exc: AppError) -> JSONResponse:
    mapped = map_app_error(exc)
    return JSONResponse(status_code=mapped.status_code, content={"detail": mapped.detail})


def _errors_without_input(exc: RequestValidationError) -> list[dict[str, Any]]:
    """Drop submitted values FastAPI/Pydantic attach as `input`."""
    cleaned: list[dict[str, Any]] = []
    for err in exc.errors():
        cleaned.append({key: value for key, value in err.items() if key != "input"})
    return cleaned


async def request_validation_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    """Strip FastAPI's default `input` echo on onboarding, screening and profile."""
    errors = _errors_without_input(exc)
    if _path_matches(request.url.path, _SENSITIVE_VALIDATION_PREFIXES):
        return JSONResponse(
            status_code=422,
            content={
                "detail": {
                    "code": "validation_error",
                    "message": "Validation failed",
                    "fields": field_names(errors),
                }
            },
        )
    return JSONResponse(status_code=422, content={"detail": errors})


def register_exception_handlers(app: FastAPI) -> None:
    app.add_exception_handler(AppError, app_error_handler)  # type: ignore[arg-type]
    app.add_exception_handler(RequestValidationError, request_validation_handler)  # type: ignore[arg-type]
