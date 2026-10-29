// Utils
import { buildPlanSummary, mesocycleWeeksFor, splitForDays } from "../summary";

describe("plan reveal summary", () => {
  it("uses mesocycle weeks 4/6/8 by status", () => {
    expect(mesocycleWeeksFor("novice")).toBe(4);
    expect(mesocycleWeeksFor("intermediate")).toBe(6);
    expect(mesocycleWeeksFor("advanced")).toBe(8);
  });

  it("has a split for days 2 through 6", () => {
    for (const days of [2, 3, 4, 5, 6]) {
      const split = splitForDays(days);
      expect(split).toBeDefined();
      expect(split?.sessions).toHaveLength(days);
    }
  });

  it("maps weekdays onto session name keys", () => {
    const summary = buildPlanSummary({
      goal: "health",
      experience: "novice",
      daysPerWeek: 3,
      sessionMinutes: 60,
      equipment: "full_gym",
      weekdays: [1, 3, 5],
      limited: false,
    });
    expect(summary.mesocycleWeeks).toBe(4);
    expect(summary.week).toHaveLength(3);
    expect(summary.week[0]?.weekday).toBe(1);
    expect(summary.week[0]?.minutes).toBe(60);
  });
});
