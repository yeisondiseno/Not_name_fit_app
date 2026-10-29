// Libraries
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Utils
import { computeAnchors } from "../computeAnchors";

const REPO_ROOT = join(__dirname, "../../../..");
const RULESET_PATH = join(REPO_ROOT, "rulesets/nutrition/anchors.v1.json");
const FIXTURES_DIR = join(REPO_ROOT, "rulesets/nutrition/fixtures");

type Fixture = {
  ruleset_version: string;
  inputs: {
    profile: { goal: string; weight_kg: number; height_cm: number };
    effective_screening_status: "cleared" | "limited";
    obstetric_flag: boolean;
  };
  expected: {
    effective_goal: string;
    phase_key: string;
    protein: {
      grams_per_meal_min: number;
      grams_per_meal_max: number;
      display_grams_per_meal: number;
      meals_per_day_min: number;
      meals_per_day_max: number;
      every_meal: boolean;
    };
    weight_rate: {
      enabled: boolean;
      kind: string;
      pct_min: number;
      pct_max: number;
    };
    anchor_copy_keys: string[];
    guardrails: {
      screening_limited: boolean;
      obstetric: boolean;
      weight_rate_hidden: boolean;
      weight_tracking_allowed: boolean;
      referral_copy_key: string | null;
    };
  };
};

const ruleset = JSON.parse(readFileSync(RULESET_PATH, "utf8"));
const fixtureFiles = readdirSync(FIXTURES_DIR)
  .filter((name) => name.endsWith(".json"))
  .sort();

describe("nutrition anchors parity", () => {
  it("has shared fixtures", () => {
    expect(fixtureFiles.length).toBeGreaterThanOrEqual(2);
  });

  for (const fileName of fixtureFiles) {
    it(`${fileName} matches expected output`, () => {
      const fixture = JSON.parse(
        readFileSync(join(FIXTURES_DIR, fileName), "utf8"),
      ) as Fixture;
      expect(fixture.ruleset_version).toBe(ruleset.version);

      const actual = computeAnchors({
        profile: fixture.inputs.profile as Fixture["inputs"]["profile"] & { goal: never },
        effectiveScreeningStatus: fixture.inputs.effective_screening_status,
        obstetricFlag: fixture.inputs.obstetric_flag,
        ruleset,
      });

      expect(actual.effective_goal).toBe(fixture.expected.effective_goal);
      expect(actual.phase_key).toBe(fixture.expected.phase_key);
      expect(actual.protein).toMatchObject(fixture.expected.protein);
      expect(actual.weight_rate.enabled).toBe(fixture.expected.weight_rate.enabled);
      expect(actual.weight_rate.kind).toBe(fixture.expected.weight_rate.kind);
      expect(actual.weight_rate.pct_min).toBe(fixture.expected.weight_rate.pct_min);
      expect(actual.weight_rate.pct_max).toBe(fixture.expected.weight_rate.pct_max);
      expect(actual.anchors.map((item) => item.copy_key)).toEqual(fixture.expected.anchor_copy_keys);
      expect(actual.guardrails).toEqual(fixture.expected.guardrails);
    });
  }
});
