// Types
import type {
  ActivityEffort,
  ActivityKind,
  EquipmentAccess,
  ScreeningStatus,
  TrainingExperience,
  UserGoal,
} from "@/domain/types";

export type SessionKind =
  | "strength"
  | "cardio"
  | "recovery"
  | "recurring_block"
  | "deload"
  | "complementary";

export type RecurringPlanInput = {
  kind: ActivityKind | string;
  weekdays: number[];
  minutes: number;
  effort: ActivityEffort | string;
  client_id?: string;
};

export type GeneratePlanInputs = {
  goal: UserGoal;
  training_status: TrainingExperience;
  days_per_week: number;
  session_minutes: number;
  equipment: EquipmentAccess;
  training_weekdays: number[];
  recurring_activities: RecurringPlanInput[];
  effective_screening_status: ScreeningStatus;
  starts_on?: string;
};

export type PlanExercise = {
  id: string;
  name_key: string;
  movement: string;
  muscles_primary: string[];
  muscles_secondary: string[];
  sets: number;
  rep_min: number;
  rep_max: number;
  rir_min: number;
  rir_max: number;
  optional: boolean;
  substitutes?: string[];
};

export type PlanSession = {
  day_index: number;
  weekday: number;
  kind: SessionKind;
  name_key: string;
  planned_minutes: number;
  recurring_activity_kind: string | null;
  exercises: PlanExercise[];
};

export type PlanWeek = {
  week_index: number;
  is_deload: boolean;
  sessions: PlanSession[];
};

export type TrainingPlanV0 = {
  schema: "training_plan.v0";
  template_version: string;
  generator_version: string;
  plan_name_key: string;
  why_key: string;
  phase_key: string;
  goal: UserGoal;
  training_status: TrainingExperience;
  days_per_week: number;
  session_minutes: number;
  equipment: EquipmentAccess;
  mesocycle_weeks: number;
  screening: { status: ScreeningStatus };
  weeks: PlanWeek[];
  /** v3 Slice 3 — NULL / omitted for limited and pre-v3 plans */
  walk_level?: 1 | 2 | 3;
  day_kinds?: Record<string, "strength" | "complementary" | "walk" | "rest"> | null;
};

export type BandName = "green" | "yellow" | "red";
export type ConfidenceName = "high" | "medium" | "low";

export type AdjustmentMode = "as_planned" | "trim" | "recovery" | "light_or_rest";

export type AdjustedSession = {
  session: PlanSession;
  copy_key: string | null;
  copy_params: Record<string, number | string>;
  why_key: string;
  mode: AdjustmentMode;
  progression_allowed: boolean;
  no_top_sets: boolean;
  keep_loads: boolean;
  /** Exercises that still load a pain area with no safe catalog substitute (not dropped). */
  unresolved_pain_exercise_ids: string[];
};

export type WeeklyReviewDecision = "keep" | "request_proposal";
