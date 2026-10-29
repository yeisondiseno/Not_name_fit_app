"""Auth start/verify: no enumeration, no consent on verify (TRD §7.2, §12.1)."""

from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import Consent, User
from tests.helpers import API, bearer, start, start_and_verify, unique_email, verify


def _shape(payload: dict[str, object]) -> tuple[int, str, bool]:
    return (202, str(payload["status"]), "dev_code" in payload)


async def test_start_identical_for_new_pending_and_active(client) -> None:
    email = unique_email()
    first = await start(client, email)
    assert first.status_code == 202
    first_body = first.json()
    assert first_body["status"] == "code_sent"

    pending = await start(client, email)
    assert pending.status_code == 202
    pending_body = pending.json()

    verified = await verify(client, email, first_body.get("dev_code", "123456"))
    assert verified.status_code == 200
    active = await start(client, email)
    assert active.status_code == 202
    active_body = active.json()

    assert _shape(first_body) == _shape(pending_body) == _shape(active_body)
    assert "user_id" not in first_body
    assert "user_id" not in pending_body
    assert "user_id" not in active_body


async def test_register_and_login_aliases_match_start(client) -> None:
    email = unique_email()
    started = await start(client, email)
    registered = await client.post(f"{API}/auth/register", json={"identifier": unique_email()})
    logged = await client.post(f"{API}/auth/login", json={"identifier": unique_email()})
    for response in (started, registered, logged):
        assert response.status_code == 202
        body = response.json()
        assert body["status"] == "code_sent"
        assert "user_id" not in body


async def test_verify_writes_no_consent_and_returns_state(client, session: AsyncSession) -> None:
    tokens = await start_and_verify(client)
    assert tokens["account_state"] == "onboarding"
    assert tokens["onboarding_step"] == 0
    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    consents = (
        await session.scalars(select(Consent).where(Consent.user_id == user.id))
    ).all()
    assert consents == []


async def test_verify_ignores_purpose_and_consent_version(client) -> None:
    email = unique_email()
    started = await start(client, email)
    verified = await verify(
        client,
        email,
        started.json().get("dev_code", "123456"),
        extra={"purpose": "login", "consent_version": "1999-01"},
    )
    assert verified.status_code == 200
    body = verified.json()
    assert body["account_state"] == "onboarding"
    assert "access_token" in body


async def test_deleted_user_access_token_is_401(client) -> None:
    tokens = await start_and_verify(client)
    deleted = await client.delete(f"{API}/account", headers=bearer(tokens["access_token"]))
    assert deleted.status_code == 200
    follow = await client.get(f"{API}/onboarding", headers=bearer(tokens["access_token"]))
    assert follow.status_code == 401
    assert follow.json()["detail"]["code"] == "unauthorized"
