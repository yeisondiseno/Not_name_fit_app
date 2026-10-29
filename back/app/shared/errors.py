from typing import Any


class AppError(Exception):
    """Base application error.

    `message` and `extra` are returned to the client: never put submitted values in them.
    """

    def __init__(self, message: str, *, code: str = "app_error", **extra: Any) -> None:
        super().__init__(message)
        self.message = message
        self.code = code
        self.extra = extra


class NotFoundError(AppError):
    def __init__(self, message: str = "Resource not found", *, code: str = "not_found") -> None:
        super().__init__(message, code=code)


class ValidationError(AppError):
    def __init__(self, message: str = "Validation failed") -> None:
        super().__init__(message, code="validation_error")


class ConflictError(AppError):
    def __init__(self, message: str = "Conflict", *, code: str = "conflict", **extra: Any) -> None:
        super().__init__(message, code=code, **extra)


class UnauthorizedError(AppError):
    def __init__(self, message: str = "Unauthorized") -> None:
        super().__init__(message, code="unauthorized")


class ForbiddenError(AppError):
    def __init__(self, message: str = "Forbidden", *, code: str = "forbidden") -> None:
        super().__init__(message, code=code)


class UnprocessableError(AppError):
    def __init__(
        self,
        message: str = "Validation failed",
        *,
        code: str = "validation_error",
        fields: list[str] | None = None,
    ) -> None:
        extra: dict[str, Any] = {"fields": fields} if fields is not None else {}
        super().__init__(message, code=code, **extra)


class RateLimitedError(AppError):
    def __init__(self, message: str = "Too many requests") -> None:
        super().__init__(message, code="rate_limited")
