"""Load `rulesets/nutrition/anchors.v1.json`."""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path
from typing import Any


def _anchors_path() -> Path:
    return Path(__file__).resolve().parents[4] / "rulesets" / "nutrition" / "anchors.v1.json"


@lru_cache(maxsize=1)
def load_anchors_ruleset() -> dict[str, Any]:
    return json.loads(_anchors_path().read_text(encoding="utf-8"))
