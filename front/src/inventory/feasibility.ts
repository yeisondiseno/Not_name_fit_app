/** Twin of `back/app/modules/inventory/domain/feasibility.py`. */

import rules from "../../assets/rulesets/plan/plan_templates.v2.json";

export type TrainingPlace = "gym" | "home";
export type InventoryDoc = Record<string, unknown>;

export type FeasibilityResult = {
  offered_days: number[];
  low_stimulus: boolean;
  reason_keys: string[];
};

type InventoryRules = (typeof rules)["inventory_feasibility"];

const inventoryRules = rules.inventory_feasibility as InventoryRules;

const bandLevels = (items: InventoryDoc): number =>
  Array.isArray(items.bands) ? items.bands.length : 0;

const dumbbellWeightCount = (items: InventoryDoc): number => {
  const dumbbells = items.dumbbells as { weights?: unknown[] } | null | undefined;
  return dumbbells?.weights?.length ?? 0;
};

const kettlebellCount = (items: InventoryDoc): number =>
  Array.isArray(items.kettlebells) ? items.kettlebells.length : 0;

const hasBarbellPlates = (items: InventoryDoc): boolean => {
  const barbell = items.barbell as { plates?: unknown[] } | null | undefined;
  return (barbell?.plates?.length ?? 0) >= 1;
};

const hasPullingTool = (items: InventoryDoc, ruleSet: InventoryRules): boolean =>
  ruleSet.pulling_tools_any_of.some((key) => Boolean(items[key]));

const hasProgressiveLoad = (items: InventoryDoc, ruleSet: InventoryRules): boolean => {
  const prog = ruleSet.three_day_requires.progressive_load_any_of;
  if (bandLevels(items) >= prog.band_levels_min) {
    return true;
  }
  if (dumbbellWeightCount(items) >= prog.dumbbell_weights_min) {
    return true;
  }
  return kettlebellCount(items) >= prog.kettlebell_weights_min || hasBarbellPlates(items);
};

const maxStrengthDays = (
  place: TrainingPlace,
  packageName: string | null,
  items: InventoryDoc,
  ruleSet: InventoryRules,
): { maxDays: number; reasons: string[] } => {
  const reasons: string[] = [];
  if (place === "gym" || packageName === "full_gym") {
    return { maxDays: 4, reasons: [ruleSet.reason_keys.full_gym] };
  }

  const two = ruleSet.two_day_requires;
  if (!items.bodyweight) {
    return { maxDays: 0, reasons: [ruleSet.reason_keys.no_pulling_tool] };
  }
  const hasSupport = Boolean(items.chair_or_step) || Boolean(items.bench);
  if (two.chair_or_step && !hasSupport) {
    return { maxDays: 0, reasons: [ruleSet.reason_keys.no_pulling_tool] };
  }
  if (two.pulling_tool && !hasPullingTool(items, ruleSet)) {
    return { maxDays: 0, reasons: [ruleSet.reason_keys.no_pulling_tool] };
  }

  let maxDays = 2;
  if (hasProgressiveLoad(items, ruleSet)) {
    maxDays = 3;
  } else {
    reasons.push(ruleSet.reason_keys.low_stimulus);
  }

  const four = ruleSet.four_day_requires;
  const loadRules = four.load_any_of;
  const loadOk =
    dumbbellWeightCount(items) >= loadRules.dumbbell_weights_min ||
    (loadRules.barbell_with_plates && hasBarbellPlates(items));
  const benchOrChair = Boolean(items.bench) || Boolean(items.chair_or_step);
  const verticalPull = Boolean(items.pull_up_bar);
  if (loadOk && benchOrChair && verticalPull) {
    maxDays = 4;
  } else if (maxDays >= 3) {
    reasons.push(ruleSet.reason_keys.capped_days);
  }

  if (maxDays >= 3) {
    return {
      maxDays,
      reasons: reasons.filter((r) => r !== ruleSet.reason_keys.low_stimulus),
    };
  }

  return { maxDays, reasons };
};

export const inventoryFeasibility = (
  place: TrainingPlace,
  packageName: string | null,
  items: InventoryDoc,
  daysAsked?: number,
): FeasibilityResult => {
  const { maxDays, reasons } = maxStrengthDays(place, packageName, items, inventoryRules);
  const offered = inventoryRules.strength_days_offered.filter((d) => d <= maxDays);
  if (daysAsked !== undefined && daysAsked > maxDays && offered.length > 0) {
    reasons.push(inventoryRules.reason_keys.capped_days);
  }

  let lowStimulus =
    maxDays <= inventoryRules.low_stimulus_when.max_strength_days &&
    (maxDays < 3 || reasons.includes(inventoryRules.reason_keys.low_stimulus));
  if (maxDays === 2 && place === "home") {
    lowStimulus = true;
  }

  return {
    offered_days: offered,
    low_stimulus: lowStimulus,
    reason_keys: [...new Set(reasons)],
  };
};