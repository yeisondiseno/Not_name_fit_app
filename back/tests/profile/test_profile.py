"""Profile v2 and recurring activities (TRD §7.5–§7.6, §12.1)."""

from __future__ import annotations

import pytest

from tests.helpers import (
    API,
    PARQ_CLEARED,
    activity_item,
    bearer,
    start_and_verify,
    walk_onboarding,
)

pytestmark = pytest.mark.usefixtures("v2_onboarding")


async def test_patch_before_completion_is_409(client) -> None:
    tokens = await start_and_verify(client)
    response = await client.patch(
        f"{API}/profile",
        headers=bearer(tokens["access_token"]),
        json={"goal": "health"},
    )
    assert response.status_code == 409
    assert response.json()["detail"]["code"] == "onboarding_incomplete"


async def test_v1_put_alias_still_works(client) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED, weekdays=[1, 3, 5])
    response = await client.put(
        f"{API}/profile",
        headers=bearer(tokens["access_token"]),
        json={
            "goal": "performance",
            "training_days_per_week": 4,
            "target_sleep_hours": 8.0,
            "locale": "en",
            "country": "MX",
        },
    )
    assert response.status_code == 200, response.text
    body = response.json()
    assert body["goal"] == "performance"
    assert body["days_per_week"] == 4
    assert body["training_days_per_week"] == 4
    assert body["target_sleep_hours"] == 8.0
    assert body["locale"] == "en"
    assert body["country"] == "MX"


async def test_other_activities_derived_from_recurring(client) -> None:
    activity = activity_item(kind="running")
    tokens = await walk_onboarding(
        client, answers=PARQ_CLEARED, weekdays=[1, 3, 5], activities=[activity]
    )
    response = await client.get(f"{API}/profile", headers=bearer(tokens["access_token"]))
    assert response.status_code == 200
    assert response.headers.get("cache-control") == "no-store"
    assert "running" in response.json()["other_activities"]


async def test_recurring_activity_of_another_user_is_404(client) -> None:
    owner_activity = activity_item(kind="team_sport")
    owner = await walk_onboarding(
        client,
        answers=PARQ_CLEARED,
        weekdays=[1, 3, 5],
        activities=[owner_activity],
    )
    listed = await client.get(
        f"{API}/recurring-activities", headers=bearer(owner["access_token"])
    )
    assert listed.status_code == 200
    items = listed.json()["items"]
    assert items
    foreign_id = items[0]["id"]

    other = await walk_onboarding(client, answers=PARQ_CLEARED, weekdays=[1, 3, 5])
    patched = await client.patch(
        f"{API}/recurring-activities/{foreign_id}",
        headers=bearer(other["access_token"]),
        json={"minutes": 30},
    )
    assert patched.status_code == 404
    deleted = await client.delete(
        f"{API}/recurring-activities/{foreign_id}",
        headers=bearer(other["access_token"]),
    )
    assert deleted.status_code == 404
