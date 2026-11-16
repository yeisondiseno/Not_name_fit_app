import { computeDayKinds } from "@/plan/dayKinds";
import { routineForDay } from "@/plan/routineForDay";

describe("routine Today rules", () => {
  it("marks day closed when every item is complete", () => {
    const dayKinds = computeDayKinds([1, 3, 5], 3);
    const result = routineForDay({
      logicalDate: "2026-03-07",
      plan: {
        id: "p",
        userId: "u",
        clientId: "c",
        version: 1,
        status: "active",
        templateVersion: "plan_templates.v2",
        generatorVersion: "2.0.0",
        inputsSnapshot: '{"days_per_week":3}',
        inputsHash: "h",
        outputHash: "o",
        mesocycleWeeks: 4,
        startsOn: "2026-03-02",
        endsOn: "2026-03-29",
        walkLevel: 2,
        dayKindsJson: JSON.stringify(dayKinds),
        updatedAt: "2026-03-01T00:00:00Z",
        deletedAt: null,
      },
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
      todaySessions: [],
      logsBySession: {},
      walkLog: null,
      complementaryLog: null,
      restLog: { id: "r", userId: "u", clientId: "rc", date: "2026-03-07", updatedAt: "x", deletedAt: null },
      walkDaysThisWeek: 0,
    });
    expect(result.dayClosed).toBe(true);
  });
});