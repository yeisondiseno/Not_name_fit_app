/** Portions (NC §6.1), plate match and the daily 1–3 from meals (NC §2.3). */

// Utils
import { catalog, ingredientGroup } from "@/nutrition/meals/catalog";

// Types
import type { UserGoal } from "@/domain/types";
import type { MealLog, MealSlot, Plate, Recipe } from "@/nutrition/meals/types";

type GoalModifier = { carb_hands: number; carb_hands_strength_day: number; fat_thumbs: number };

const proteinPalms = (displayGrams: number | null): number => {
  if (displayGrams === null) {
    return 1;
  }
  const row = catalog.protein_palms_by_display_grams.find(
    (entry) => entry.max_g === null || displayGrams <= entry.max_g,
  );
  return row?.palms ?? 1;
};

/**
 * shortcut: strength-day carbs (`carb_hands_strength_day`) are not applied, so non-fat-loss
 * goals get the rest-day plate every day; read Training's day kind when that matters.
 */
export const plateFor = (
  recipe: Recipe,
  slot: MealSlot,
  goal: UserGoal,
  displayGrams: number | null,
): Plate => {
  const modifiers = catalog.goal_modifiers as Record<string, GoalModifier>;
  const mod = modifiers[goal] ?? modifiers.health!;
  const [, veg, carb, fat] = recipe.plate;
  const palms = proteinPalms(displayGrams);
  const protein =
    slot === "snack" ? Math.max(catalog.plate_floor.snack_protein_palms, palms / 2) : palms;
  const carbs =
    slot === "snack" ? carb + mod.carb_hands : Math.max(catalog.plate_floor.main_carb_hands, carb + mod.carb_hands);
  return [protein, veg, carbs, fat + mod.fat_thumbs];
};

/** Whether "boost" applies: the anchor asks for more than one palm (main meals). */
export const needsBoost = (plate: Plate): boolean => plate[0] > 1;

type Counts = { protein: number; starch: number; sugary_drink: number };

/** Internal plate check for "Otra cosa" logs. Null when nothing countable was picked. */
export const plateMatch = (codes: string[], slot: MealSlot): boolean | null => {
  const dishCounts = catalog.dish_counts as Record<string, Partial<Counts>>;
  const counts: Counts = { protein: 0, starch: 0, sugary_drink: 0 };
  let known = 0;
  for (const code of codes) {
    const dish = dishCounts[code];
    const group = ingredientGroup(code);
    if (dish) {
      counts.protein += dish.protein ?? 0;
      counts.starch += dish.starch ?? 0;
      counts.sugary_drink += dish.sugary_drink ?? 0;
    } else if (group === "protein" || group === "starch") {
      counts[group] += 1;
    }
    known += dish || group ? 1 : 0;
  }
  if (known === 0) {
    return null;
  }
  const rule = slot === "snack" ? catalog.plate_match.snack : catalog.plate_match.main;
  return (
    counts.protein >= rule.protein_min &&
    counts.starch <= rule.starch_max &&
    counts.sugary_drink <= rule.sugary_drink_max
  );
};

/** Ratio of on-plate meals → 1–3. Skips and uncounted logs are excluded; null when none count. */
export const deriveAdherence = (logs: MealLog[]): 1 | 2 | 3 | null => {
  const counted = logs.filter((log) => log.outcome === "recipe" || log.plateMatch !== null);
  if (counted.length === 0) {
    return null;
  }
  const on = counted.filter((log) => log.outcome === "recipe" || log.plateMatch === true).length;
  const ratio = on / counted.length;
  const { ratio_for_3, ratio_for_2 } = catalog.adherence_from_meals;
  return ratio >= ratio_for_3 ? 3 : ratio >= ratio_for_2 ? 2 : 1;
};
