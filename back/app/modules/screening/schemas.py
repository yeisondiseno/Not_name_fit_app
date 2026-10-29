from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import Field

from app.db.models import ClearanceKind
from app.modules.onboarding.schemas import StrictModel


class ScreeningSubmitRequest(StrictModel):
    client_id: UUID
    questionnaire_version: str = Field(max_length=32)
    # Checked against the ruleset (exact ids, booleans only); never logged or echoed.
    answers: dict[str, Any] = Field(repr=False)
    answered_at: datetime


class ClearanceRequest(StrictModel):
    kind: ClearanceKind
    wording_version: str = Field(max_length=32)
