"""Load nutrition anchor rulesets."""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path
from typing import Any, cast


def _anchors_path(version: str) -> Path:
    name = "anchors.v2.json" if version == "v2" else "anchors.v1.json"
    return Path(__file__).resolve().parents[4] / "rulesets" / "nutrition" / name


@lru_cache(maxsize=2)
def load_anchors_ruleset(version: str = "v2") -> dict[str, Any]:
    return cast(dict[str, Any], json.loads(_anchors_path(version).read_text(encoding="utf-8")))