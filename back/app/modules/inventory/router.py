"""Equipment inventory endpoints (TRD §7.16)."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import active_context, db_session
from app.db.models import EquipmentPackage, TrainingPlace
from app.modules.inventory.schemas import InventoryPutRequest
from app.modules.inventory.service import get_inventory, put_inventory
from app.modules.onboarding.service import UserContext, reload_context

router = APIRouter(tags=["inventory"])


@router.get("/equipment-inventory")
async def get_equipment_inventory(
    ctx: UserContext = Depends(active_context),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    return await get_inventory(session, ctx.user_id)


@router.put("/equipment-inventory")
async def put_equipment_inventory(
    body: InventoryPutRequest,
    ctx: UserContext = Depends(active_context),
    session: AsyncSession = Depends(db_session),
) -> dict[str, Any]:
    ctx = await reload_context(session, ctx)
    place = TrainingPlace(body.place)
    package = EquipmentPackage(body.package) if body.package else None
    payload = await put_inventory(
        session,
        ctx.profile,
        client_id=body.client_id,
        base_revision=body.base_revision,
        place=place,
        package=package,
        items=body.items,
    )
    await session.commit()
    return payload