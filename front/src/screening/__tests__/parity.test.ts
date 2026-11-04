// Libraries
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Utils
import { deriveStatus, InvalidAnswersError, type Questionnaire } from "../deriveStatus";

const REPO_ROOT = join(__dirname, "../../../..");
const RULESET_PATH = join(REPO_ROOT, "rulesets/screening/parq7.v1.json");
const FIXTURES_DIR = join(REPO_ROOT, "rulesets/screening/fixtures");

type Fixture = {
  questionnaire_version: string;
  answers: Record<string, unknown>;
  expected:
    | { status: string; flagged: string[]; requires_obstetric_clearance: boolean }
    | { error: string };
};

const loadQuestionnaire = (): Questionnaire =>
  JSON.parse(readFileSync(RULESET_PATH, "utf8")) as Questionnaire;

const fixtureFiles = readdirSync(FIXTURES_DIR)
  .filter((name) => name.endsWith(".json"))
  .sort();

describe("screening ruleset parity", () => {
  const questionnaire = loadQuestionnaire();

  it("has shared fixtures", () => {
    expect(fixtureFiles.length).toBeGreaterThanOrEqual(8);
  });

  for (const fileName of fixtureFiles) {
    it(`${fileName} matches expected output`, () => {
      const fixture = JSON.parse(
        readFileSync(join(FIXTURES_DIR, fileName), "utf8"),
      ) as Fixture;
      expect(fixture.questionnaire_version).toBe(questionnaire.version);

      if ("error" in fixture.expected) {
        expect(() => deriveStatus(questionnaire, fixture.answers)).toThrow(InvalidAnswersError);
        return;
      }

      const actual = deriveStatus(questionnaire, fixture.answers);
      expect(actual.status).toBe(fixture.expected.status);
      expect(actual.flagged).toEqual(fixture.expected.flagged);
      expect(actual.requires_obstetric_clearance).toBe(
        fixture.expected.requires_obstetric_clearance,
      );
    });
  }
});
