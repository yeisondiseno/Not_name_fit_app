"""Block setup request shapes (TRD §7.14)."""

from __future__ import annotations

from datetime import datetime
from typing import Any, Literal
from uuid import UUID

from pydantic import Field

from app.modules.onboarding.schemas import StrictModel

SetupBlock = Literal["training", "food", "sleep"]


class SetupPatchRequest(StrictModel):
    step: int = Field(ge=0, le=12)
    values: dict[str, Any] = Field(default_factory=dict)
    client_updated_at: datetime


class TrainingCompleteRequest(StrictModel):
    training_weekdays: list[int] | None = None
    client_completed_at: datetime
    plan_client_id: UUID | None = None