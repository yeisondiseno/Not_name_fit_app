// Libraries
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Utils
import { canonicalJson, hashValue } from "../canonical";
import { adjustSession } from "../adjustSession";
import { generatePlan } from "../generatePlan";
import type {
  BandName,
  ConfidenceName,
  GeneratePlanInputs,
  PlanExercise,
  PlanSession,
  SessionKind,
} from "../types";
import type { PlanTemplates } from "../templates";

const REPO_ROOT = join(__dirname, "../../../..");
const TEMPLATES_PATH = join(REPO_ROOT, "rulesets/plan/plan_templates.v1.json");
const FIXTURES_DIR = join(REPO_ROOT, "rulesets/plan/fixtures");

type FixtureExpected = {
  session_count: number;
  session_kinds: SessionKind[];
  session_name_keys: string[];
  mesocycle_weeks: number;
  sets_per_exercise?: number;
  no_lower_before_weekday?: number;
  recurring_block_weekday?: number;
  no_strength_plan?: boolean;
};

type Fixture = {
  name: string;
  template_version: string;
  inputs: GeneratePlanInputs;
  expected: FixtureExpected;
};

const HARD_LOWER = ["squat", "hinge"];

const loadTemplates = (): PlanTemplates =>
  JSON.parse(readFileSync(TEMPLATES_PATH, "utf8")) as PlanTemplates;

const allFixtures: string[] = readdirSync(FIXTURES_DIR)
  .filter((name: string) => name.endsWith(".json"))
  .sort();
const generateFixtures = allFixtures.filter((name) => !name.startsWith("adjust_"));
const adjustFixtures = allFixtures.filter((name) => name.startsWith("adjust_"));

const week1Strength = (plan: ReturnType<typeof generatePlan>) =>
  (plan.weeks[0]?.sessions ?? []).filter((session) => session.kind === "strength");

const compounds = (exercises: PlanExercise[], templates: PlanTemplates): PlanExercise[] =>
  exercises.filter((item) => templates.generator_rules.compound_movements.includes(item.movement));

describe("plan generator parity", () => {
  const templates = loadTemplates();

  it("has shared fixtures", () => {
    expect(generateFixtures.length).toBeGreaterThanOrEqual(4);
  });

  it("canonicalJson sorts keys and hashes stably", () => {
    const left = canonicalJson({ b: 1, a: { d: 2, c: 3 } });
    const right = canonicalJson({ a: { c: 3, d: 2 }, b: 1 });
    expect(left).toBe('{"a":{"c":3,"d":2},"b":1}');
    expect(right).toBe(left);
    expect(hashValue({ schema: "training_plan.v0" })).toHaveLength(64);
  });

  for (const fileName of generateFixtures) {
    it(`${fileName} matches expected output`, () => {
      const fixture = JSON.parse(readFileSync(join(FIXTURES_DIR, fileName), "utf8")) as Fixture;
      expect(fixture.template_version).toBe(templates.version);

      const plan = generatePlan(fixture.inputs, templates);
      expect(plan.schema).toBe("training_plan.v0");
      expect(plan.template_version).toBe(templates.version);
      expect(plan.generator_version).toBe(templates.generator_version);
      expect(plan.mesocycle_weeks).toBe(fixture.expected.mesocycle_weeks);
      expect(plan.screening.status).toBe(fixture.inputs.effective_screening_status);

      const strength = week1Strength(plan);
      expect(strength).toHaveLength(fixture.expected.session_count);

      if (fixture.expected.no_strength_plan) {
        expect(plan.plan_name_key).toBe(templates.light_activity.plan_name_key);
        const light = plan.weeks[0]?.sessions[0];
        expect(light?.kind).toBe(fixture.expected.session_kinds[0]);
        expect(light?.name_key).toBe(fixture.expected.session_name_keys[0]);
        expect(strength).toHaveLength(0);
        return;
      }

      expect(strength.map((session) => session.kind)).toEqual(fixture.expected.session_kinds);
      expect(strength.map((session) => session.name_key)).toEqual(fixture.expected.session_name_keys);

      if (fixture.expected.sets_per_exercise !== undefined) {
        const firstCompounds = compounds(strength[0]?.exercises ?? [], templates);
        expect(firstCompounds[0]?.sets).toBe(fixture.expected.sets_per_exercise);
      }

      if (fixture.expected.no_lower_before_weekday !== undefined) {
        const blocked = (plan.weeks[0]?.sessions ?? []).find(
          (session) =>
            session.weekday === fixture.expected.no_lower_before_weekday &&
            session.kind === "strength",
        );
        expect(blocked).toBeDefined();
        const lower = (blocked?.exercises ?? []).filter((item) => HARD_LOWER.includes(item.movement));
        expect(lower).toHaveLength(0);
      }

      if (fixture.expected.recurring_block_weekday !== undefined) {
        const block = (plan.weeks[0]?.sessions ?? []).find(
          (session) =>
            session.kind === "recurring_block" &&
            session.weekday === fixture.expected.recurring_block_weekday,
        );
        expect(block).toBeDefined();
      }

      const last = plan.weeks[plan.weeks.length - 1];
      expect(last?.is_deload).toBe(true);
      expect(last?.sessions.some((session) => session.kind === "deload")).toBe(true);
    });
  }
});

type AdjustFixture = {
  name: string;
  template_version: string;
  band: BandName;
  confidence: ConfidenceName;
  pain_areas: string[];
  session: PlanSession;
  expected: {
    adjustment_key: string;
    kind?: SessionKind;
    name_key?: string;
    sets?: number;
    rir_min?: number;
    rir_max?: number;
    sets_removed?: number;
    planned_minutes?: number;
    progression_allowed?: boolean;
    no_top_sets?: boolean;
    exercise_id?: string;
    exercise_count?: number;
  };
};

describe("adjustSession parity", () => {
  const templates = loadTemplates();

  for (const fileName of adjustFixtures) {
    it(`${fileName} matches expected output`, () => {
      const fixture = JSON.parse(readFileSync(join(FIXTURES_DIR, fileName), "utf8")) as AdjustFixture;
      expect(fixture.template_version).toBe(templates.version);
      const adjusted = adjustSession(
        fixture.session,
        fixture.band,
        fixture.confidence,
        fixture.pain_areas,
        templates,
      );
      expect(adjusted.mode).toBe(fixture.expected.adjustment_key);
      if (fixture.expected.kind) {
        expect(adjusted.session.kind).toBe(fixture.expected.kind);
      }
      if (fixture.expected.name_key) {
        expect(adjusted.session.name_key).toBe(fixture.expected.name_key);
      }
      if (fixture.expected.progression_allowed !== undefined) {
        expect(adjusted.progression_allowed).toBe(fixture.expected.progression_allowed);
      }
      if (fixture.expected.no_top_sets !== undefined) {
        expect(adjusted.no_top_sets).toBe(fixture.expected.no_top_sets);
      }
      if (fixture.expected.planned_minutes !== undefined) {
        expect(adjusted.session.planned_minutes).toBe(fixture.expected.planned_minutes);
      }
      if (fixture.expected.exercise_count !== undefined) {
        expect(adjusted.session.exercises).toHaveLength(fixture.expected.exercise_count);
      }
      const first = adjusted.session.exercises[0];
      if (fixture.expected.sets !== undefined) {
        expect(first?.sets).toBe(fixture.expected.sets);
      }
      if (fixture.expected.rir_min !== undefined) {
        expect(first?.rir_min).toBe(fixture.expected.rir_min);
      }
      if (fixture.expected.rir_max !== undefined) {
        expect(first?.rir_max).toBe(fixture.expected.rir_max);
      }
      if (fixture.expected.sets_removed !== undefined) {
        expect(adjusted.copy_params.setsRemoved).toBe(fixture.expected.sets_removed);
      }
      if (fixture.expected.exercise_id) {
        expect(first?.id).toBe(fixture.expected.exercise_id);
      }
    });
  }
});
