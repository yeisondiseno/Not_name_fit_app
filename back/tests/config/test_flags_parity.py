"""Backend and client default flags must stay identical (TRD §11.3)."""

from __future__ import annotations

import json
import re
from pathlib import Path

from app.modules.config.flags import DEFAULT_FLAGS, FLAGS_VERSION

REPO_ROOT = Path(__file__).resolve().parents[3]
FRONT_DEFAULTS = REPO_ROOT / "front" / "src" / "flags" / "defaults.ts"


def _parse_front_defaults() -> tuple[str, dict[str, bool]]:
    text = FRONT_DEFAULTS.read_text(encoding="utf-8")
    version_match = re.search(r'FLAGS_VERSION\s*=\s*"([^"]+)"', text)
    assert version_match, "FLAGS_VERSION missing in front defaults"
    block_match = re.search(
        r"export const DEFAULT_FLAGS\s*=\s*\{([^}]+)\}\s*as const",
        text,
        re.DOTALL,
    )
    assert block_match, "DEFAULT_FLAGS block missing"
    flags: dict[str, bool] = {}
    for line in block_match.group(1).splitlines():
        line = line.strip().rstrip(",")
        if not line or line.startswith("//"):
            continue
        key, _, val = line.partition(":")
        flags[key.strip()] = val.strip() == "true"
    return version_match.group(1), flags


def test_flags_version_parity() -> None:
    front_version, _ = _parse_front_defaults()
    assert FLAGS_VERSION == front_version


def test_flags_defaults_parity() -> None:
    _, front_flags = _parse_front_defaults()
    assert front_flags == dict(DEFAULT_FLAGS)