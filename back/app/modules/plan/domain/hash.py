"""Canonical SHA-256 for plan inputs and Plan objects.

Agent 12 must use the same serialize function so `inputs_hash` / `output_hash` match:

    json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=False)

then SHA-256 over the UTF-8 bytes, hex digest.

`sort_keys=True` is recursive (every object). Arrays keep their given order.
Booleans/null follow JSON (`true`/`false`/`null`). Integers stay integers.

`inputs_hash` covers generation inputs **without** volatile fields (`starts_on`,
activity `id`). `output_hash` covers the Plan object from `generate_plan`
(no row ids, no dates — those exist only at persist time).
"""

from __future__ import annotations

import hashlib
import json
from collections.abc import Mapping
from typing import Any

CANONICAL_DUMP_KWARGS: dict[str, Any] = {
    "sort_keys": True,
    "separators": (",", ":"),
    "ensure_ascii": False,
}

def canonical_dumps(value: object) -> str:
    """JSON with sorted keys, no extra whitespace, UTF-8 (ensure_ascii=False)."""
    return json.dumps(value, **CANONICAL_DUMP_KWARGS)


def sha256_canonical(value: object) -> str:
    return hashlib.sha256(canonical_dumps(value).encode("utf-8")).hexdigest()


def inputs_for_hash(inputs: Mapping[str, Any]) -> dict[str, Any]:
    """Stable inputs object: no `starts_on`, no activity ids."""
    activities: list[dict[str, Any]] = []
    for item in inputs.get("recurring_activities") or []:
        activities.append(
            {
                "effort": item["effort"],
                "kind": item["kind"],
                "minutes": item["minutes"],
                "weekdays": list(item["weekdays"]),
            }
        )
    return {
        "days_per_week": inputs["days_per_week"],
        "effective_screening_status": inputs["effective_screening_status"],
        "equipment": inputs["equipment"],
        "goal": inputs["goal"],
        "recurring_activities": activities,
        "session_minutes": inputs["session_minutes"],
        "training_status": inputs["training_status"],
        "training_weekdays": list(inputs["training_weekdays"]),
    }


def inputs_hash(inputs: Mapping[str, Any]) -> str:
    return sha256_canonical(inputs_for_hash(inputs))


def output_hash(plan: Mapping[str, Any]) -> str:
    return sha256_canonical(plan)
