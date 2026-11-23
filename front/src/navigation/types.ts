import type { NavigatorScreenParams } from "@react-navigation/native";

export type RootStackParamList = {
  Auth: undefined;
  Onboarding: undefined;
  Blocked: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Welcome: undefined;
  Identify: undefined;
  Verify: { identifier: string; devCode?: string };
};

export type OnboardingStackParamList = {
  Consent: undefined;
  AboutYou: undefined;
  HealthCheck: { mode: "onboarding" | "redo" } | undefined;
  Body: undefined;
  Goal: undefined;
  Week: undefined;
  SleepBaseline: undefined;
  PlanReveal: undefined;
};

export type TrainingSetupStackParamList = {
  TrainingSetupHealth: { mode?: "training_setup" | "food_setup" } | undefined;
  TrainingSetupGoal: undefined;
  TrainingSetupExperience: undefined;
  TrainingSetupDays: undefined;
  TrainingSetupPain: undefined;
  TrainingSetupActivity: undefined;
  TrainingSetupPlace: undefined;
  TrainingSetupInventory: undefined;
  TrainingSetupReveal: undefined;
  TrainingSetupLimited: undefined;
};

export type TrainingStackParamList = {
  TrainingHome: undefined;
  TrainingSession: { sessionClientId: string };
  TrainingWeek: undefined;
  TrainingPlan: undefined;
  TrainingHistory: undefined;
  TrainingLogAnother: undefined;
  TrainingSetup: NavigatorScreenParams<TrainingSetupStackParamList> | undefined;
};

export type FoodSetupStackParamList = {
  FoodSetupGoal: undefined;
  FoodSetupF1: undefined;
  FoodSetupF2: undefined;
  FoodSetupF3: undefined;
  FoodSetupF4: undefined;
  FoodSetupF5: undefined;
  FoodSetupF6: undefined;
};

export type MainTabParamList = {
  Today: NavigatorScreenParams<TodayStackParamList> | undefined;
  Sleep: { openLog?: boolean; openCheckInAfterSleep?: boolean } | undefined;
  Exercise: NavigatorScreenParams<TrainingStackParamList> | undefined;
  Nutrition: undefined;
};

export type TodayStackParamList = {
  TodayHome: undefined;
  Profile: undefined;
  Coach: undefined;
  CheckIn: undefined;
  ProfileHealthCheck: undefined;
  ProfileClearance: undefined;
  ProfileRedoHealthCheck: { mode: "redo" };
  ProfileAboutYou: undefined;
  ProfileBody: undefined;
  ProfileGoalTraining: undefined;
  ProfileRecurringActivities: undefined;
  ProfileSleep: undefined;
  ProfilePrivacyData: undefined;
};
