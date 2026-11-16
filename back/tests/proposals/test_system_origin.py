"""System-origin proposals (Slice 5)."""

from __future__ import annotations

import uuid

import pytest

from datetime import UTC, date, datetime

from app.config import get_settings

from app.db.models import PlanStatus, ProposalOrigin, TrainingPlan
from app.modules.proposals import service as proposal_service
from app.modules.proposals.domain.system_diff import build_diff_for_decision
from app.modules.proposals.domain.validate import validate_diff_document


def test_set_walk_level_rejected() -> None:
    result = validate_diff_document(
        {
            "schema_version": "diff.schema.v1",
            "ops": [{"op": "set_walk_level", "level": 2}],
        }
    )
    assert result["valid"] is False
    assert result["code"] == "op_not_implemented"


def test_new_mesocycle_op_validates() -> None:
    result = validate_diff_document(
        {
            "schema_version": "diff.schema.v1",
            "ops": [{"op": "new_mesocycle", "mesocycle_index": 2, "adjustments": ["repeat"]}],
        }
    )
    assert result["valid"] is True


def test_build_diff_reactive_deload() -> None:
    plan = TrainingPlan(
        user_id=uuid.uuid4(),
        client_id=uuid.uuid4(),
        version=1,
        status=PlanStatus.active,
        template_version="plan_templates.v2",
        generator_version="2.0.0",
        inputs_snapshot={"days_per_week": 3, "mesocycle_index": 1},
        inputs_hash="h",
        output_hash="o",
        mesocycle_weeks=4,
        starts_on=date(2026, 1, 1),
        ends_on=date(2026, 1, 28),
        updated_at=datetime.now(UTC),
        mesocycle_index=1,
    )
    diff = build_diff_for_decision("reactive_deload", plan, [], {})
    assert any(op.get("op") == "deload_week" for op in diff["ops"])
    assert validate_diff_document(diff)["valid"] is True


@pytest.fixture()
def closing_flag(monkeypatch: pytest.MonkeyPatch) -> None:
    settings = get_settings()
    merged = dict(settings.feature_flags)
    merged["v3_mesocycle_closing"] = True
    monkeypatch.setattr(settings, "feature_flags", merged)

    async def _writes_ok(*_args: object, **_kwargs: object) -> bool:
        return True

    monkeypatch.setattr(proposal_service, "plan_writes_allowed", _writes_ok)


@pytest.mark.asyncio
async def test_system_proposal_body_rejects_diff(client, closing_flag: None) -> None:
    from tests.helpers import API, PARQ_CLEARED, bearer, walk_onboarding

    tokens = await walk_onboarding(client, answers=PARQ_CLEARED)
    headers = bearer(tokens["access_token"])
    response = await client.post(
        f"{API}/proposals/system",
        headers=headers,
        json={
            "client_id": str(uuid.uuid4()),
            "origin": ProposalOrigin.system_closing.value,
            "plan_id": str(uuid.uuid4()),
            "review_id": str(uuid.uuid4()),
            "diff": {"schema_version": "diff.schema.v1", "ops": []},
        },
    )
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_system_proposal_requires_review(client, closing_flag: None) -> None:
    from tests.helpers import API, PARQ_CLEARED, bearer, walk_onboarding

    tokens = await walk_onboarding(client, answers=PARQ_CLEARED)
    headers = bearer(tokens["access_token"])
    response = await client.post(
        f"{API}/proposals/system",
        headers=headers,
        json={
            "client_id": str(uuid.uuid4()),
            "origin": ProposalOrigin.system_closing.value,
            "plan_id": str(uuid.uuid4()),
        },
    )
    assert response.status_code == 422