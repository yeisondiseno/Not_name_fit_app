"""Slice 4 — per-set validation and sync guards."""

from __future__ import annotations

import uuid

import pytest

from app.modules.logs.set_logs import parse_set_payload, recompute_outcome
from app.shared.errors import UnprocessableError
from tests.helpers import API, PARQ_CLEARED, bearer, iso_now, walk_onboarding


def test_legacy_set_record_skips_v3_shape() -> None:
    row = parse_set_payload(
        {"exercise_id": "squat", "set_index": 0, "load_kg": 60.0, "reps": 8}
    )
    assert row["legacy"] is True


def test_v3_done_requires_reps_xor_seconds() -> None:
    with pytest.raises(UnprocessableError):
        parse_set_payload(
            {
                "set_type": "working",
                "state": "done",
                "reps": 8,
                "seconds": 30,
            }
        )


def test_v3_rir_range() -> None:
    with pytest.raises(UnprocessableError):
        parse_set_payload({"state": "done", "reps": 5, "rir": 9})


def test_recompute_partial_below_sixty_percent() -> None:
    out = recompute_outcome(
        client_outcome="done",
        sets_planned=10,
        working_total=10,
        working_done=5,
    )
    assert out is not None
    assert out.value == "partial"


def test_recompute_keeps_done_at_threshold() -> None:
    out = recompute_outcome(
        client_outcome="done",
        sets_planned=10,
        working_total=10,
        working_done=6,
    )
    assert out is not None
    assert out.value == "done"


@pytest.fixture()
def strength_writes_without_setup(monkeypatch: pytest.MonkeyPatch) -> None:
    from app.config import get_settings

    settings = get_settings()
    merged = dict(settings.feature_flags)
    merged["v3_training_setup"] = False
    monkeypatch.setattr(settings, "feature_flags", merged)


async def test_sync_push_rejects_orphan_set_row(client, strength_writes_without_setup) -> None:
    tokens = await walk_onboarding(client, answers=PARQ_CLEARED)
    headers = bearer(tokens["access_token"])
    now = iso_now()

    push = await client.post(
        f"{API}/sync/push",
        headers=headers,
        json={
            "exercise_logs": [
                {
                    "client_id": str(uuid.uuid4()),
                    "workout_log_client_id": str(uuid.uuid4()),
                    "exercise_id": "squat",
                    "set_index": 0,
                    "load_kg": 60.0,
                    "reps": 8,
                    "updated_at": now,
                }
            ]
        },
    )
    assert push.status_code == 422
    detail = push.json()["detail"]
    assert isinstance(detail, dict) and detail.get("code") == "workout_log_missing"