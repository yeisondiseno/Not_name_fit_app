"""Coach grounding exposes screening status only (TRD §7.9, §12.1)."""

from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import User
from app.modules.coach.grounding import build_grounding_context
from app.modules.coach.prompts import SYSTEM_PROMPT
from tests.helpers import (
    PARQ_LIMITED_Q5,
    patch_onboarding,
    post_consent,
    start_and_verify,
    submit_screening,
    v3_about_you_values,
)


async def test_grounding_has_status_line_and_no_health_payload(
    client, session: AsyncSession
) -> None:
    tokens = await start_and_verify(client)
    await post_consent(client, tokens)
    await patch_onboarding(client, tokens, 1, v3_about_you_values())
    await submit_screening(client, tokens, PARQ_LIMITED_Q5, answered_in="training")
    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    text = await build_grounding_context(session, user.id, "en")
    assert "- Screening: limited" in text
    lowered = text.lower()
    for needle in ("q1", "q2", "q3", "q4", "q5", "q6", "q7", "pregnan", "obstetric", "general"):
        assert needle not in lowered
    assert "true" not in lowered
    assert "false" not in lowered


def test_prompts_forbid_moderate_or_vigorous_when_limited() -> None:
    en = SYSTEM_PROMPT["en"].lower()
    es = SYSTEM_PROMPT["es"].lower()
    assert "limited" in en
    assert "moderate" in en or "vigorous" in en
    assert "limitada" in es
    assert "moderado" in es or "vigoroso" in es
