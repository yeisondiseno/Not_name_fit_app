"""Equipment inventory API (TRD §7.16)."""

from __future__ import annotations

import uuid

import pytest

from app.modules.inventory.domain.documents import validate_inventory_document
from tests.helpers import API, auth_client_headers, iso_now, post_consent, start_and_verify
from tests.onboarding.test_v3 import _adult_birth_date  # noqa: PLC2701


@pytest.fixture()
def slice2_flags(monkeypatch: pytest.MonkeyPatch) -> None:
    from app.config import get_settings

    settings = get_settings()
    merged = dict(settings.feature_flags)
    merged["v3_onboarding_minimal"] = True
    monkeypatch.setattr(settings, "feature_flags", merged)


def test_validate_inventory_sorts_weights() -> None:
    raw = {
        "schema": "equipment_inventory.v1",
        "bodyweight": True,
        "bands": ["heavy", "light"],
        "dumbbells": {
            "weights": [{"v": 15.0, "u": "kg"}, {"v": 10.0, "u": "kg"}, {"v": 15.0, "u": "kg"}],
            "pairs": True,
        },
        "kettlebells": None,
        "barbell": None,
        "bench": False,
        "pull_up_bar": False,
        "chair_or_step": True,
        "sturdy_table": False,
    }
    doc = validate_inventory_document(raw)
    assert doc["dumbbells"]["weights"] == [{"v": 10.0, "u": "kg"}, {"v": 15.0, "u": "kg"}]
    assert doc["bands"] == ["heavy", "light"]


async def test_inventory_revision_conflict(client, slice2_flags) -> None:
    tokens = await start_and_verify(client)
    await post_consent(client, tokens)
    await client.patch(
        f"{API}/onboarding",
        headers=auth_client_headers(tokens),
        json={
            "screen": 1,
            "values": {
                "sex": "female",
                "birth_date": _adult_birth_date(),
                "weight": {"value": 68.0, "unit": "kg"},
                "height": {"value": 170.0, "unit": "cm"},
                "unit_system": "metric",
            },
            "client_updated_at": iso_now(),
        },
    )
    headers = auth_client_headers(tokens)
    body = {
        "client_id": str(uuid.uuid4()),
        "base_revision": 0,
        "place": "gym",
    }
    first = await client.put(f"{API}/equipment-inventory", headers=headers, json=body)
    assert first.status_code == 200, first.text
    stale = await client.put(
        f"{API}/equipment-inventory",
        headers=headers,
        json={**body, "client_id": str(uuid.uuid4()), "base_revision": 0},
    )
    assert stale.status_code == 409
    assert stale.json()["detail"]["code"] == "revision_conflict"