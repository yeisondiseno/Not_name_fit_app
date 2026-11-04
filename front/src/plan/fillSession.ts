// Utils
import type { CatalogExercise, PlanTemplates, SessionSlot } from "@/plan/templates";
import { roundHalfUp } from "@/plan/dates";

// Types
import type { EquipmentAccess, TrainingExperience, UserGoal } from "@/domain/types";
import type { PlanExercise } from "@/plan/types";

const minutesBudgetSlots = (sessionMinutes: number, budget: Record<string, number>): number => {
  const keys = Object.keys(budget)
    .map(Number)
    .sort((left, right) => left - right);
  const fitting = [...keys].reverse().find((key) => key <= sessionMinutes);
  const chosen = fitting ?? keys[0] ?? 60;
  return budget[String(chosen)] ?? keys.length;
};

export const dropOptionalFromEnd = (slots: SessionSlot[], budget: number): SessionSlot[] => {
  const next = [...slots];
  while (next.length > budget) {
    const last = next[next.length - 1];
    if (!last?.optional) {
      break;
    }
    next.pop();
  }
  return next;
};

const pickForSlot = (
  slot: SessionSlot,
  catalog: CatalogExercise[],
  equipment: EquipmentAccess,
  usedIds: Set<string>,
): CatalogExercise | null => {
  const candidates = catalog.filter(
    (item) => item.movement === slot.movement && item.equipment.includes(equipment),
  );
  const preferred =
    slot.prefer_muscles && slot.prefer_muscles.length > 0
      ? candidates.filter((item) =>
          slot.prefer_muscles?.some((muscle) => item.muscles_primary.includes(muscle)),
        )
      : candidates;
  const unusedPreferred = preferred.find((item) => !usedIds.has(item.id));
  if (unusedPreferred) {
    return unusedPreferred;
  }
  if (slot.optional) {
    return null;
  }
  const unusedCandidate = candidates.find((item) => !usedIds.has(item.id));
  if (unusedCandidate) {
    return unusedCandidate;
  }
  return preferred[0] ?? candidates[0] ?? null;
};

type FillArgs = {
  nameKey: string;
  templates: PlanTemplates;
  equipment: EquipmentAccess;
  goal: UserGoal;
  status: TrainingExperience;
  sessionMinutes: number;
  hasRecurring: boolean;
  dropMovements: string[];
  usedIds: Set<string>;
  isDeload: boolean;
};

export const fillExercises = (args: FillArgs): PlanExercise[] => {
  const blueprint = args.templates.session_blueprints[args.nameKey];
  if (!blueprint) {
    return [];
  }
  const budget = minutesBudgetSlots(args.sessionMinutes, args.templates.minutes_budget);
  const dropped = args.dropMovements;
  const slots = dropOptionalFromEnd(
    blueprint.slots.filter((slot) => !dropped.includes(slot.movement)),
    budget,
  );
  const volume = args.templates.volume_by_status[args.status];
  const zones = args.templates.rep_zones_by_goal[args.goal];
  const compoundMovements = args.templates.generator_rules.compound_movements;
  const filled: PlanExercise[] = [];

  for (const slot of slots) {
    const picked = pickForSlot(slot, args.templates.exercise_catalog, args.equipment, args.usedIds);
    if (!picked) {
      continue;
    }
    args.usedIds.add(picked.id);
    const isCompound = compoundMovements.includes(picked.movement);
    const block = isCompound ? volume.compound : volume.isolation;
    const sets = args.hasRecurring ? block.sets_with_recurring : block.sets;
    const rirAdd = zones.rir_add ?? 0;
    const rirMin = (block.rir[0] ?? 2) + rirAdd;
    const rirMax = (block.rir[1] ?? rirMin) + rirAdd;
    const reps = isCompound ? zones.compound : zones.isolation;
    filled.push({
      id: picked.id,
      name_key: picked.name_key,
      movement: picked.movement,
      muscles_primary: [...picked.muscles_primary],
      muscles_secondary: [...picked.muscles_secondary],
      sets,
      rep_min: reps[0] ?? 6,
      rep_max: reps[1] ?? 12,
      rir_min: rirMin,
      rir_max: rirMax,
      optional: slot.optional,
    });
  }

  const strengthSlot = zones.strength_slot;
  if (strengthSlot) {
    const match = filled.find((item) =>
      strengthSlot.apply_to_first_matching_movement.includes(item.movement),
    );
    if (match) {
      match.rep_min = strengthSlot.reps[0] ?? match.rep_min;
      match.rep_max = strengthSlot.reps[1] ?? match.rep_max;
    }
  }

  if (!args.isDeload) {
    return filled;
  }

  const keepPct = 1 - args.templates.deload.set_reduction_pct / 100;
  const rirFloor = args.templates.deload.rir_min;
  return filled.map((item) => ({
    ...item,
    sets: Math.max(1, roundHalfUp(item.sets * keepPct)),
    rir_min: Math.max(rirFloor, item.rir_min),
    rir_max: Math.max(rirFloor, item.rir_max),
  }));
};
