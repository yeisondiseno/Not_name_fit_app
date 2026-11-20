"""Device region → copy keys and unit defaults (`rulesets/safety/region_config.v1.json`).

Twin of `front/src/units/region.ts`; parity via `rulesets/safety/fixtures/`.
"""

from __future__ import annotations

import json
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any, Literal, cast

RULESET_VERSION = "region_config.v1"
RULESET_PATH = Path(__file__).resolve().parents[5] / "rulesets" / "safety" / "region_config.v1.json"

UnitSystem = Literal["imperial", "metric"]


@dataclass(frozen=True, slots=True)
class RegionConfig:
    region_key: str
    unit_system_default: UnitSystem
    food_example_set: str
    emergency_key: str
    crisis_key: str
    copy_verified: bool


@lru_cache
def _raw_ruleset() -> dict[str, Any]:
    raw = cast(dict[str, Any], json.loads(RULESET_PATH.read_text(encoding="utf-8")))
    if raw["version"] != RULESET_VERSION:
        raise ValueError(f"Unsupported region_config ruleset {raw['version']}")
    return raw


def normalize_region(device_region: str | None) -> str:
    if not device_region:
        return "default"
    upper = device_region.strip().upper()
    regions = _raw_ruleset()["regions"]
    if upper in regions:
        return upper
    return "default"


def resolve_region(device_region: str | None) -> RegionConfig:
    key = normalize_region(device_region)
    raw = _raw_ruleset()
    entry = raw["regions"][key]
    emergency_key = entry["emergency_key"]
    crisis_key = entry["crisis_key"]
    if not entry.get("copy_verified", False):
        fb = raw["unverified_fallback"]
        emergency_key = fb["emergency_key"]
        crisis_key = fb["crisis_key"]
    return RegionConfig(
        region_key=key,
        unit_system_default=entry["unit_system_default"],
        food_example_set=entry["food_example_set"],
        emergency_key=emergency_key,
        crisis_key=crisis_key,
        copy_verified=bool(entry.get("copy_verified", False)),
    )