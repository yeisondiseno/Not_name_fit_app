from __future__ import annotations

from dataclasses import dataclass

from app.shared.errors import AppError


@dataclass(frozen=True, slots=True)
class Ok[T]:
    value: T

    @property
    def is_ok(self) -> bool:
        return True

    @property
    def is_err(self) -> bool:
        return False


@dataclass(frozen=True, slots=True)
class Err[E: AppError]:
    error: E

    @property
    def is_ok(self) -> bool:
        return False

    @property
    def is_err(self) -> bool:
        return True


type Result[T, E: AppError] = Ok[T] | Err[E]
