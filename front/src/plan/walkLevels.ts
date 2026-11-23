/** Twin of `back/app/modules/plan/domain/walk_levels.py` (TRD §5.1, app-flow §5.1). */

import rules from "../../assets/rulesets/plan/walk_levels.v1.json";

export type WalkLevel = 1 | 2 | 3;

export type WalkLevelInputs = {
  chosen_level?: WalkLevel | null;
  food_setup_completed: boolean;
  ed_signals: boolean;
  low_ea_signals: boolean;
  obstetric_or_lactation: boolean;
  clinical_exclusion: boolean;
  effective_screening_status: "cleared" | "limited";
  band: "green" | "yellow" | "red";
  strength_days_per_week: 2 | 3 | 4;
};

export type WalkLevelResult = {
  offered_levels: WalkLevel[];
  default_level: WalkLevel;
  show_targets: boolean;
  show_weekly_total: boolean;
  weekly_goal_days: number;
  short_walks_enabled: boolean;
  full_walk_target_minutes: number;
  short_walk_target_minutes: number;
  counts_as_walk_day_minutes: number;
};

type Rules = typeof rules;

type WalkLevel1Spec = {
  full_walk_minutes: number;
  full_walk_ramp_per_week_minutes: number;
  full_walk_cap_minutes: number;
  short_walk_minutes: number;
  short_walk_after_ramp_minutes: number;
};

type WalkLevelOtherSpec = {
  full_walk_minutes: number;
  short_walk_minutes: number;
};

const RULES = rules as Rules;

const rulesDefaultLevel = (): WalkLevel => {
  const raw = RULES.default_level;
  return raw === 1 || raw === 2 || raw === 3 ? raw : 2;
};

const level3Blocked = (input: WalkLevelInputs): boolean => {
  if (!input.food_setup_completed) {
    return true;
  }
  if (input.ed_signals || input.low_ea_signals) {
    return true;
  }
  if (input.obstetric_or_lactation || input.clinical_exclusion) {
    return true;
  }
  return false;
};

const fullWalkMinutes = (level: WalkLevel, rampWeek?: number): number => {
  if (level === 1) {
    const spec = RULES.levels["1"] as WalkLevel1Spec;
    const ramp = rampWeek ?? 0;
    const extra = spec.full_walk_ramp_per_week_minutes * ramp;
    return Math.min(spec.full_walk_cap_minutes, spec.full_walk_minutes + extra);
  }
  const spec = RULES.levels[String(level) as "2" | "3"] as WalkLevelOtherSpec;
  return spec.full_walk_minutes;
};

const shortWalkMinutes = (level: WalkLevel, rampWeek?: number): number => {
  if (level === 1) {
    const spec = RULES.levels["1"] as WalkLevel1Spec;
    if (rampWeek !== undefined) {
      const full = fullWalkMinutes(1, rampWeek);
      if (full >= spec.full_walk_cap_minutes) {
        return spec.short_walk_after_ramp_minutes;
      }
    }
    return spec.short_walk_minutes;
  }
  const spec = RULES.levels[String(level) as "2" | "3"] as WalkLevelOtherSpec;
  return spec.short_walk_minutes;
};

export const evaluateWalkLevels = (
  input: WalkLevelInputs,
  rampWeek = 0,
): WalkLevelResult => {
  const offered: WalkLevel[] = [1, 2];
  if (!level3Blocked(input)) {
    offered.push(3);
  }
  const fallback = rulesDefaultLevel();
  const chosen: WalkLevel = input.chosen_level ?? fallback;
  const defaultLevel: WalkLevel = offered.includes(chosen) ? chosen : fallback;
  const showTargets = !input.ed_signals;
  const showWeeklyTotal = !input.ed_signals;
  const shortEnabled = !input.low_ea_signals && input.band !== "red";
  let weeklyGoal = RULES.weekly_goal_days;
  if (input.low_ea_signals) {
    const s = input.strength_days_per_week;
    weeklyGoal = s === 2 ? 4 : s === 3 ? 3 : 2;
  }
  const levelForTargets: WalkLevel = offered.includes(defaultLevel) ? defaultLevel : 2;
  return {
    offered_levels: offered,
    default_level: defaultLevel,
    show_targets: showTargets,
    show_weekly_total: showWeeklyTotal,
    weekly_goal_days: input.ed_signals ? 0 : weeklyGoal,
    short_walks_enabled: shortEnabled,
    full_walk_target_minutes: fullWalkMinutes(levelForTargets, rampWeek),
    short_walk_target_minutes: shortWalkMinutes(levelForTargets, rampWeek),
    counts_as_walk_day_minutes: RULES.counts_as_walk_day_minutes,
  };
};