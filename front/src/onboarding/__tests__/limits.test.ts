// Utils
import {
  ACTIVITY_EFFORT_OPTIONS,
  ACTIVITY_KIND_OPTIONS,
  ACTIVITY_MINUTES_MAX,
  ACTIVITY_MINUTES_MIN,
  BIRTH_YEAR_MIN,
  DAYS_PER_WEEK_MAX,
  DAYS_PER_WEEK_MIN,
  EQUIPMENT_OPTIONS,
  GOAL_OPTIONS,
  HEIGHT_CM_MAX,
  HEIGHT_CM_MIN,
  MIN_AGE_YEARS,
  RECURRING_ACTIVITIES_MAX,
  SESSION_MINUTES_OPTIONS,
  SEX_OPTIONS,
  SLEEP_BASELINE_HOURS_MAX,
  SLEEP_BASELINE_HOURS_MIN,
  SLEEP_BASELINE_HOURS_STEP,
  TRAINING_EXPERIENCE_OPTIONS,
  WEEKDAY_MAX,
  WEEKDAY_MIN,
  WEIGHT_KG_DECIMALS,
  WEIGHT_KG_MAX,
  WEIGHT_KG_MIN,
} from "../limits";

describe("onboarding limits (TRD §7.3)", () => {
  it("matches the shared literal table", () => {
    expect(BIRTH_YEAR_MIN).toBe(1920);
    expect(MIN_AGE_YEARS).toBe(18);
    expect(SEX_OPTIONS).toEqual(["female", "male", "prefer_not_to_say"]);
    expect(WEIGHT_KG_MIN).toBe(30.0);
    expect(WEIGHT_KG_MAX).toBe(250.0);
    expect(WEIGHT_KG_DECIMALS).toBe(1);
    expect(HEIGHT_CM_MIN).toBe(120);
    expect(HEIGHT_CM_MAX).toBe(230);
    expect(GOAL_OPTIONS).toEqual([
      "build_muscle",
      "recomposition",
      "fat_loss",
      "health",
      "performance",
    ]);
    expect(TRAINING_EXPERIENCE_OPTIONS).toEqual(["novice", "intermediate", "advanced"]);
    expect(DAYS_PER_WEEK_MIN).toBe(2);
    expect(DAYS_PER_WEEK_MAX).toBe(6);
    expect(SESSION_MINUTES_OPTIONS).toEqual([30, 45, 60, 75]);
    expect(EQUIPMENT_OPTIONS).toEqual(["full_gym", "home_dumbbells", "bodyweight"]);
    expect(RECURRING_ACTIVITIES_MAX).toBe(4);
    expect(ACTIVITY_KIND_OPTIONS).toEqual(["running", "team_sport", "crossfit", "physical_job"]);
    expect(ACTIVITY_EFFORT_OPTIONS).toEqual(["easy", "moderate", "hard"]);
    expect(ACTIVITY_MINUTES_MIN).toBe(10);
    expect(ACTIVITY_MINUTES_MAX).toBe(720);
    expect(WEEKDAY_MIN).toBe(1);
    expect(WEEKDAY_MAX).toBe(7);
    expect(SLEEP_BASELINE_HOURS_MIN).toBe(5.0);
    expect(SLEEP_BASELINE_HOURS_MAX).toBe(10.0);
    expect(SLEEP_BASELINE_HOURS_STEP).toBe(0.5);
  });
});
