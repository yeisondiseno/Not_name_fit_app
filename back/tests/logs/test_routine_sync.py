"""Slice 3 — walk / complementary / rest sync push and pull."""

from __future__ import annotations

import uuid
from datetime import date

from tests.helpers import API, PARQ_CLEARED, bearer, iso_now, walk_onboarding


def _today() -> str:
    return date.today().isoformat()


async def test_walk_log_push_pull(client) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED)
    headers = bearer(tokens["access_token"])
    client_id = str(uuid.uuid4())
    day = _today()
    now = iso_now()

    push = await client.post(
        f"{API}/sync/push",
        headers=headers,
        json={
            "walk_logs": [
                {
                    "client_id": client_id,
                    "date": day,
                    "state": "done",
                    "input_mode": "minutes",
                    "minutes": 25,
                    "level_applied": 2,
                    "updated_at": now,
                }
            ]
        },
    )
    assert push.status_code == 200

    pull = await client.get(f"{API}/sync/pull", headers=headers)
    assert pull.status_code == 200
    rows = pull.json()["walk_logs"]
    assert any(
        item["client_id"] == client_id and item["minutes"] == 25 and item["level_applied"] == 2
        for item in rows
    )


async def test_walk_push_rejects_invalid_minutes(client) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED)
    headers = bearer(tokens["access_token"])
    now = iso_now()

    push = await client.post(
        f"{API}/sync/push",
        headers=headers,
        json={
            "walk_logs": [
                {
                    "client_id": str(uuid.uuid4()),
                    "date": _today(),
                    "state": "done",
                    "input_mode": "minutes",
                    "minutes": 900,
                    "level_applied": 2,
                    "updated_at": now,
                }
            ]
        },
    )
    assert push.status_code == 422


async def test_rest_log_push_pull(client) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED)
    headers = bearer(tokens["access_token"])
    client_id = str(uuid.uuid4())
    day = _today()
    now = iso_now()

    push = await client.post(
        f"{API}/sync/push",
        headers=headers,
        json={
            "rest_logs": [{"client_id": client_id, "date": day, "updated_at": now}]
        },
    )
    assert push.status_code == 200

    pull = await client.get(f"{API}/sync/pull", headers=headers)
    assert pull.status_code == 200
    rows = pull.json()["rest_logs"]
    assert any(item["client_id"] == client_id and item["date"] == day for item in rows)


async def test_sync_push_ignores_unknown_keys_only_after_model(client) -> None:
    """Regression: walk_logs must not be stripped by SyncPushRequest (Slice 3)."""
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED)
    headers = bearer(tokens["access_token"])
    client_id = str(uuid.uuid4())
    now = iso_now()

    push = await client.post(
        f"{API}/sync/push",
        headers=headers,
        json={
            "walk_logs": [
                {
                    "client_id": client_id,
                    "date": _today(),
                    "state": "skipped",
                    "updated_at": now,
                }
            ],
            "not_a_sync_table": [{"oops": True}],
        },
    )
    assert push.status_code == 200

    pull = await client.get(f"{API}/sync/pull", headers=headers)
    skipped = [r for r in pull.json()["walk_logs"] if r["client_id"] == client_id]
    assert len(skipped) == 1
    assert skipped[0]["state"] == "skipped"