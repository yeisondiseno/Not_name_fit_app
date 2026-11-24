/** Weekly options per slot, ranked by history (NC §4.2–4.4). Pure and deterministic. */

// Utils
import { catalog, isBlocked } from "@/nutrition/meals/catalog";
import { isoMondayOf } from "@/plan/dates";

// Types
import type { MealLog, MealPrefs, MealSlot, Recipe, Region, WeekSet } from "@/nutrition/meals/types";

export type SelectInput = {
  slots: MealSlot[];
  prefs: MealPrefs;
  region: Region;
  /** Last 28 days; pass [] when the branch turns history off. */
  logs: MealLog[];
  /** Previous weeks, most recent first (up to 4). */
  pastWeeks: WeekSet[];
  /** This week's set: kept cards stay put, only removed ones are refilled. */
  current?: WeekSet;
  /** `userId:isoWeek` — stable tie-break per user and week. */
  seed: string;
};

type Ranked = Recipe & { eaten: number; score: number; cooled: boolean; tie: number };

const rk = catalog.ranking;

const fnv1a32 = (text: string): number => {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash;
};

const topCodes = (logs: MealLog[]): string[] => {
  const counts = new Map<string, number>();
  for (const log of logs) {
    const codes =
      log.outcome === "recipe" ? (catalog.recipes.find((r) => r.id === log.recipeId)?.ingredients ?? []) : log.ingredientCodes;
    for (const code of codes) counts.set(code, (counts.get(code) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, rk.top_ingredients)
    .map(([code]) => code);
};

/** Most-logged codes, for the picker's frequent chips. */
export const frequentCodes = (logs: MealLog[]): string[] =>
  topCodes(logs.filter((log) => log.outcome === "other")).slice(0, rk.picker_frequent_chips);

/** Hard-filtered pool for a slot, ranked by score then by a seeded hash. */
export const rankSlot = (slot: MealSlot, input: SelectInput): Ranked[] => {
  const { logs, pastWeeks, prefs, region, seed } = input;
  const top = topCodes(logs);
  const cold = logs.filter((log) => log.outcome !== "skipped").length <= rk.cold_start_max_logs;
  const weeks = input.current ? [input.current, ...pastWeeks] : pastWeeks;

  return catalog.recipes
    .filter((r) => r.slots.includes(slot) && r.regions.includes(region) && !isBlocked(r, prefs))
    .map((r) => {
      const eaten = logs.filter((log) => log.outcome === "recipe" && log.recipeId === r.id).length;
      const swapped = weeks.reduce((n, w) => n + (w.slots[slot]?.swapped.filter((id) => id === r.id).length ?? 0), 0);
      const ignored = pastWeeks.filter((w) => {
        if (!w.slots[slot]?.shown.includes(r.id)) return false;
        const slotLogs = logs.filter((log) => log.slot === slot && isoMondayOf(log.date) === w.week);
        return slotLogs.length >= rk.ignored_min_slot_logs && !slotLogs.some((log) => log.recipeId === r.id);
      }).length;
      const affinity = r.ingredients.filter((code) => !r.optional.includes(code) && top.includes(code)).length;
      const coldBonus = cold ? Number(r.cost_tier === rk.cold_cost_tier) + Number(r.prep_min <= rk.cold_prep_max_min) : 0;
      const score =
        rk.eaten * Math.min(eaten, rk.eaten_cap) +
        rk.affinity * Math.min(affinity, rk.affinity_cap) +
        coldBonus +
        rk.swapped * swapped +
        rk.ignored_week * ignored;
      const cooled = eaten === 0 && (swapped >= rk.cooldown_swaps || ignored >= rk.cooldown_ignored_weeks);
      return { ...r, eaten, score, cooled, tie: fnv1a32(`${seed}:${r.id}`) };
    })
    .sort((a, b) => b.score - a.score || a.tie - b.tie);
};

/**
 * Greedy pick with relaxing levels: 0 all rules · 1 drop protein variety and cross-slot
 * uniqueness · 2 drop no-repeat · 3 drop cool-down. Hard filters are never relaxed.
 */
const pickSlot = (ranked: Ranked[], n: number, kept: Ranked[], lastWeek: string[], usedElsewhere: Set<string>): Ranked[] => {
  const picked = [...kept];
  const passes = (r: Ranked, level: number): boolean => {
    if (picked.includes(r)) return false;
    if (level < 3 && r.cooled) return false;
    if (level < 2 && lastWeek.includes(r.id)) {
      const carried = picked.filter((p) => lastWeek.includes(p.id)).length;
      if (r.eaten < rk.favorite_min_eaten || carried >= rk.favorites_carryover_max) return false;
    }
    return level >= 1 || (!usedElsewhere.has(r.id) && !picked.some((p) => p.protein === r.protein));
  };
  for (let level = 0; level <= 3 && picked.length < n; level += 1) {
    while (picked.length < n) {
      const explore = rk.explore_last_option && n >= 2 && picked.length === n - 1;
      const next = (explore ? ranked.find((r) => r.eaten === 0 && passes(r, level)) : undefined) ?? ranked.find((r) => passes(r, level));
      if (!next) break;
      picked.push(next);
    }
  }
  return picked;
};

export const selectWeek = (input: SelectInput, week: string): WeekSet => {
  const used = new Set<string>();
  const slots: WeekSet["slots"] = {};
  for (const slot of input.slots) {
    const ranked = rankSlot(slot, input);
    const current = input.current?.slots[slot];
    const kept = (current?.shown ?? [])
      .map((id) => ranked.find((r) => r.id === id))
      .filter((r): r is Ranked => r !== undefined)
      .slice(0, input.prefs.optionsPerMeal);
    const lastWeek = input.pastWeeks[0]?.slots[slot]?.shown ?? [];
    const picked = pickSlot(ranked, input.prefs.optionsPerMeal, kept, lastWeek, used);
    picked.forEach((r) => used.add(r.id));
    slots[slot] = { shown: picked.map((r) => r.id), swapped: current?.swapped ?? [] };
  }
  return { week, slots };
};

/** "Cambiar": next eligible recipe not shown or swapped this week; null when none is left. */
export const nextEligible = (slot: MealSlot, input: SelectInput & { current: WeekSet }): string | null => {
  const state = input.current.slots[slot];
  const taken = new Set([...(state?.shown ?? []), ...(state?.swapped ?? [])]);
  return rankSlot(slot, input).find((r) => !taken.has(r.id))?.id ?? null;
};
