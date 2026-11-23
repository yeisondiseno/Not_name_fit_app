"""Equipment inventory API bodies (TRD §7.16)."""

from __future__ import annotations

from typing import Any, Literal
from uuid import UUID

from pydantic import Field

from app.modules.onboarding.schemas import StrictModel


class InventoryPutRequest(StrictModel):
    client_id: UUID
    base_revision: int = Field(ge=0)
    place: Literal["gym", "home"]
    package: Literal["full_gym"] | None = None
    items: dict[str, Any] | None = None