"""Parity: every screening fixture → expected status, flagged ids, obstetric flag."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from app.modules.screening.domain.rules import (
    InvalidAnswersError,
    derive_outcome,
    load_questionnaire,
)

REPO_ROOT = Path(__file__).resolve().parents[3]
FIXTURES_DIR = REPO_ROOT / "rulesets" / "screening" / "fixtures"


def _fixture_paths() -> list[Path]:
    return sorted(FIXTURES_DIR.glob("*.json"))


@pytest.mark.parametrize("fixture_path", _fixture_paths(), ids=lambda p: p.stem)
def test_screening_fixture(fixture_path: Path) -> None:
    fixture = json.loads(fixture_path.read_text(encoding="utf-8"))
    questionnaire = load_questionnaire(fixture["questionnaire_version"])
    expected = fixture["expected"]
    if "error" in expected:
        with pytest.raises(InvalidAnswersError):
            derive_outcome(questionnaire, fixture["answers"])
        return
    outcome = derive_outcome(questionnaire, fixture["answers"])
    assert outcome.status == expected["status"]
    assert list(outcome.flagged) == list(expected["flagged"])
    assert outcome.requires_obstetric_clearance is expected["requires_obstetric_clearance"]


def test_fixtures_exist() -> None:
    assert len(_fixture_paths()) >= 8
