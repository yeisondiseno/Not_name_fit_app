"""Canonical hash contract Agent 12 must match."""

from __future__ import annotations

from app.modules.plan.domain.hash import canonical_dumps, inputs_hash, sha256_canonical


def test_canonical_dumps_sorted_keys_no_spaces() -> None:
    dumped = canonical_dumps({"b": 1, "a": {"d": True, "c": None}})
    assert dumped == '{"a":{"c":null,"d":true},"b":1}'


def test_inputs_hash_ignores_starts_on_and_activity_id() -> None:
    base = {
        "goal": "health",
        "training_status": "novice",
        "days_per_week": 3,
        "session_minutes": 60,
        "equipment": "full_gym",
        "training_weekdays": [1, 3, 5],
        "recurring_activities": [
            {"kind": "team_sport", "weekdays": [4], "minutes": 90, "effort": "hard"}
        ],
        "effective_screening_status": "cleared",
    }
    with_volatile = {
        **base,
        "starts_on": "2026-11-03",
        "recurring_activities": [
            {
                "kind": "team_sport",
                "weekdays": [4],
                "minutes": 90,
                "effort": "hard",
                "id": "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
            }
        ],
    }
    assert inputs_hash(base) == inputs_hash(with_volatile)
    assert len(sha256_canonical(base)) == 64
