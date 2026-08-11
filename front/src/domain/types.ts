// Types
export type UserGoal = "performance" | "health" | "fat_loss";
export type WorkoutType = "strength" | "cardio" | "mixed" | "other";

export type LocalUser = {
  id: string;
  clientId: string;
  identifier: string | null;
  goal: UserGoal;
  trainingDaysPerWeek: number;
  targetSleepHours: number;
  desiredWakeTime: string | null;
  nightModeAutoEnabled: boolean;
  locale: "es" | "en";
  themeOverride: "system" | "light" | "dark";
  onboardingComplete: boolean;
  consentGrantedAt: string | null;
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
  sawSunlight: boolean | null;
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
export const DEFAULT_WAKE_TIME = "07:00";
export const DEFAULT_GOAL: UserGoal = "performance";
export const DEFAULT_THEME: LocalUser["themeOverride"] = "dark";
