/**
 * Meal logs, food preferences and weekly option sets (planing/nutrition-flow-coaching.md §2–4).
 * shortcut: everything here is device-only (no server table yet), so a reinstall loses meal
 * history; add the encrypted server table after the Agent 17 privacy review (NC §8 D4).
 */

// Libraries
import * as Crypto from "expo-crypto";

// Utils
import { getDatabase, getMeta, isoNow, randomId, setMeta } from "@/db/database";
import { catalog } from "@/nutrition/meals/catalog";
import { deriveAdherence } from "@/nutrition/meals/plate";
import { getNutritionCheckin, upsertNutritionCheckin } from "@/repositories/checkinRepository";

// Types
import type { MealLog, MealPrefs, MealSlot, WeekSet } from "@/nutrition/meals/types";

type MealRow = {
  date: string;
  slot: string;
  outcome: string;
  recipe_id: string | null;
  ingredient_codes: string | null;
  plate_match: number | null;
};

const mapRow = (row: MealRow): MealLog => ({
  date: row.date,
  slot: row.slot as MealSlot,
  outcome: row.outcome as MealLog["outcome"],
  recipeId: row.recipe_id,
  ingredientCodes: row.ingredient_codes ? (JSON.parse(row.ingredient_codes) as string[]) : [],
  plateMatch: row.plate_match === null ? null : row.plate_match === 1,
});

export const getMealLogs = async (userId: string, from: string, to: string): Promise<MealLog[]> => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<MealRow>(
    `SELECT date, slot, outcome, recipe_id, ingredient_codes, plate_match FROM meal_logs
     WHERE user_id = ? AND date >= ? AND date <= ? AND deleted_at IS NULL ORDER BY date;`,
    [userId, from, to],
  );
  return rows.map(mapRow);
};

/** Replaces the slot's log for that day (or clears it with `null`). */
export const saveMealLog = async (userId: string, date: string, slot: MealSlot, log: MealLog | null): Promise<void> => {
  const db = await getDatabase();
  const now = isoNow();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      "UPDATE meal_logs SET deleted_at = ?, updated_at = ? WHERE user_id = ? AND date = ? AND slot = ? AND deleted_at IS NULL;",
      [now, now, userId, date, slot],
    );
    if (!log) {
      return;
    }
    await db.runAsync(
      `INSERT INTO meal_logs (id, user_id, client_id, date, slot, outcome, recipe_id, ingredient_codes, plate_match, catalog_version, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL);`,
      [
        randomId(),
        userId,
        Crypto.randomUUID(),
        date,
        slot,
        log.outcome,
        log.recipeId,
        log.ingredientCodes.length > 0 ? JSON.stringify(log.ingredientCodes) : null,
        log.plateMatch === null ? null : log.plateMatch ? 1 : 0,
        catalog.version,
        now,
      ],
    );
  });
};

/** Writes the day's 1–3 from its meals unless the user set it by hand (NC §2.3). */
export const applyDerivedAdherence = async (userId: string, date: string, logs: MealLog[]): Promise<void> => {
  const existing = await getNutritionCheckin(userId, date);
  if (existing && existing.adherenceSource === "manual") {
    return;
  }
  const derived = deriveAdherence(logs);
  if (derived !== null) {
    await upsertNutritionCheckin(userId, date, derived, existing?.hydration ?? null, "meals");
    return;
  }
  if (existing) {
    // shortcut: a derived row already pushed to the server keeps its last value there.
    const db = await getDatabase();
    await db.runAsync("UPDATE nutrition_checkins SET deleted_at = ?, updated_at = ? WHERE id = ?;", [isoNow(), isoNow(), existing.id]);
  }
};

const prefsKey = (userId: string): string => `meals.prefs:${userId}`;
const weekKey = (userId: string, week: string): string => `meals.week:${userId}:${week}`;

export const DEFAULT_MEAL_PREFS: MealPrefs = {
  mealsPerDay: 3,
  optionsPerMeal: catalog.options_per_meal.default,
  restrictions: [],
  dislikes: [],
  hidden: [],
};

const parse = <T,>(raw: string | null): T | null => {
  try {
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};

/** `null` until the user (or F1/F2) saved preferences once — drives the first-run sheet. */
export const getMealPrefs = async (userId: string): Promise<(MealPrefs & { confirmed: boolean }) | null> =>
  parse(await getMeta(prefsKey(userId)));

export const saveMealPrefs = async (userId: string, patch: Partial<MealPrefs> & { confirmed?: boolean }): Promise<MealPrefs & { confirmed: boolean }> => {
  const current = (await getMealPrefs(userId)) ?? { ...DEFAULT_MEAL_PREFS, confirmed: false };
  const next = { ...current, ...patch };
  await setMeta(prefsKey(userId), JSON.stringify(next));
  return next;
};

export const getWeekSet = async (userId: string, week: string): Promise<WeekSet | null> =>
  parse(await getMeta(weekKey(userId, week)));

export const saveWeekSet = async (userId: string, set: WeekSet): Promise<void> =>
  setMeta(weekKey(userId, set.week), JSON.stringify(set));
