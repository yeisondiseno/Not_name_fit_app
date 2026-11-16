"""Onboarding v3 minimal flow (TRD §7.13, Slice 1)."""

from __future__ import annotations

import json
from datetime import UTC, datetime, timedelta

import pytest

from tests.helpers import bearer, patch_onboarding, post_consent, start_and_verify


@pytest.fixture()
def v3_flags(monkeypatch: pytest.MonkeyPatch) -> None:
    from app.config import get_settings

    settings = get_settings()
    merged = dict(settings.feature_flags)
    merged["v3_onboarding_minimal"] = True
    monkeypatch.setattr(settings, "feature_flags", merged)


async def _consent(client, tokens) -> None:
    response = await post_consent(client, tokens)
    assert response.status_code == 200, response.text
    body = response.json()
    assert body["onboarding"]["flow_version"] == "v3"
    assert body["onboarding"]["variant"] == "v3"


def _adult_birth_date() -> str:
    today = datetime.now(UTC).date()
    adult = today.replace(year=today.year - 25)
    return adult.isoformat()


def _minor_birth_date() -> str:
    today = datetime.now(UTC).date()
    minor = today - timedelta(days=365 * 10)
    return minor.isoformat()


async def test_v3_patch_without_consent_is_409(client, v3_flags) -> None:
    tokens = await start_and_verify(client)
    response = await patch_onboarding(
        client,
        tokens,
        1,
        {
            "sex": "female",
            "birth_date": _adult_birth_date(),
            "weight": {"value": 68.0, "unit": "kg"},
            "height": {"value": 170.0, "unit": "cm"},
            "unit_system": "metric",
        },
    )
    assert response.status_code == 409
    assert response.json()["detail"]["code"] == "consent_required"


async def test_v3_adult_completes_on_about_you(client, v3_flags) -> None:
    tokens = await start_and_verify(client)
    await _consent(client, tokens)
    response = await patch_onboarding(
        client,
        tokens,
        1,
        {
            "sex": "female",
            "birth_date": _adult_birth_date(),
            "weight": {"value": 68.0, "unit": "kg"},
            "height": {"value": 170.0, "unit": "cm"},
            "unit_system": "metric",
            "device_region": "CO",
        },
    )
    assert response.status_code == 200, response.text
    body = response.json()
    assert body["onboarding"]["completed_at"] is not None
    assert body["account_state"] == "active"
    assert "birth_date" not in json.dumps(body)
    prof = body["profile"]
    assert prof["weight"]["unit"] == "kg"
    assert prof["unit_system"] == "metric"


async def test_v3_minor_only_blocked_at(client, v3_flags) -> None:
    tokens = await start_and_verify(client)
    await _consent(client, tokens)
    response = await patch_onboarding(
        client,
        tokens,
        1,
        {
            "sex": "female",
            "birth_date": _minor_birth_date(),
            "weight": {"value": 68.0, "unit": "kg"},
            "height": {"value": 170.0, "unit": "cm"},
            "unit_system": "metric",
        },
    )
    assert response.status_code == 200
    assert response.json()["account_state"] == "blocked"
    assert "birth_date" not in json.dumps(response.json())