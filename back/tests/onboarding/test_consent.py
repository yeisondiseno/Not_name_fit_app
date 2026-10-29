"""Consent: age gate, idempotency, policy version (TRD §7.3, §12.1)."""

from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import Consent, User
from tests.helpers import API, bearer, post_consent, start_and_verify


async def test_age_confirmed_false_blocks_without_consent_rows(
    client, session: AsyncSession
) -> None:
    tokens = await start_and_verify(client)
    response = await post_consent(client, tokens, age_confirmed=False)
    assert response.status_code == 200
    body = response.json()
    assert body["account_state"] == "blocked"
    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    consents = (
        await session.scalars(select(Consent).where(Consent.user_id == user.id))
    ).all()
    assert consents == []


async def test_age_confirmed_true_inserts_two_rows_and_is_idempotent(
    client, session: AsyncSession
) -> None:
    tokens = await start_and_verify(client)
    first = await post_consent(client, tokens)
    assert first.status_code == 200
    assert first.json()["consent"]["accepted"] is True
    assert first.json()["consent"]["age_confirmed"] is True
    replay = await post_consent(client, tokens)
    assert replay.status_code == 200
    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    consents = (
        await session.scalars(select(Consent).where(Consent.user_id == user.id))
    ).all()
    types = sorted(c.type.value for c in consents)
    assert types == ["health_data", "privacy"]


async def test_outdated_policy_is_422(client) -> None:
    tokens = await start_and_verify(client)
    response = await post_consent(client, tokens, policy_version="1999-01")
    assert response.status_code == 422
    detail = response.json()["detail"]
    assert detail["code"] == "policy_version_outdated"
    body = response.text
    assert "1999-01" not in body


async def test_blocked_user_can_still_read_onboarding(client) -> None:
    tokens = await start_and_verify(client)
    await post_consent(client, tokens, age_confirmed=False)
    state = await client.get(f"{API}/onboarding", headers=bearer(tokens["access_token"]))
    assert state.status_code == 200
    assert state.json()["account_state"] == "blocked"
