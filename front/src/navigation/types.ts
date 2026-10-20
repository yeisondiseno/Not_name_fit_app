export type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
};

export type OnboardingStackParamList = {
  Welcome: undefined;
  Register: { purpose?: "register" | "login" } | undefined;
  Verify: { identifier: string; purpose?: "register" | "login" };
  Consent: { purpose?: "register" | "login" } | undefined;
  OnboardingSteps: undefined;
};

export type MainTabParamList = {
  Today: undefined;
  Sleep: undefined;
  Exercise: undefined;
  Nutrition: undefined;
};

export type TodayStackParamList = {
  TodayHome: undefined;
  Profile: undefined;
  Coach: undefined;
  CheckIn: undefined;
};
