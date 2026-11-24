// Types
import type { UserGoal } from "@/domain/types";

export type MealSlot = "breakfast" | "lunch" | "dinner" | "snack";

export type MealOutcome = "recipe" | "other" | "skipped";

export type Region = "CO" | "US";

/** One logged meal (table `meal_logs`). */
export type MealLog = {
  date: string;
  slot: MealSlot;
  outcome: MealOutcome;
  recipeId: string | null;
  ingredientCodes: string[];
  /** Internal only, never shown (NC §2.3). Null = not counted in the daily ratio. */
  plateMatch: boolean | null;
};

/** What a log action carries; the date and slot come from where it was tapped. */
export type MealEntry = Omit<MealLog, "date" | "slot">;

export type MealPrefs = {
  mealsPerDay: number;
  optionsPerMeal: number;
  restrictions: string[];
  dislikes: string[];
  hidden: string[];
};

/** [protein_palms, veg_fists, carb_hands, fat_thumbs] */
export type Plate = [number, number, number, number];

export type Localized = { es: string; en: string };

export type Recipe = {
  id: string;
  slots: MealSlot[];
  regions: Region[];
  protein: string;
  plate: Plate;
  prep_min: number;
  cost_tier: number;
  ingredients: string[];
  optional: string[];
  name: Localized;
  portion: Localized;
  boost: Localized;
};

/** This ISO week's options and swaps per slot (stored locally). */
export type WeekSet = {
  week: string;
  slots: Partial<Record<MealSlot, { shown: string[]; swapped: string[] }>>;
};

/** What the safety branch allows (NC §6.3, UX §5). */
export type MealsMode = {
  options: "on" | "ideas" | "off";
  log: boolean;
  portions: "hands" | "noBoost" | "none";
  history: boolean;
  plateGoal: UserGoal;
};
