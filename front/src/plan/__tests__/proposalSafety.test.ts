// Libraries
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Utils
import { applyDiff } from "../applyDiff";
import { generatePlan } from "../generatePlan";
import { bundledPlanTemplates } from "../templates";
import { validateAppliedPlan } from "../validateProposalSafety";
import type { GeneratePlanInputs } from "../types";
import type { ProposalDiffDocument } from "../proposalTypes";

const REPO_ROOT = join(__dirname, "../../../..");
const FIXTURES_DIR = join(REPO_ROOT, "rulesets/proposals/safety_fixtures");

type SafetyFixture = {
  name: string;
  inputs: GeneratePlanInputs;
  pain_areas: string[];
  document: ProposalDiffDocument;
  expected: { valid: boolean; code?: string };
};

const fixtureFiles = readdirSync(FIXTURES_DIR)
  .filter((name) => name.endsWith(".json"))
  .sort();

describe("proposal safety parity", () => {
  it("has shared safety fixtures", () => {
    expect(fixtureFiles.length).toBeGreaterThanOrEqual(3);
  });

  for (const fileName of fixtureFiles) {
    it(`${fileName} matches safety expectation`, () => {
      const fixture = JSON.parse(
        readFileSync(join(FIXTURES_DIR, fileName), "utf8"),
      ) as SafetyFixture;
      const templates = bundledPlanTemplates;
      const baseline = generatePlan(fixture.inputs, templates);
      const applied = applyDiff(baseline, fixture.document);
      expect(applied.ok).toBe(true);
      if (!applied.ok) {
        return;
      }
      const result = validateAppliedPlan(baseline, applied.plan, {
        equipment: fixture.inputs.equipment,
        sessionMinutes: fixture.inputs.session_minutes,
        painAreas: fixture.pain_areas ?? [],
        templates,
      });
      expect(result.valid).toBe(fixture.expected.valid);
      if (!fixture.expected.valid) {
        expect(result.valid).toBe(false);
        if (!result.valid) {
          expect(result.code).toBe(fixture.expected.code);
        }
      }
    });
  }
});
