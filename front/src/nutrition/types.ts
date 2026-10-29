// Types
import type { ScreeningStatus, UserGoal } from "@/domain/types";

export type AnchorProfileInput = {
  goal: UserGoal;
  weight_kg: number;
  height_cm: number;
};

export type AnchorsRuleset = {
  version: string;
  reference_weight: {
    protein_g_per_kg_min: number;
    protein_g_per_kg_max: number;
    obesity_bmi_min: number;
    obesity_reference_bmi: number;
  };
  lean_fat_loss: {
    bmi_max_inclusive: number;
  };
  safety: {
    limited_screening_effective_goal: UserGoal;
    limited_referral_key: string;
    obstetric_referral_key: string;
    disordered_eating_referral_key: string;
  };
  goals: Record<
    UserGoal,
    {
      phase_key: string;
      protein_meals_key: string;
      meals_per_day_min: number;
      meals_per_day_max: number;
      every_meal: boolean;
      weight_rate: {
        kind: "gain" | "loss" | "stable_band" | "stable";
        pct_min?: number;
        pct_max?: number;
        band_pct?: number;
        lean_pct_min?: number;
        lean_pct_max?: number;
      };
      extra_anchor_key: string;
    }
  >;
  protein_context_key: string;
  protein_examples_key: string;
  anchors_section_key: string;
};

export type AnchorDisplayItem = {
  id: string;
  copy_key: string;
};

export type AnchorGuardrails = {
  screening_limited: boolean;
  obstetric: boolean;
  weight_rate_hidden: boolean;
  weight_tracking_allowed: boolean;
  referral_copy_key: string | null;
};

export type AnchorResult = {
  ruleset_version: string;
  effective_goal: UserGoal;
  phase_key: string;
  protein: {
    grams_per_meal_min: number;
    grams_per_meal_max: number;
    display_grams_per_meal: number;
    meals_per_day_min: number;
    meals_per_day_max: number;
    every_meal: boolean;
    context_key: string;
    examples_key: string;
  };
  weight_rate: {
    enabled: boolean;
    kind: "gain" | "loss" | "stable_band" | "stable";
    pct_min: number;
    pct_max: number;
    copy_key: string;
  };
  anchors: AnchorDisplayItem[];
  guardrails: AnchorGuardrails;
};

export type ComputeAnchorsInput = {
  profile: AnchorProfileInput;
  effectiveScreeningStatus: ScreeningStatus;
  obstetricFlag: boolean;
  ruleset?: AnchorsRuleset;
};

export type BodyWeightLog = {
  id: string;
  userId: string;
  clientId: string;
  measuredOn: string;
  weightKg: number;
  updatedAt: string;
  deletedAt: string | null;
};

export type WeightTrendSummary = {
  ready: boolean;
  thisWeekAvgKg: number | null;
  priorWeekAvgKg: number | null;
  changePct: number | null;
  weighInsThisWeek: number;
  targetPctMin: number | null;
  targetPctMax: number | null;
};
