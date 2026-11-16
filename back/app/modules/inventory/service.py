"""Equipment inventory reads and writes (TRD §7.16)."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import (
    EquipmentInventory,
    EquipmentPackage,
    PlanStatus,
    TrainingPlan,
    TrainingPlace,
    UserProfile,
)
from app.modules.inventory.domain.documents import empty_home_items, validate_inventory_document
from app.modules.inventory.domain.feasibility import inventory_feasibility
from app.modules.plan.domain.hash import sha256_canonical
from app.modules.setup.domain.equipment_mirror import derive_equipment_access
from app.shared.errors import ConflictError, NotFoundError, UnprocessableError


def _derive_weights_known(place: TrainingPlace, items: dict[str, Any]) -> bool:
    if place == TrainingPlace.gym:
        return True
    dumbbells = items.get("dumbbells")
    if dumbbells is not None:
        return bool(dumbbells.get("weights"))
    return True


async def _requires_regeneration(session: AsyncSession, user_id: UUID, inv_hash: str) -> bool:
    plan = await session.scalar(
        select(TrainingPlan).where(
            TrainingPlan.user_id == user_id,
            TrainingPlan.status == PlanStatus.active,
            TrainingPlan.deleted_at.is_(None),
        )
    )
    if plan is None:
        return False
    snapshot = plan.inputs_snapshot or {}
    stored = snapshot.get("inventory_hash")
    return isinstance(stored, str) and stored != inv_hash


def _row_payload(
    row: EquipmentInventory, *, requires_regeneration: bool = False
) -> dict[str, Any]:
    inv_hash = sha256_canonical(row.items)
    package = row.package.value if row.package is not None else None
    return {
        "place": row.place.value,
        "package": package,
        "items": row.items,
        "revision": row.revision,
        "hash": inv_hash,
        "weights_known": row.weights_known,
        "requires_regeneration": requires_regeneration,
    }


async def get_inventory(session: AsyncSession, user_id: UUID) -> dict[str, Any]:
    row = await session.get(EquipmentInventory, user_id)
    if row is None:
        raise NotFoundError("No equipment inventory")
    inv_hash = sha256_canonical(row.items)
    regen = await _requires_regeneration(session, user_id, inv_hash)
    return _row_payload(row, requires_regeneration=regen)


async def put_inventory(
    session: AsyncSession,
    profile: UserProfile,
    *,
    client_id: UUID,
    base_revision: int,
    place: TrainingPlace,
    package: EquipmentPackage | None,
    items: dict[str, Any] | None,
) -> dict[str, Any]:
    now = datetime.now(UTC)
    row = await session.get(EquipmentInventory, profile.user_id)

    if place == TrainingPlace.gym:
        package = EquipmentPackage.full_gym
        items = empty_home_items()
    else:
        package = None
        if items is None:
            raise UnprocessableError("Inventory items required for home", fields=["items"])
        items = validate_inventory_document(items)

    weights_known = _derive_weights_known(place, items)
    inv_hash = sha256_canonical(items)
    feasibility = inventory_feasibility(
        place=place.value,
        package=package.value if package else None,
        items=items,
        days_asked=profile.training_days_per_week,
    )

    if row is None:
        if base_revision != 0:
            raise ConflictError("Inventory revision conflict", code="revision_conflict")
        row = EquipmentInventory(
            user_id=profile.user_id,
            client_id=client_id,
            place=place,
            package=package,
            items=items,
            weights_known=weights_known,
            source="user",
            revision=1,
            updated_at=now,
            server_updated_at=now,
            created_at=now,
        )
        session.add(row)
    elif row.client_id == client_id:
        row.place = place
        row.package = package
        row.items = items
        row.weights_known = weights_known
        row.source = "user"
        row.updated_at = now
        row.server_updated_at = now
    elif row.revision != base_revision:
        raise ConflictError("Inventory revision conflict", code="revision_conflict")
    else:
        row.client_id = client_id
        row.place = place
        row.package = package
        row.items = items
        row.weights_known = weights_known
        row.source = "user"
        row.revision = row.revision + 1
        row.updated_at = now
        row.server_updated_at = now

    profile.training_place = place
    profile.equipment = derive_equipment_access(place, items, weights_known=weights_known)
    profile.updated_at = now
    await session.flush()
    regen = await _requires_regeneration(session, profile.user_id, inv_hash)
    return {
        **_row_payload(row, requires_regeneration=regen),
        "feasibility": {
            "offered_days": feasibility.offered_days,
            "low_stimulus": feasibility.low_stimulus,
            "reason_keys": feasibility.reason_keys,
        },
    }