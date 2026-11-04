"""Parity: proposal diff fixtures → validate_diff_document."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from app.modules.proposals.domain.validate import validate_diff_document

REPO_ROOT = Path(__file__).resolve().parents[3]
FIXTURES_DIR = REPO_ROOT / "rulesets" / "proposals" / "fixtures"


def _fixture_paths() -> list[Path]:
    return sorted(FIXTURES_DIR.glob("*.json"))


@pytest.mark.parametrize("path", _fixture_paths(), ids=lambda p: p.name)
def test_diff_fixture_validation(path: Path) -> None:
    fixture = json.loads(path.read_text(encoding="utf-8"))
    result = validate_diff_document(fixture["document"])
    assert result["valid"] is fixture["expected"]["valid"]
