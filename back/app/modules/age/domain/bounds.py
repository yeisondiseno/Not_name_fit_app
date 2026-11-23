"""Approximate age bounds from `rulesets/age/age_bounds.v1.json` (TRD §6.9.1).

Twin of `front/src/units/ageBounds.ts`; parity via `rulesets/age/fixtures/`.
"""

from __future__ import annotations

import json
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any

RULESET_VERSION = "age_bounds.v1"
RULESET_PATH = Path(__file__).resolve().parents[5] / "rulesets" / "age" / "age_bounds.v1.json"


@dataclass(frozen=True, slots=True)
class AgeBoundsOutcome:
    age_min: int
    age_max: int
    p1_show: bool
    over45_prompt: bool


@dataclass(frozen=True, slots=True)
class AgeBoundsRuleset:
    version: str
    p1_show_if_age_min_lte: int
    over45_prompt_if_age_max_gte: int


@lru_cache
def load_ruleset() -> AgeBoundsRuleset:
    raw: dict[str, Any] = json.loads(RULESET_PATH.read_text(encoding="utf-8"))
    if raw["version"] != RULESET_VERSION:
        raise ValueError(f"Unsupported age_bounds ruleset {raw['version']}")
    th = raw["thresholds"]
    return AgeBoundsRuleset(
        version=raw["version"],
        p1_show_if_age_min_lte=int(th["p1_show_if_age_min_lte"]),
        over45_prompt_if_age_max_gte=int(th["over45_prompt_if_age_max_gte"]),
    )


def evaluate_age_bounds(birth_year: int, reference_year: int) -> AgeBoundsOutcome:
    age_min = reference_year - birth_year - 1
    age_max = reference_year - birth_year
    rs = load_ruleset()
    return AgeBoundsOutcome(
        age_min=age_min,
        age_max=age_max,
        p1_show=age_min <= rs.p1_show_if_age_min_lte,
        over45_prompt=age_max >= rs.over45_prompt_if_age_max_gte,
    )