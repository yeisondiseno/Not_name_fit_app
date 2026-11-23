"""Derive legacy `equipment_access` from place + inventory (TRD dual-write)."""

from __future__ import annotations

from typing import Any

from app.db.models import EquipmentAccess, EquipmentInventory, TrainingPlace


def derive_equipment_access(
    place: TrainingPlace,
    items: dict[str, Any],
    *,
    weights_known: bool,
) -> EquipmentAccess:
    if place == TrainingPlace.gym:
        return EquipmentAccess.full_gym
    dumbbells = items.get("dumbbells")
    if dumbbells is not None and (dumbbells.get("weights") or not weights_known):
        return EquipmentAccess.home_dumbbells
    if items.get("kettlebells") or items.get("barbell"):
        return EquipmentAccess.home_dumbbells
    return EquipmentAccess.bodyweight


def mirror_from_inventory(row: EquipmentInventory) -> EquipmentAccess:
    return derive_equipment_access(row.place, row.items, weights_known=row.weights_known)