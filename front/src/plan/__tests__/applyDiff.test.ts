// Libraries
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Utils
import { validateDiffDocument } from "../applyDiff";

const REPO_ROOT = join(__dirname, "../../../..");
const FIXTURES_DIR = join(REPO_ROOT, "rulesets/proposals/fixtures");

type Fixture = {
  name: string;
  document: unknown;
  expected: { valid: boolean };
};

const fixtureFiles = readdirSync(FIXTURES_DIR)
  .filter((name) => name.endsWith(".json"))
  .sort();

describe("proposal diff parity", () => {
  it("has shared fixtures", () => {
    expect(fixtureFiles.length).toBeGreaterThanOrEqual(5);
  });

  for (const fileName of fixtureFiles) {
    it(`${fileName} matches validation expectation`, () => {
      const fixture = JSON.parse(
        readFileSync(join(FIXTURES_DIR, fileName), "utf8"),
      ) as Fixture;
      const result = validateDiffDocument(fixture.document);
      expect(result.valid).toBe(fixture.expected.valid);
    });
  }
});
