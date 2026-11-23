import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { closeMesocycle, weekTwoReview } from "@/plan/closeMesocycle";

const REPO_ROOT = join(__dirname, "../../../..");
const FIXTURES_DIR = join(REPO_ROOT, "rulesets/closing/fixtures");

describe("closeMesocycle parity", () => {
  const fixtures = readdirSync(FIXTURES_DIR)
    .filter((name) => name.endsWith(".json"))
    .sort();

  it.each(fixtures)("%s", (filename) => {
    const fixture = JSON.parse(readFileSync(join(FIXTURES_DIR, filename), "utf8")) as {
      inputs: Record<string, number | boolean>;
      expected: { decision_code: string };
      mode?: string;
    };
    const result =
      fixture.mode === "week2"
        ? weekTwoReview(fixture.inputs)
        : closeMesocycle(fixture.inputs);
    expect(result.decision_code).toBe(fixture.expected.decision_code);
  });
});