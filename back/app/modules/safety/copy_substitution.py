"""Substitute coach safety tokens using region_config + safety_copy.v1."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from app.modules.safety.domain.region_config import resolve_region

RULESET_PATH = Path(__file__).resolve().parents[4] / "rulesets" / "safety" / "safety_copy.v1.json"

_CACHE: dict[str, Any] | None = None


def _ruleset() -> dict[str, Any]:
    global _CACHE
    if _CACHE is None:
        raw = json.loads(RULESET_PATH.read_text(encoding="utf-8"))
        if raw.get("version") != "safety_copy.v1":
            raise ValueError(f"Unsupported safety copy ruleset {raw.get('version')}")
        _CACHE = raw
    return _CACHE


def _locale(lang: str) -> str:
    return "en" if lang.startswith("en") else "es"


def lookup_copy(locale: str, full_key: str) -> str:
    lang = _locale(locale)
    table = _ruleset()["locales"][lang]
    short = full_key.removeprefix("safety.")
    text = table.get(short)
    if text is None:
        raise KeyError(f"Missing safety copy for {full_key} ({lang})")
    return str(text)


def substitute_safety_tokens(text: str, locale: str, region_code: str | None) -> str:
    region = resolve_region(region_code)
    emergency = lookup_copy(locale, region.emergency_key)
    crisis = lookup_copy(locale, region.crisis_key)
    out = text.replace("[[emergency_number]]", emergency).replace("[[crisis_number]]", crisis)
    return out