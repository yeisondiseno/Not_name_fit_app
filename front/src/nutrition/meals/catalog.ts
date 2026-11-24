/** Recipe catalog `recipes.v1` (canonical copy in `rulesets/nutrition/`; NC §5). */

import bundled from "../../../assets/rulesets/nutrition/recipes.v1.json";

// Types
import type { MealPrefs, MealSlot, Recipe } from "@/nutrition/meals/types";

export type IngredientGroup = "protein" | "starch" | "produce" | "fat" | "dish" | "drink";

type Restriction = { kind: "allergy" | "pattern"; excludes: string[]; excludes_if_both?: string[][] };

export const catalog = bundled as unknown as Omit<typeof bundled, "recipes" | "restrictions"> & {
  recipes: Recipe[];
  restrictions: Record<string, Restriction>;
  ingredients: Record<string, [IngredientGroup, string, string]>;
};

export const MEAL_SLOTS: MealSlot[] = ["breakfast", "lunch", "dinner", "snack"];

export const INGREDIENT_GROUPS: IngredientGroup[] = ["protein", "starch", "produce", "fat", "dish", "drink"];

/** Picker code for "Otro (sin detalle)": logged, never counted in the daily ratio. */
export const OTHER_CODE = "other";

export const RESTRICTION_CODES = Object.keys(catalog.restrictions);

export const slotsFor = (mealsPerDay: number): MealSlot[] => {
  const table = catalog.slots_by_meals_per_day as Record<string, MealSlot[]>;
  return table[String(Math.min(Math.max(mealsPerDay, 2), 5))] ?? MEAL_SLOTS.slice(0, 3);
};

export const ingredientGroup = (code: string): IngredientGroup | null =>
  catalog.ingredients[code]?.[0] ?? null;

export const ingredientLabel = (code: string, lang: string): string => {
  const entry = catalog.ingredients[code];
  if (!entry) {
    return code;
  }
  return lang.startsWith("en") ? entry[2] : entry[1];
};

export const recipeById = (id: string): Recipe | undefined =>
  catalog.recipes.find((recipe) => recipe.id === id);

export const localized = (value: { es: string; en: string }, lang: string): string =>
  lang.startsWith("en") ? value.en : value.es;

const fold = (value: string): string =>
  value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Accent- and case-insensitive match on the label in the active locale ("platano" → "Plátano"). */
export const searchIngredients = (query: string, lang: string): string[] => {
  const needle = fold(query.trim());
  return Object.keys(catalog.ingredients).filter((code) =>
    fold(ingredientLabel(code, lang)).includes(needle),
  );
};

const mainIngredients = (recipe: Recipe): string[] =>
  recipe.ingredients.filter((code) => !recipe.optional.includes(code));

/** Hard filter (NC §3): allergies block any ingredient; patterns and dislikes block main ones. */
export const isBlocked = (recipe: Recipe, prefs: Pick<MealPrefs, "restrictions" | "dislikes" | "hidden">): boolean => {
  if (prefs.hidden.includes(recipe.id)) {
    return true;
  }
  const main = mainIngredients(recipe);
  if (main.some((code) => prefs.dislikes.includes(code))) {
    return true;
  }
  return prefs.restrictions.some((code) => {
    const rule = catalog.restrictions[code];
    if (!rule) {
      return false;
    }
    const scope = rule.kind === "allergy" ? recipe.ingredients : main;
    if (scope.some((ingredient) => rule.excludes.includes(ingredient))) {
      return true;
    }
    return (rule.excludes_if_both ?? []).length > 0 &&
      (rule.excludes_if_both ?? []).every((group) => recipe.ingredients.some((i) => group.includes(i)));
  });
};

/** Optional ingredients to leave out ("Sin X"): disliked or excluded by a diet pattern. */
export const withoutIngredients = (recipe: Recipe, prefs: Pick<MealPrefs, "restrictions" | "dislikes">): string[] => {
  const patternExcludes = prefs.restrictions.flatMap((code) => catalog.restrictions[code]?.excludes ?? []);
  return recipe.optional.filter((code) => prefs.dislikes.includes(code) || patternExcludes.includes(code));
};
