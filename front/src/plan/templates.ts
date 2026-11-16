// Types
import type { TrainingExperience, UserGoal } from "@/domain/types";

import bundled from "../../assets/rulesets/plan/plan_templates.v1.json";
import bundledV2 from "../../assets/rulesets/plan/plan_templates.v2.json";

export type CatalogExercise = {
  id: string;
  name_key: string;
  equipment: string[];
  muscles_primary: string[];
  muscles_secondary: string[];
  movement: string;
  loads_area: string[];
  substitutions: string[];
};

export type SessionSlot = {
  movement: string;
  optional: boolean;
  prefer_muscles?: string[];
};

export type VolumeBlock = {
  sets: number;
  sets_with_recurring: number;
  rir: number[];
};

export type BandRule = {
  mode: "as_planned" | "trim" | "recovery" | "light_or_rest";
  progression_allowed?: boolean;
  no_top_sets?: boolean;
  keep_loads?: boolean;
  set_reduction_pct?: number;
  rir_add?: number;
  rir_floor?: number;
  allow_failure?: boolean;
  intervals_to_easy_cardio?: boolean;
  minutes_min?: number;
  minutes_max?: number;
  volume_pct_max?: number;
  rir_min?: number;
  session_name_key?: string;
  gather_information?: boolean;
};

export type PlanTemplates = {
  version: string;
  generator_version: string;
  mesocycle_weeks_by_status: Record<TrainingExperience, number>;
  default_weekdays_by_days: Record<string, number[]>;
  split_by_days: Record<
    string,
    {
      plan_name_key: string;
      why_key: string;
      sessions: { session_name_key: string }[];
    }
  >;
  phase_by_goal: Record<UserGoal, string>;
  light_activity: {
    plan_name_key: string;
    why_key: string;
    session_name_key: string;
    minutes: number;
  };
  generator_rules: {
    compound_movements: string[];
    isolation_movements: string[];
  };
  exercise_catalog: CatalogExercise[];
  session_blueprints: Record<string, { slots: SessionSlot[] }>;
  volume_by_status: Record<TrainingExperience, { compound: VolumeBlock; isolation: VolumeBlock }>;
  minutes_budget: Record<string, number>;
  rep_zones_by_goal: Record<
    UserGoal,
    {
      compound: number[];
      isolation: number[];
      rir_add?: number;
      strength_slot?: {
        apply_to_first_matching_movement: string[];
        reps: number[];
      };
    }
  >;
  deload: {
    set_reduction_pct: number;
    rir_min: number;
    session_kind: "deload";
    session_name_key: string;
  };
  band_adjustments: Record<string, Record<string, BandRule>>;
  proposal_validation: {
    secondary_muscle_fraction: number;
    max_sets_per_exercise: number;
    max_fractional_sets_increase_per_muscle_per_week: number;
    max_fractional_sets_per_muscle_per_week: Record<TrainingExperience, number>;
  };
  recurring_rules: {
    hard_effort: string;
    hard_lower_session_name_keys: string[];
    hard_lower_movements: string[];
    swap_to_session_name_key: string;
  };
};

export const bundledPlanTemplates = bundled as PlanTemplates;
export const bundledPlanTemplatesV2 = bundledV2 as PlanTemplates;

export const catalogById = (templates: PlanTemplates): Record<string, CatalogExercise> =>
  Object.fromEntries(templates.exercise_catalog.map((item) => [item.id, item]));
