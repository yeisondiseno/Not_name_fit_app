"""Load `rulesets/plan/plan_templates.v1.json`."""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path
from typing import Any


def _templates_path() -> Path:
    return Path(__file__).resolve().parents[4] / "rulesets" / "plan" / "plan_templates.v1.json"


@lru_cache(maxsize=1)
def load_plan_templates() -> dict[str, Any]:
    payload: dict[str, Any] = json.loads(_templates_path().read_text(encoding="utf-8"))
    return payload
