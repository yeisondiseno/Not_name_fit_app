"""Load plan template rulesets (v1 default; v2 for Slice 2+ training setup)."""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path
from typing import Any, Literal

TemplateVersion = Literal["plan_templates.v1", "plan_templates.v2"]


def _templates_path(version: TemplateVersion) -> Path:
    root = Path(__file__).resolve().parents[4] / "rulesets" / "plan"
    name = "plan_templates.v1.json" if version == "plan_templates.v1" else "plan_templates.v2.json"
    return root / name


@lru_cache(maxsize=2)
def load_plan_templates(version: TemplateVersion = "plan_templates.v1") -> dict[str, Any]:
    payload: dict[str, Any] = json.loads(_templates_path(version).read_text(encoding="utf-8"))
    return payload
