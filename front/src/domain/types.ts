// Types
export type UserGoal = "build_muscle" | "recomposition" | "fat_loss" | "health" | "performance";
export type WorkoutType = "strength" | "cardio" | "mixed" | "other";
export type AccountState = "signed_out" | "onboarding" | "blocked" | "active" | "active_limited";
export type OnboardingVariant = "full" | "short" | "v3";
export type TrainingExperience = "novice" | "intermediate" | "advanced";
export type Sex = "female" | "male" | "prefer_not_to_say";
export type UnitSystem = "imperial" | "metric";
export type EquipmentAccess = "full_gym" | "home_dumbbells" | "bodyweight";
export type ActivityKind = "running" | "team_sport" | "crossfit" | "physical_job";
export type ActivityEffort = "easy" | "moderate" | "hard";
export type ScreeningStatus = "cleared" | "limited";

export type TrainingPlace = "gym" | "home";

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
  trainingSetupStep: number;
  trainingSetupCompletedAt: string | null;
  foodSetupStep: number;
  foodSetupCompletedAt: string | null;
  sleepSetupStep: number;
  sleepSetupCompletedAt: string | null;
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
  /** "HH:MM" local time; null on logs saved before bed/wake logging existed. */
  bedTime: string | null;
  wakeTime: string | null;
  updatedAt: string;
  deletedAt: string | null;
};

export type SessionOutcome = "done" | "adjusted" | "skipped" | "replaced" | "partial";
export type WorkoutSource = "free" | "plan" | "recurring";
export type PlanStatus = "active" | "superseded";
export type SessionKind =
  | "strength"
  | "cardio"
  | "recovery"
  | "recurring_block"
  | "deload"
  | "complementary";

export type WorkoutSessionType = "normal" | "deload" | "yellow" | "red" | "minimal" | "limited";

export type WorkoutLog = {
  id: string;
  userId: string;
  clientId: string;
  date: string;
  type: WorkoutType;
  durationMin: number;
  rpe: number;
  planSessionClientId: string | null;
  outcome: SessionOutcome | null;
  sessionType: WorkoutSessionType | null;
  place: TrainingPlace | null;
  setsDone: number | null;
  setsPlanned: number | null;
  substitutionCount: number;
  bandApplied: "green" | "yellow" | "red" | null;
  source: WorkoutSource;
  updatedAt: string;
  deletedAt: string | null;
};

export type SetTypeV3 = "approach" | "probe" | "working";
export type SetStateV3 = "done" | "skipped" | "couldnt";
export type LoadKindV3 = "weight" | "bodyweight" | "band";

export type LocalTrainingPlan = {
  id: string;
  userId: string;
  clientId: string;
  version: number;
  status: PlanStatus;
  templateVersion: string;
  generatorVersion: string;
  inputsSnapshot: string;
  inputsHash: string;
  outputHash: string;
  mesocycleWeeks: number;
  startsOn: string;
  endsOn: string;
  walkLevel: 1 | 2 | 3;
  dayKindsJson: string | null;
  updatedAt: string;
  deletedAt: string | null;
};

export type WalkLog = {
  id: string;
  userId: string;
  clientId: string;
  date: string;
  state: "done" | "skipped";
  inputMode: "minutes" | "steps" | null;
  minutes: number | null;
  steps: number | null;
  levelApplied: number | null;
  planSessionClientId: string | null;
  updatedAt: string;
  deletedAt: string | null;
};

export type ComplementaryLog = {
  id: string;
  userId: string;
  clientId: string;
  date: string;
  state: "done" | "partial" | "skipped";
  itemsJson: string;
  planSessionClientId: string | null;
  updatedAt: string;
  deletedAt: string | null;
};

export type RestLog = {
  id: string;
  userId: string;
  clientId: string;
  date: string;
  updatedAt: string;
  deletedAt: string | null;
};

export type LocalPlanSession = {
  id: string;
  planId: string;
  userId: string;
  clientId: string;
  weekIndex: number;
  dayIndex: number;
  weekday: number;
  scheduledOn: string;
  kind: SessionKind;
  nameKey: string;
  plannedMinutes: number;
  exercises: string;
  recurringActivityId: string | null;
  priority: boolean;
  movedFrom: string | null;
  updatedAt: string;
  deletedAt: string | null;
};

export type LocalExerciseLog = {
  id: string;
  userId: string;
  clientId: string;
  workoutLogClientId: string;
  exerciseId: string;
  setIndex: number;
  loadKg: number | null;
  reps: number | null;
  rir: number | null;
  exerciseOrder: number | null;
  setType: SetTypeV3 | null;
  loadKind: LoadKindV3 | null;
  loadValue: number | null;
  loadUnit: string | null;
  bandLevel: string | null;
  seconds: number | null;
  setState: SetStateV3 | null;
  painFlag: boolean;
  painAreaClientId: string | null;
  restSeconds: number | null;
  substitutedForExerciseId: string | null;
  substitutionReason: string | null;
  updatedAt: string;
  deletedAt: string | null;
};

export const LOAD_EXCLUDED_OUTCOMES: readonly SessionOutcome[] = ["skipped", "replaced"];

export type DailyCheckin = {
  id: string;
  userId: string;
  clientId: string;
  date: string;
  energy: number;
  mood: number;
  soreness: number;
  painReported: boolean;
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
  /** `meals` = derived from meal logs; `manual` (or legacy NULL) = set by the user. */
  adherenceSource: "meals" | "manual";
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
// Evidence floor (investigation/08 §4): adults need ≥7 h; targets live in 7–9 h.
export const DEFAULT_SLEEP_HOURS = 7;
export const MIN_TARGET_SLEEP_HOURS = 7;
export const MAX_TARGET_SLEEP_HOURS = 9;
export const DEFAULT_GOAL: UserGoal = "health";
export const DEFAULT_THEME: LocalUser["themeOverride"] = "dark";
