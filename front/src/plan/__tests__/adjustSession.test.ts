// Libraries
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Utils
import { adjustSession } from "../adjustSession";
import { generatePlan } from "../generatePlan";
import { weeklyReview, hasChronicShortSleep } from "../weeklyReview";
import type { GeneratePlanInputs } from "../types";
import type { PlanTemplates } from "../templates";

const REPO_ROOT = join(__dirname, "../../../..");
const TEMPLATES_PATH = join(REPO_ROOT, "rulesets/plan/plan_templates.v1.json");

const templates = JSON.parse(readFileSync(TEMPLATES_PATH, "utf8")) as PlanTemplates;

const inputs: GeneratePlanInputs = {
  goal: "build_muscle",
  training_status: "novice",
  days_per_week: 3,
  session_minutes: 60,
  equipment: "full_gym",
  training_weekdays: [1, 3, 5],
  recurring_activities: [],
  effective_screening_status: "cleared",
};

describe("adjustSession", () => {
  const plan = generatePlan(inputs, templates);
  const session = plan.weeks[0]?.sessions.find((item) => item.kind === "strength");

  it("green high is as planned with progression", () => {
    expect(session).toBeDefined();
    const adjusted = adjustSession(session!, "green", "high", [], templates);
    expect(adjusted.mode).toBe("as_planned");
    expect(adjusted.progression_allowed).toBe(true);
    expect(adjusted.copy_key).toBeNull();
    expect(adjusted.session.exercises[0]?.sets).toBe(session!.exercises[0]?.sets);
  });

  it("green low is as planned without top sets", () => {
    const adjusted = adjustSession(session!, "green", "low", [], templates);
    expect(adjusted.mode).toBe("as_planned");
    expect(adjusted.progression_allowed).toBe(false);
    expect(adjusted.no_top_sets).toBe(true);
    expect(adjusted.copy_key).toBe("training.adjust.greenLow");
  });

  it("yellow trims sets and raises RIR", () => {
    const adjusted = adjustSession(session!, "yellow", "medium", [], templates);
    expect(adjusted.mode).toBe("trim");
    expect(adjusted.keep_loads).toBe(true);
    expect(adjusted.copy_key).toBe("training.adjust.yellow");
    const original = session!.exercises[0]!;
    const next = adjusted.session.exercises[0]!;
    expect(next.sets).toBeLessThan(original.sets);
    expect(next.rir_min).toBeGreaterThanOrEqual(2);
  });

  it("red medium is a recovery session at half volume", () => {
    const adjusted = adjustSession(session!, "red", "medium", [], templates);
    expect(adjusted.mode).toBe("recovery");
    expect(adjusted.session.kind).toBe("recovery");
    expect(adjusted.session.planned_minutes).toBeLessThanOrEqual(40);
    expect(adjusted.session.planned_minutes).toBeGreaterThanOrEqual(20);
    expect(adjusted.session.exercises[0]?.rir_min).toBeGreaterThanOrEqual(4);
  });

  it("red low is light or rest", () => {
    const adjusted = adjustSession(session!, "red", "low", [], templates);
    expect(adjusted.mode).toBe("light_or_rest");
    expect(adjusted.session.exercises).toHaveLength(0);
  });

  it("pain areas swap or keep exercises when no pain-free substitute exists", () => {
    const adjusted = adjustSession(session!, "green", "high", ["knee"], templates);
    const ids = adjusted.session.exercises.map((item) => item.id);
    if (ids.includes("barbell_back_squat")) {
      expect(adjusted.unresolved_pain_exercise_ids).toContain("barbell_back_squat");
      expect(adjusted.copy_key).toBe("training.adjust.painUnresolved");
    }
  });

  it("keeps exercise when no safe substitute exists", () => {
    const painfulSession: typeof session = {
      ...session!,
      exercises: [{ ...session!.exercises[0]!, id: "unknown_pain_ex", name_key: "plan.exercise.unknown" }],
    };
    const adjusted = adjustSession(
      painfulSession,
      "green",
      "high",
      ["knee"],
      {
        ...templates,
        exercise_catalog: [
          ...templates.exercise_catalog,
          {
            id: "unknown_pain_ex",
            name_key: "plan.exercise.unknown",
            equipment: ["full_gym"],
            movement: "squat",
            muscles_primary: ["quads"],
            muscles_secondary: [],
            loads_area: ["knee"],
            substitutions: [],
          },
        ],
      },
    );
    expect(adjusted.session.exercises.some((item) => item.id === "unknown_pain_ex")).toBe(true);
    expect(adjusted.unresolved_pain_exercise_ids).toContain("unknown_pain_ex");
  });
});

describe("weeklyReview", () => {
  it("keeps a progressing week", () => {
    expect(
      weeklyReview({
        progressing: true,
        stalledWeeks: 0,
        goodRecovery: true,
        yellowRedDays: 1,
        liftsDown: false,
      }),
    ).toBe("keep");
  });

  it("requests a proposal when lifts trend down", () => {
    expect(
      weeklyReview({
        progressing: true,
        stalledWeeks: 0,
        goodRecovery: true,
        yellowRedDays: 0,
        liftsDown: true,
      }),
    ).toBe("request_proposal");
  });

  it("requests a proposal when stalled with good recovery", () => {
    expect(
      weeklyReview({
        progressing: false,
        stalledWeeks: 2,
        goodRecovery: true,
        yellowRedDays: 0,
        liftsDown: false,
      }),
    ).toBe("request_proposal");
  });

  it("requests a proposal after three yellow/red days", () => {
    expect(
      weeklyReview({
        progressing: true,
        stalledWeeks: 0,
        goodRecovery: false,
        yellowRedDays: 3,
        liftsDown: false,
      }),
    ).toBe("request_proposal");
  });

  it("flags chronic short sleep at ≥ 1 h under baseline", () => {
    expect(hasChronicShortSleep(6, 8)).toBe(true);
    expect(hasChronicShortSleep(7.5, 8)).toBe(false);
  });
});
