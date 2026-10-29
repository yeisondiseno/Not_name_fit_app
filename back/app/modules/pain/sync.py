"""Pain area sync: encrypt on push, ciphertext on pull (TRD §13.2)."""

from __future__ import annotations

import base64
import uuid
from datetime import UTC, date, datetime
from typing import Any
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import PainArea
from app.shared.crypto import decrypt_json, encrypt_json, pain_areas_aad
from app.shared.errors import UnprocessableError


def _aad(user_id: UUID, row_id: UUID) -> bytes:
    return pain_areas_aad(user_id, row_id)


def encrypt_area(*, user_id: UUID, row_id: UUID, area: str) -> tuple[bytes, str]:
    if not area or not isinstance(area, str):
        raise UnprocessableError("Invalid area", fields=["area"])
    return encrypt_json({"area": area}, aad=_aad(user_id, row_id))


def decrypt_area(row: PainArea) -> str:
    payload: dict[str, Any] = decrypt_json(
        row.area_ciphertext, row.encryption_key_id, aad=_aad(row.user_id, row.id)
    )
    area = payload.get("area")
    if not isinstance(area, str) or not area:
        raise UnprocessableError("Stored pain payload is invalid")
    return area


def pain_row_to_pull(row: PainArea) -> dict[str, Any]:
    return {
        "client_id": str(row.client_id),
        "area_ciphertext": base64.b64encode(row.area_ciphertext).decode("ascii"),
        "encryption_key_id": row.encryption_key_id,
        "reported_on": row.reported_on.isoformat(),
        "cleared_on": row.cleared_on.isoformat() if row.cleared_on else None,
        "evaluation_prompted_at": (
            row.evaluation_prompted_at.isoformat() if row.evaluation_prompted_at else None
        ),
        "updated_at": row.updated_at.isoformat(),
        "deleted_at": row.deleted_at.isoformat() if row.deleted_at else None,
        "server_updated_at": row.server_updated_at.isoformat(),
    }


def _parse_date(value: Any, field: str) -> date:
    if not isinstance(value, str):
        raise UnprocessableError("Invalid date", fields=[field])
    try:
        return date.fromisoformat(value)
    except ValueError as exc:
        raise UnprocessableError("Invalid date", fields=[field]) from exc


def _optional_date(value: Any, field: str) -> date | None:
    if value is None or value == "":
        return None
    return _parse_date(value, field)


def _optional_dt(value: Any, field: str) -> datetime | None:
    if value is None or value == "":
        return None
    if not isinstance(value, str):
        raise UnprocessableError("Invalid timestamp", fields=[field])
    dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if dt.tzinfo is None:
        return dt.replace(tzinfo=UTC)
    return dt


async def upsert_pain_area(
    session: AsyncSession,
    user_id: UUID,
    record: dict[str, Any],
    *,
    incoming_updated: datetime,
    client_id: UUID,
) -> None:
    existing: PainArea | None = await session.scalar(
        select(PainArea).where(PainArea.user_id == user_id, PainArea.client_id == client_id)
    )
    if existing is not None and existing.updated_at > incoming_updated:
        return

    row_id = existing.id if existing is not None else uuid.uuid4()
    now = datetime.now(UTC)
    reported_on = _parse_date(record.get("reported_on"), "reported_on")
    cleared_on = _optional_date(record.get("cleared_on"), "cleared_on")
    evaluation_prompted_at = _optional_dt(
        record.get("evaluation_prompted_at"), "evaluation_prompted_at"
    )
    deleted_at = _optional_dt(record.get("deleted_at"), "deleted_at")

    area_raw = record.get("area")
    if existing is None:
        if not isinstance(area_raw, str) or not area_raw:
            raise UnprocessableError("Invalid area", fields=["area"])
        blob, key_id = encrypt_area(user_id=user_id, row_id=row_id, area=area_raw)
        session.add(
            PainArea(
                id=row_id,
                user_id=user_id,
                client_id=client_id,
                area_ciphertext=blob,
                encryption_key_id=key_id,
                reported_on=reported_on,
                cleared_on=cleared_on,
                evaluation_prompted_at=evaluation_prompted_at,
                updated_at=incoming_updated,
                server_updated_at=now,
                deleted_at=deleted_at,
            )
        )
        return

    if isinstance(area_raw, str) and area_raw:
        blob, key_id = encrypt_area(user_id=user_id, row_id=row_id, area=area_raw)
        existing.area_ciphertext = blob
        existing.encryption_key_id = key_id
    existing.reported_on = reported_on
    existing.cleared_on = cleared_on
    existing.evaluation_prompted_at = evaluation_prompted_at
    existing.updated_at = incoming_updated
    existing.server_updated_at = now
    existing.deleted_at = deleted_at
