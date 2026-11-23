import { readFileSync } from "node:fs";
import { join } from "node:path";

const REPO_ROOT = join(__dirname, "../../../..");
const TEMPLATES_PATH = join(REPO_ROOT, "rulesets/plan/plan_templates.v2.json");

const REQUIRED_KEYS = [
  "equipment_required",
  "load_type",
  "unit",
  "unilateral",
  "ladder_id",
  "ladder_step",
  "substitutes",
  "rest_class",
  "rep_range",
  "tempo",
  "cue_keys",
  "media_ref",
] as const;

type CatalogExercise = Record<string, unknown>;

describe("plan_templates.v2 exercise_catalog (slice 131)", () => {
  const templates = JSON.parse(readFileSync(TEMPLATES_PATH, "utf8")) as {
    version: string;
    exercise_catalog: CatalogExercise[];
  };

  it("pins catalog v2 version", () => {
    expect(templates.version).toBe("plan_templates.v2");
  });

  it.each(templates.exercise_catalog.map((row) => [row.id, row] as const))(
    "%s has full v2 catalog fields",
    (_id: unknown, ex: CatalogExercise) => {
      for (const key of REQUIRED_KEYS) {
        expect(ex).toHaveProperty(key);
      }
      expect(Array.isArray(ex.substitutes)).toBe(true);
      expect(Array.isArray(ex.cue_keys)).toBe(true);
      expect((ex.cue_keys as unknown[]).length).toBe(3);
    },
  );

  it("pull_up, dip and inverted_row require real equipment (not bodyweight-only)", () => {
    const byId = Object.fromEntries(
      templates.exercise_catalog.map((row) => [row.id, row]),
    ) as Record<string, CatalogExercise>;
    const pullUp = byId.pull_up?.equipment_required as {
      all_of: string[];
      any_of: string[];
    };
    const dip = byId.dip?.equipment_required as { all_of: string[]; any_of: string[] };
    const inverted = byId.inverted_row?.equipment_required as {
      all_of: string[];
      any_of: string[];
    };
    expect(pullUp.all_of).toContain("pull_up_bar");
    expect(dip.any_of.length + dip.all_of.length).toBeGreaterThan(0);
    expect(inverted.any_of).toEqual(expect.arrayContaining(["pull_up_bar", "sturdy_table"]));
  });
});