import { computeDayKinds } from "@/plan/dayKinds";
import { routineForDay } from "@/plan/routineForDay";
import type { LocalTrainingPlan } from "@/domain/types";

const planBase = (): LocalTrainingPlan => ({
  id: "p1",
  userId: "u1",
  clientId: "c1",
  version: 1,
  status: "active",
  templateVersion: "plan_templates.v2",
  generatorVersion: "2.0.0",
  inputsSnapshot: JSON.stringify({ days_per_week: 3 }),
  inputsHash: "h1",
  outputHash: "h2",
  mesocycleWeeks: 4,
  startsOn: "2026-03-02",
  endsOn: "2026-03-29",
  walkLevel: 2,
  dayKindsJson: JSON.stringify(computeDayKinds([1, 3, 5], 3)),
  updatedAt: "2026-03-02T00:00:00.000Z",
  deletedAt: null,
});

describe("routineForDay", () => {
  it("lists strength + short walk on strength weekday when below weekly goal", () => {
    const plan = planBase();
    const result = routineForDay({
      logicalDate: "2026-03-02",
      plan,
      band: "green",
      confidence: "high",
      screeningStatus: "cleared",
      accountLimited: false,
      foodFlags: {
        foodSetupCompleted: true,
        edSignals: false,
        lowEaSignals: false,
        obstetricOrLactation: false,
        clinicalExclusion: false,
      },
      todaySessions: [
        {
          id: "s1",
          planId: "p1",
          userId: "u1",
          clientId: "sess1",
          weekIndex: 1,
          dayIndex: 1,
          weekday: 1,
          scheduledOn: "2026-03-02",
          kind: "strength",
          nameKey: "plan.session.fullBodyA",
          plannedMinutes: 60,
          exercises: "[]",
          recurringActivityId: null,
          priority: false,
          movedFrom: null,
          updatedAt: "2026-03-02T00:00:00.000Z",
          deletedAt: null,
        },
      ],
      logsBySession: {},
      walkLog: null,
      complementaryLog: null,
      restLog: null,
      walkDaysThisWeek: 0,
    });
    expect(result.items.some((item) => item.kind === "strength")).toBe(true);
    expect(result.items.some((item) => item.kind === "walk" && item.shortWalk)).toBe(true);
    expect(result.items[0]?.isPrimary).toBe(true);
  });

  it("replaces complementary day with rest when band is red", () => {
    const plan = planBase();
    const result = routineForDay({
      logicalDate: "2026-03-03",
      plan,
      band: "red",
      confidence: "high",
      screeningStatus: "cleared",
      accountLimited: false,
      foodFlags: {
        foodSetupCompleted: true,
        edSignals: false,
        lowEaSignals: false,
        obstetricOrLactation: false,
        clinicalExclusion: false,
      },
      todaySessions: [],
      logsBySession: {},
      walkLog: null,
      complementaryLog: null,
      restLog: null,
      walkDaysThisWeek: 0,
    });
    expect(result.items).toHaveLength(1);
    expect(result.items[0]?.kind).toBe("rest");
  });
});