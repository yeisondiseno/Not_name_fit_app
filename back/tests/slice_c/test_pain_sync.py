"""Slice C sync: pain areas, check-in pain flag, notification prefs (TRD §13.2)."""

from __future__ import annotations

import base64
import uuid
from datetime import UTC, datetime
from unittest.mock import MagicMock

import pytest
import structlog
from sqlalchemy import select

from app.db.models import PainArea, User
from app.modules.pain.sync import decrypt_area, encrypt_area, pain_areas_aad
from app.shared.crypto import decrypt_json, set_default_key_provider
from tests.helpers import (
    API,
    PARQ_CLEARED,
    PARQ_LIMITED_Q5,
    bearer,
    iso_now,
    walk_onboarding,
)
from tests.shared.test_crypto import DictProvider


def _headers(tokens: dict) -> dict[str, str]:
    return bearer(tokens["access_token"])


def _pain_push_record(
    *,
    client_id: str | None = None,
    area: str = "knee",
    reported_on: str | None = None,
    cleared_on: str | None = None,
    updated_at: str | None = None,
) -> dict:
    today = datetime.now(UTC).date().isoformat()
    return {
        "client_id": client_id or str(uuid.uuid4()),
        "area": area,
        "reported_on": reported_on or today,
        "cleared_on": cleared_on,
        "updated_at": updated_at or iso_now(),
    }


async def test_push_pull_pain_areas_round_trip(client, session) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED, weekdays=[1, 3, 5])
    headers = _headers(tokens)
    client_id = str(uuid.uuid4())
    record = _pain_push_record(client_id=client_id, area="lower_back")

    pushed = await client.post(
        f"{API}/sync/push",
        headers=headers,
        json={"pain_areas": [record]},
    )
    assert pushed.status_code == 200, pushed.text

    user = await session.scalar(select(User).where(User.identifier == tokens["identifier"]))
    assert user is not None
    row = await session.scalar(
        select(PainArea).where(PainArea.user_id == user.id, PainArea.client_id == uuid.UUID(client_id))
    )
    assert row is not None
    assert decrypt_area(row) == "lower_back"
    assert row.encryption_key_id

    pulled = await client.get(f"{API}/sync/pull", headers=headers)
    assert pulled.status_code == 200
    items = [p for p in pulled.json()["pain_areas"] if p["client_id"] == client_id]
    assert len(items) == 1
    pulled_row = items[0]
    assert "area" not in pulled_row
    assert pulled_row["encryption_key_id"] == row.encryption_key_id
    blob = base64.b64decode(pulled_row["area_ciphertext"])
    decrypted = decrypt_json(
        blob,
        pulled_row["encryption_key_id"],
        aad=pain_areas_aad(user.id, row.id),
    )
    assert decrypted == {"area": "lower_back"}


async def test_checkin_sync_includes_pain_reported(client) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED, weekdays=[1, 3, 5])
    headers = _headers(tokens)
    client_id = str(uuid.uuid4())
    day = datetime.now(UTC).date().isoformat()
    now = iso_now()

    push = await client.post(
        f"{API}/sync/push",
        headers=headers,
        json={
            "daily_checkins": [
                {
                    "client_id": client_id,
                    "date": day,
                    "energy": 7,
                    "mood": 7,
                    "soreness": 3,
                    "pain_reported": True,
                    "updated_at": now,
                }
            ]
        },
    )
    assert push.status_code == 200, push.text

    pull = await client.get(f"{API}/sync/pull", headers=headers)
    assert pull.status_code == 200
    rows = [c for c in pull.json()["daily_checkins"] if c["client_id"] == client_id]
    assert rows[0]["pain_reported"] is True


async def test_export_includes_decrypted_pain_areas(client) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED, weekdays=[1, 3, 5])
    headers = _headers(tokens)
    secret_area = "shoulder"
    await client.post(
        f"{API}/sync/push",
        headers=headers,
        json={"pain_areas": [_pain_push_record(area=secret_area)]},
    )

    exported = await client.get(f"{API}/account/export", headers=headers)
    assert exported.status_code == 200
    body = exported.json()
    assert body["pain_areas"]
    assert any(item["area"] == secret_area for item in body["pain_areas"])


async def test_active_limited_user_can_sync_pain(client) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_LIMITED_Q5, weekdays=None)
    headers = _headers(tokens)
    push = await client.post(
        f"{API}/sync/push",
        headers=headers,
        json={"pain_areas": [_pain_push_record(area="knee")]},
    )
    assert push.status_code == 200, push.text


async def test_notification_preferences_slice_c_fields(client) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED, weekdays=[1, 3, 5])
    headers = _headers(tokens)

    current = await client.get(f"{API}/notifications/preferences", headers=headers)
    assert current.status_code == 200
    defaults = current.json()
    assert defaults["session_reminder_enabled"] is True
    assert defaults["food_reminder_enabled"] is False
    assert defaults["proposal_ready_enabled"] is True
    assert defaults["red_band_alert_enabled"] is True
    assert defaults["green_band_alert_enabled"] is True

    updated = await client.put(
        f"{API}/notifications/preferences",
        headers=headers,
        json={
            "session_reminder_enabled": False,
            "food_reminder_enabled": True,
            "proposal_ready_enabled": False,
            "red_band_alert_enabled": False,
            "green_band_alert_enabled": False,
        },
    )
    assert updated.status_code == 200
    body = updated.json()
    assert body["session_reminder_enabled"] is False
    assert body["food_reminder_enabled"] is True
    assert body["proposal_ready_enabled"] is False
    assert body["red_band_alert_enabled"] is False
    assert body["green_band_alert_enabled"] is False


async def test_pain_push_does_not_log_plaintext_area(client, monkeypatch: pytest.MonkeyPatch) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED, weekdays=[1, 3, 5])
    headers = _headers(tokens)
    secret = "UNIQUE_PAIN_AREA_PLAINTEXT_XYZ"
    captured: list[tuple] = []

    def fake_log(*args, **kwargs) -> None:
        captured.append((args, kwargs))

    mock_logger = MagicMock()
    mock_logger.bind.return_value = mock_logger
    mock_logger.info.side_effect = fake_log
    mock_logger.warning.side_effect = fake_log
    mock_logger.error.side_effect = fake_log
    mock_logger.debug.side_effect = fake_log

    monkeypatch.setattr(structlog, "get_logger", lambda *_a, **_k: mock_logger)

    response = await client.post(
        f"{API}/sync/push",
        headers=headers,
        json={"pain_areas": [_pain_push_record(area=secret)]},
    )
    assert response.status_code == 200, response.text
    blob = str(captured)
    assert secret not in blob


def test_pain_areas_aad_format() -> None:
    uid = uuid.uuid4()
    rid = uuid.uuid4()
    assert pain_areas_aad(uid, rid) == f"pain_areas:{uid}:{rid}".encode()


def test_encrypt_area_uses_test_provider() -> None:
    provider = DictProvider("k1", {"k1": __import__("os").urandom(32)})
    set_default_key_provider(provider)
    row_id = uuid.uuid4()
    user_id = uuid.uuid4()
    blob, key_id = encrypt_area(user_id=user_id, row_id=row_id, area="knee")
    assert key_id == "k1"
    payload = decrypt_json(blob, key_id, aad=pain_areas_aad(user_id, row_id), provider=provider)
    assert payload == {"area": "knee"}
    set_default_key_provider(None)
