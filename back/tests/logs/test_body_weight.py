"""Body weight log kg helper."""

from __future__ import annotations

import uuid
from datetime import UTC, date, datetime
from decimal import Decimal

from app.db.models import BodyWeightLog, WeightUnit
from app.modules.logs.body_weight import log_weight_kg


def test_log_weight_kg_prefers_v3_columns() -> None:
    row = BodyWeightLog(
        user_id=uuid.uuid4(),
        client_id=uuid.uuid4(),
        measured_on=date.today(),
        weight_kg=Decimal("80.0"),
        weight_value=Decimal("72.5"),
        weight_unit=WeightUnit.kg,
        updated_at=datetime.now(UTC),
    )
    assert log_weight_kg(row) == 72.5