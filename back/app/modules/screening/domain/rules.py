"""Health-screening derivation from `rulesets/screening/<version>.json` (TRD §5).

Twin of `front/src/screening/deriveStatus.ts`; parity via `rulesets/screening/fixtures/`.
"""

from __future__ import annotations

import json
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any

SCREENING_DIR = Path(__file__).resolve().parents[5] / "rulesets" / "screening"
SUPPORTED_VERSIONS: tuple[str, ...] = ("parq7.v1",)


class InvalidAnswersError(ValueError):
    """Answers do not match the questionnaire (missing, unknown or non-boolean)."""


@dataclass(frozen=True, slots=True)
class Questionnaire:
    version: str
    question_ids: tuple[str, ...]
    obstetric_ids: frozenset[str]
    rule: str


@dataclass(frozen=True, slots=True)
class ScreeningOutcome:
    status: str  # cleared | limited
    flagged: tuple[str, ...]
    requires_obstetric_clearance: bool


@lru_cache
def load_questionnaire(version: str) -> Questionnaire:
    if version not in SUPPORTED_VERSIONS:
        raise KeyError(version)
    payload: dict[str, Any] = json.loads(
        (SCREENING_DIR / f"{version}.json").read_text(encoding="utf-8")
    )
    if payload["version"] != version or payload["rule"] != "any_true_is_limited":
        raise ValueError(f"Unsupported screening ruleset {version}")
    questions = payload["questions"]
    return Questionnaire(
        version=version,
        question_ids=tuple(q["id"] for q in questions),
        obstetric_ids=frozenset(q["id"] for q in questions if q["flag"] == "obstetric"),
        rule=payload["rule"],
    )


def validate_answers(questionnaire: Questionnaire, answers: dict[str, Any]) -> dict[str, bool]:
    if set(answers) != set(questionnaire.question_ids):
        raise InvalidAnswersError("Answers must contain exactly the questionnaire ids")
    if not all(isinstance(answers[qid], bool) for qid in questionnaire.question_ids):
        raise InvalidAnswersError("Answers must be booleans")
    return {qid: bool(answers[qid]) for qid in questionnaire.question_ids}


def derive_outcome(questionnaire: Questionnaire, answers: dict[str, Any]) -> ScreeningOutcome:
    valid = validate_answers(questionnaire, answers)
    flagged = tuple(qid for qid in questionnaire.question_ids if valid[qid])
    return ScreeningOutcome(
        status="limited" if flagged else "cleared",
        flagged=flagged,
        requires_obstetric_clearance=any(qid in questionnaire.obstetric_ids for qid in flagged),
    )
