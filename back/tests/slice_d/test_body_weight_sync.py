"""Slice D — body_weight_logs sync push/pull."""

from __future__ import annotations

import uuid

from tests.helpers import API, PARQ_CLEARED, bearer, iso_now, walk_onboarding


async def test_body_weight_push_pull(client) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED)
    headers = bearer(tokens["access_token"])
    client_id = str(uuid.uuid4())
    measured_on = "2026-10-20"
    now = iso_now()

    push = await client.post(
        f"{API}/sync/push",
        headers=headers,
        json={
            "body_weight_logs": [
                {
                    "client_id": client_id,
                    "measured_on": measured_on,
                    "weight_kg": 72.5,
                    "updated_at": now,
                }
            ]
        },
    )
    assert push.status_code == 200

    pull = await client.get(f"{API}/sync/pull", headers=headers)
    assert pull.status_code == 200
    rows = pull.json()["body_weight_logs"]
    assert any(item["client_id"] == client_id and item["weight_kg"] == 72.5 for item in rows)
