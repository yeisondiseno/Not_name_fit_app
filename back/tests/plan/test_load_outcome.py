"""Skipped/replaced workouts must not count toward recovery load (TRD §13.1)."""

from __future__ import annotations

import json
from pathlib import Path

from app.modules.recovery.domain.interpreter import compute_score

RULESET = json.loads(
    (Path(__file__).resolve().parents[3] / "rulesets" / "recovery_ruleset.json").read_text(
        encoding="utf-8"
    )
)


def _base_inputs() -> dict:
    return {
        "date": "2026-07-28",
        "locale": "es",
        "baseline": {"target_sleep_hours": 8, "training_days_per_week": 4},
        "sleep": {"hours": 8, "quality": 5},
        "checkin": {"energy": 5, "mood": 5, "soreness": 1},
        "nutrition": {"adherence": 3, "hydration": True},
    }


def test_skipped_and_replaced_match_empty_load() -> None:
    empty = compute_score({**_base_inputs(), "workouts": []}, RULESET)
    skipped = compute_score(
        {
            **_base_inputs(),
            "workouts": [
                {
                    "date": "2026-07-28",
                    "duration_min": 90,
                    "rpe": 9,
                    "outcome": "skipped",
                    "source": "plan",
                },
                {
                    "date": "2026-07-27",
                    "duration_min": 60,
                    "rpe": 8,
                    "outcome": "replaced",
                    "source": "free",
                },
            ],
        },
        RULESET,
    )
    assert skipped["factors"]["load"] == empty["factors"]["load"]
    assert skipped["value"] == empty["value"]


def test_done_outcome_counts_like_legacy_row() -> None:
    payload = {
        "date": "2026-07-28",
        "duration_min": 45,
        "rpe": 8,
    }
    legacy = compute_score({**_base_inputs(), "workouts": [payload]}, RULESET)
    done = compute_score(
        {**_base_inputs(), "workouts": [{**payload, "outcome": "done", "source": "plan"}]},
        RULESET,
    )
    adjusted = compute_score(
        {**_base_inputs(), "workouts": [{**payload, "outcome": "adjusted"}]},
        RULESET,
    )
    assert done["factors"]["load"] == legacy["factors"]["load"]
    assert adjusted["factors"]["load"] == legacy["factors"]["load"]
    assert done["value"] != compute_score({**_base_inputs(), "workouts": []}, RULESET)["value"]
