// Libraries
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Utils
import { computeScore } from "../computeScore";
import type { RecoveryRuleset, ScoreInputs } from "../types";

// Constants
const REPO_ROOT = join(__dirname, "../../../..");
const RULESET_PATH = join(REPO_ROOT, "rulesets/recovery_ruleset.json");
const FIXTURES_DIR = join(REPO_ROOT, "rulesets/fixtures");

type Fixture = {
  name: string;
  ruleset_version: string;
  inputs: ScoreInputs;
  expected: {
    value: number;
    band: string;
    confidence: string;
    factors: Record<string, number>;
  };
};

const loadRuleset = (): RecoveryRuleset =>
  JSON.parse(readFileSync(RULESET_PATH, "utf8")) as RecoveryRuleset;

const fixtureFiles: string[] = readdirSync(FIXTURES_DIR)
  .filter((name: string) => name.endsWith(".json"))
  .sort();

describe("recovery ruleset parity", () => {
  const ruleset = loadRuleset();

  it("has shared fixtures", () => {
    expect(fixtureFiles.length).toBeGreaterThanOrEqual(4);
  });

  for (const fileName of fixtureFiles) {
    it(`${fileName} matches expected output`, () => {
      const fixture = JSON.parse(
        readFileSync(join(FIXTURES_DIR, fileName), "utf8"),
      ) as Fixture;

      expect(fixture.ruleset_version).toBe(ruleset.version);

      const actual = computeScore(fixture.inputs, ruleset);

      expect(actual.value).toBe(fixture.expected.value);
      expect(actual.band).toBe(fixture.expected.band);
      expect(actual.confidence).toBe(fixture.expected.confidence);
      expect(actual.factors).toEqual(fixture.expected.factors);
      expect(actual.ruleset_version).toBe(ruleset.version);
    });
  }
});
