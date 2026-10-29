// Types
export type UserGoal = "build_muscle" | "recomposition" | "fat_loss" | "health" | "performance";
export type WorkoutType = "strength" | "cardio" | "mixed" | "other";
export type AccountState = "signed_out" | "onboarding" | "blocked" | "active" | "active_limited";
export type OnboardingVariant = "full" | "short";
export type TrainingExperience = "novice" | "intermediate" | "advanced";
export type Sex = "female" | "male" | "prefer_not_to_say";
export type EquipmentAccess = "full_gym" | "home_dumbbells" | "bodyweight";
export type ActivityKind = "running" | "team_sport" | "crossfit" | "physical_job";
export type ActivityEffort = "easy" | "moderate" | "hard";
export type ScreeningStatus = "cleared" | "limited";

export type LocalUser = {
  id: string;
  clientId: string;
  identifier: string | null;
  goal: UserGoal;
  trainingDaysPerWeek: number;
  targetSleepHours: number;
  locale: "es" | "en";
  themeOverride: "system" | "light" | "dark";
  onboardingComplete: boolean;
  consentGrantedAt: string | null;
  accountState: AccountState;
  onboardingStep: number;
  onboardingCompletedAt: string | null;
  onboardingVariant: OnboardingVariant;
  analyticsId: string | null;
  profileJson: string | null;
  serverFetchedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type SleepLog = {
  id: string;
  userId: string;
  clientId: string;
  date: string;
  hours: number;
  quality: number;
  updatedAt: string;
  deletedAt: string | null;
};

export type WorkoutLog = {
  id: string;
  userId: string;
  clientId: string;
  date: string;
  type: WorkoutType;
  durationMin: number;
  rpe: number;
  updatedAt: string;
  deletedAt: string | null;
};

export type DailyCheckin = {
  id: string;
  userId: string;
  clientId: string;
  date: string;
  energy: number;
  mood: number;
  soreness: number;
  updatedAt: string;
  deletedAt: string | null;
};

export type NutritionCheckin = {
  id: string;
  userId: string;
  clientId: string;
  date: string;
  adherence: number;
  hydration: boolean | null;
  updatedAt: string;
  deletedAt: string | null;
};

export type LocalRecoveryScore = {
  id: string;
  userId: string;
  date: string;
  value: number;
  band: "green" | "yellow" | "red";
  confidence: "high" | "medium" | "low";
  factorsJson: string;
  rulesetVersion: string;
  computedAt: string;
};

export const DEFAULT_TRAINING_DAYS = 4;
export const DEFAULT_SLEEP_HOURS = 8;
export const DEFAULT_GOAL: UserGoal = "health";
export const DEFAULT_THEME: LocalUser["themeOverride"] = "dark";
