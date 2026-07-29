from __future__ import annotations

import json
from pathlib import Path

import pytest

from app.modules.recovery.domain.interpreter import compute_score

REPO_ROOT = Path(__file__).resolve().parents[3]
RULESET_PATH = REPO_ROOT / "rulesets" / "recovery_ruleset.json"
FIXTURES_DIR = REPO_ROOT / "rulesets" / "fixtures"


def _load_ruleset() -> dict:
    return json.loads(RULESET_PATH.read_text(encoding="utf-8"))


def _fixture_paths() -> list[Path]:
    return sorted(FIXTURES_DIR.glob("*.json"))


@pytest.mark.parametrize("fixture_path", _fixture_paths(), ids=lambda p: p.stem)
def test_parity_fixture(fixture_path: Path) -> None:
    ruleset = _load_ruleset()
    fixture = json.loads(fixture_path.read_text(encoding="utf-8"))
    assert fixture["ruleset_version"] == ruleset["version"]

    actual = compute_score(fixture["inputs"], ruleset)
    expected = fixture["expected"]

    assert actual["value"] == expected["value"]
    assert actual["band"] == expected["band"]
    assert actual["confidence"] == expected["confidence"]
    assert actual["factors"] == expected["factors"]
    assert actual["ruleset_version"] == ruleset["version"]


def test_fixtures_exist() -> None:
    assert RULESET_PATH.is_file()
    assert len(_fixture_paths()) >= 4
