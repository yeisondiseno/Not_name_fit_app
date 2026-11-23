export type FactorName = "sleep" | "load" | "checkin" | "nutrition";
export type Band = "green" | "yellow" | "red";
export type Confidence = "high" | "medium" | "low";

export type BandCopy = {
  label: string;
  recommendation: string;
};

export type RecoveryRuleset = {
  version: string;
  message_cap_per_day: number;
  weights: Record<FactorName, number>;
  thresholds: {
    bands: {
      green_min: number;
      yellow_min: number;
    };
    confidence: {
      high_min_present: number;
      medium_min_present: number;
      required_for_high: FactorName[];
    };
  };
  factor_params: {
    sleep: {
      quality_max: number;
      full_penalty_deficit_h: number;
      /** Absent = true (1.1.0). false since 1.2.0: sleeping past target is not penalized. */
      penalize_surplus?: boolean;
      duration_weight: number;
      quality_weight: number;
    };
    load: {
      acute_days: number;
      chronic_days: number;
      ratio_low: number;
      ratio_high: number;
      empty_window_score: number;
    };
    checkin: {
      scale_max: number;
    };
    nutrition: {
      adherence_max: number;
      hydration_bonus: number;
    };
  };
  band_texts: {
    es: Record<"green" | "yellow" | "red" | "low_confidence", BandCopy>;
    en: Record<"green" | "yellow" | "red" | "low_confidence", BandCopy>;
  };
};

export type WorkoutInput = {
  date: string;
  duration_min: number;
  rpe: number;
};

export type ScoreInputs = {
  date: string;
  locale?: string;
  baseline?: {
    target_sleep_hours: number;
    training_days_per_week?: number;
  };
  sleep?: {
    hours: number;
    quality: number;
  } | null;
  workouts?: WorkoutInput[] | null;
  checkin?: {
    energy: number;
    mood: number;
    soreness: number;
  } | null;
  nutrition?: {
    adherence: number;
    hydration?: boolean;
  } | null;
};

export type ScoreOutput = {
  value: number;
  band: Band;
  confidence: Confidence;
  factors: Partial<Record<FactorName, number>>;
  ruleset_version: string;
};
