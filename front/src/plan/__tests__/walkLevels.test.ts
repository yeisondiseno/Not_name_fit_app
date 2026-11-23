import { evaluateWalkLevels } from "@/plan/walkLevels";

const base = {
  food_setup_completed: true,
  ed_signals: false,
  low_ea_signals: false,
  obstetric_or_lactation: false,
  clinical_exclusion: false,
  effective_screening_status: "cleared" as const,
  band: "green" as const,
  strength_days_per_week: 3 as const,
};

describe("evaluateWalkLevels", () => {
  it("defaults to level 2 and offers 1–3 when food setup is complete", () => {
    const result = evaluateWalkLevels({ ...base, chosen_level: null });
    expect(result.default_level).toBe(2);
    expect(result.offered_levels).toEqual([1, 2, 3]);
    expect(result.full_walk_target_minutes).toBe(30);
    expect(result.short_walk_target_minutes).toBe(15);
  });

  it("hides level 3 and targets when ed_signals", () => {
    const result = evaluateWalkLevels({ ...base, ed_signals: true });
    expect(result.offered_levels).toEqual([1, 2]);
    expect(result.show_targets).toBe(false);
    expect(result.weekly_goal_days).toBe(0);
  });

  it("disables short walks and caps goal for low_ea_signals", () => {
    const result = evaluateWalkLevels({
      ...base,
      low_ea_signals: true,
      strength_days_per_week: 3,
    });
    expect(result.short_walks_enabled).toBe(false);
    expect(result.weekly_goal_days).toBe(3);
  });
});