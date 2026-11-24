import { readFileSync } from "fs";
import { join } from "path";

import { catalog, ingredientGroup, isBlocked, searchIngredients, withoutIngredients } from "@/nutrition/meals/catalog";
import { mealsModeFor } from "@/nutrition/meals/mealsMode";
import { deriveAdherence, plateFor, plateMatch } from "@/nutrition/meals/plate";
import { nextEligible, rankSlot, selectWeek, type SelectInput } from "@/nutrition/meals/selectOptions";
import type { MealLog, MealPrefs, Recipe, WeekSet } from "@/nutrition/meals/types";

const prefs = (over: Partial<MealPrefs> = {}): MealPrefs => ({
  mealsPerDay: 3,
  optionsPerMeal: 2,
  restrictions: [],
  dislikes: [],
  hidden: [],
  ...over,
});

const input = (over: Partial<SelectInput> = {}): SelectInput => ({
  slots: ["breakfast", "lunch", "dinner"],
  prefs: prefs(),
  region: "CO",
  logs: [],
  pastWeeks: [],
  seed: "user-1:2026-11-23",
  ...over,
});

const ate = (recipeId: string, date: string, slot: MealLog["slot"] = "lunch"): MealLog => ({
  date,
  slot,
  outcome: "recipe",
  recipeId,
  ingredientCodes: [],
  plateMatch: null,
});

const recipe = (id: string): Recipe => catalog.recipes.find((r) => r.id === id)!;

describe("recipes.v1 catalog", () => {
  it("matches its canonical twin in rulesets/", () => {
    const twin = readFileSync(join(__dirname, "../../../../../rulesets/nutrition/recipes.v1.json"), "utf8");
    expect(JSON.parse(twin)).toEqual(catalog);
  });

  it("keeps the invariants (NC §5.2)", () => {
    for (const r of catalog.recipes) {
      expect(r.optional.every((code) => r.ingredients.includes(code))).toBe(true);
      expect(r.ingredients.every((code) => ingredientGroup(code) !== null)).toBe(true);
      expect(r.ingredients.filter((code) => ingredientGroup(code) === "starch").length).toBeLessThanOrEqual(1);
      expect(r.plate[0]).toBeGreaterThanOrEqual(r.slots[0] === "snack" ? 0.5 : 1);
    }
    for (const slot of ["breakfast", "lunch", "dinner", "snack"] as const) {
      expect(catalog.recipes.filter((r) => r.slots.includes(slot)).length).toBeGreaterThanOrEqual(4);
    }
  });

  it("searches ignoring accents and case", () => {
    expect(searchIngredients("platano", "es")).toContain("plantain");
  });
});

describe("filters", () => {
  it("an allergy on an optional ingredient excludes the recipe", () => {
    expect(isBlocked(recipe("co_bf_01"), prefs({ restrictions: ["dairy"] }))).toBe(true);
  });

  it("a dislike on an optional ingredient keeps it as 'Sin X'", () => {
    const p = prefs({ dislikes: ["cheese_fresh"] });
    expect(isBlocked(recipe("co_bf_01"), p)).toBe(false);
    expect(withoutIngredients(recipe("co_bf_01"), p)).toEqual(["cheese_fresh"]);
  });

  it("a dislike on a main ingredient excludes the recipe", () => {
    expect(isBlocked(recipe("co_bf_01"), prefs({ dislikes: ["egg"] }))).toBe(true);
  });
});

describe("selectWeek", () => {
  it("is deterministic", () => {
    expect(selectWeek(input(), "2026-11-23")).toEqual(selectWeek(input(), "2026-11-23"));
  });

  it("only shows recipes from the hard-filtered pool, N per slot", () => {
    const p = prefs({ restrictions: ["dairy", "pork"], dislikes: ["rice"], optionsPerMeal: 3 });
    const week = selectWeek(input({ prefs: p }), "2026-11-23");
    for (const slot of ["breakfast", "lunch", "dinner"] as const) {
      const shown = week.slots[slot]!.shown;
      expect(shown.length).toBeLessThanOrEqual(3);
      expect(shown.every((id) => !isBlocked(recipe(id), p))).toBe(true);
    }
  });

  it("returns fewer than N when the pool is small", () => {
    const p = prefs({ restrictions: ["vegan"], optionsPerMeal: 3 });
    const week = selectWeek(input({ prefs: p }), "2026-11-23");
    expect(week.slots.breakfast!.shown).toEqual([]);
  });

  it("ranks eaten recipes up and keeps one never-eaten option last", () => {
    const logs = ["2026-11-17", "2026-11-18", "2026-11-19"].map((d) => ate("co_lu_04", d));
    const week = selectWeek(input({ logs }), "2026-11-23");
    expect(week.slots.lunch!.shown[0]).toBe("co_lu_04");
    expect(rankSlot("lunch", input({ logs })).find((r) => r.id === week.slots.lunch!.shown[1])!.eaten).toBe(0);
  });

  it("carries over at most one favorite from last week", () => {
    const logs = ["co_lu_01", "co_lu_04"].flatMap((id) =>
      ["2026-11-17", "2026-11-18", "2026-11-19"].map((d) => ate(id, d)),
    );
    const last: WeekSet = { week: "2026-11-16", slots: { lunch: { shown: ["co_lu_01", "co_lu_04"], swapped: [] } } };
    const week = selectWeek(input({ logs, pastWeeks: [last] }), "2026-11-23");
    expect(week.slots.lunch!.shown.filter((id) => last.slots.lunch!.shown.includes(id)).length).toBe(1);
  });

  it("cools down a recipe swapped twice and never eaten", () => {
    const last: WeekSet = { week: "2026-11-16", slots: { lunch: { shown: [], swapped: ["co_lu_02", "co_lu_02"] } } };
    expect(rankSlot("lunch", input({ pastWeeks: [last] })).find((r) => r.id === "co_lu_02")!.cooled).toBe(true);
  });

  it("keeps current cards and only refills removed ones", () => {
    const first = selectWeek(input(), "2026-11-23");
    const kept = first.slots.lunch!.shown[0]!;
    const removed = first.slots.lunch!.shown[1]!;
    const again = selectWeek(input({ current: first, prefs: prefs({ hidden: [removed] }) }), "2026-11-23");
    expect(again.slots.lunch!.shown[0]).toBe(kept);
    expect(again.slots.lunch!.shown).not.toContain(removed);
  });

  it("swaps to a recipe not shown or swapped this week", () => {
    const current = selectWeek(input(), "2026-11-23");
    const next = nextEligible("lunch", { ...input(), current });
    expect(next).not.toBeNull();
    expect(current.slots.lunch!.shown).not.toContain(next);
  });
});

describe("plate and adherence", () => {
  it("fat loss keeps one starch hand; build_muscle adds carbs and fat", () => {
    expect(plateFor(recipe("co_lu_01"), "lunch", "fat_loss", 28)).toEqual([1, 2, 1, 1]);
    expect(plateFor(recipe("co_lu_01"), "lunch", "build_muscle", 45)).toEqual([2, 2, 2, 2]);
    expect(plateFor(recipe("co_sn_01"), "snack", "fat_loss", 28)).toEqual([0.5, 1, 0, 0]);
  });

  it("plate match needs a protein, one starch and no sugary drink", () => {
    expect(plateMatch(["chicken", "rice", "lettuce"], "lunch")).toBe(true);
    expect(plateMatch(["bandeja_paisa"], "lunch")).toBe(false);
    expect(plateMatch(["chicken", "sugary_drink"], "lunch")).toBe(false);
    expect(plateMatch(["fruit"], "snack")).toBe(true);
    expect(plateMatch(["other"], "lunch")).toBeNull();
  });

  it("derives 1–3 from meals; skips never count", () => {
    const skip: MealLog = { ...ate("x", "2026-11-23"), outcome: "skipped", recipeId: null };
    const off: MealLog = { ...ate("x", "2026-11-23"), outcome: "other", recipeId: null, plateMatch: false };
    expect(deriveAdherence([])).toBeNull();
    expect(deriveAdherence([skip])).toBeNull();
    expect(deriveAdherence([ate("a", "d"), ate("b", "d"), ate("c", "d"), skip])).toBe(3);
    expect(deriveAdherence([ate("a", "d"), off])).toBe(2);
    expect(deriveAdherence([off, off, ate("a", "d")])).toBe(1);
  });
});

describe("mealsModeFor", () => {
  const none = { ed: false, lowEa: false, clinical: false, obstetric: false };

  it("is fully on with no branch", () => {
    expect(mealsModeFor(none, "fat_loss")).toEqual({ options: "on", log: true, portions: "hands", history: true, plateGoal: "fat_loss" });
  });

  it("ed shows ideas only, no amounts, no log, no history", () => {
    expect(mealsModeFor({ ...none, ed: true, lowEa: true }, "fat_loss")).toEqual({ options: "ideas", log: false, portions: "none", history: false, plateGoal: "health" });
  });

  it("clinical turns options off whatever else is active", () => {
    expect(mealsModeFor({ ...none, lowEa: true, clinical: true }, "fat_loss").options).toBe("off");
  });
});
