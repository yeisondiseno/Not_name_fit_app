"""Allowlisted `training_plans.inputs_snapshot` (BSEC-B-003).

Never persist client JSONB verbatim. Keys match the hash/store contract.
"""

from __future__ import annotations

from collections.abc import Mapping
from datetime import date
from typing import Any

SNAPSHOT_KEYS: frozenset[str] = frozenset(
    {
        "days_per_week",
        "effective_screening_status",
        "equipment",
        "goal",
        "recurring_activities",
        "session_minutes",
        "training_status",
        "training_weekdays",
        "starts_on",
    }
)
ACTIVITY_KEYS: frozenset[str] = frozenset({"kind", "weekdays", "minutes", "effort", "id"})


def _allowlist_activity(item: Mapping[str, Any]) -> dict[str, Any]:
    out: dict[str, Any] = {}
    for key in ("kind", "weekdays", "minutes", "effort", "id"):
        if key in item and item[key] is not None:
            value = item[key]
            out[key] = list(value) if key == "weekdays" else value
    return out


def allowlist_inputs_snapshot(raw: Mapping[str, Any] | None) -> dict[str, Any]:
    """Drop PAR-Q answers, identifier, anthropometrics, and any other extra key."""
    src = dict(raw or {})
    out: dict[str, Any] = {}
    for key in SNAPSHOT_KEYS:
        if key not in src or src[key] is None:
            continue
        if key == "recurring_activities":
            items = src[key] or []
            out[key] = [_allowlist_activity(item) for item in items if isinstance(item, Mapping)]
        elif key == "training_weekdays":
            out[key] = list(src[key])
        else:
            out[key] = src[key]
    return out


def snapshot_for_store(inputs: Mapping[str, Any], starts_on: date) -> dict[str, Any]:
    """Persist-time snapshot used by onboarding complete and sync."""
    payload = allowlist_inputs_snapshot(inputs)
    payload["starts_on"] = starts_on.isoformat()
    return payload
