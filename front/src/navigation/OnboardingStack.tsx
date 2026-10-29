// React
import { useEffect, useRef } from "react";
// Libraries
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";

// Screens
import { AboutYouScreen } from "@/app/onboarding/AboutYouScreen";
import { BodyScreen } from "@/app/onboarding/BodyScreen";
import { ConsentScreen } from "@/app/onboarding/ConsentScreen";
import { GoalScreen } from "@/app/onboarding/GoalScreen";
import { HealthCheckScreen } from "@/app/onboarding/HealthCheckScreen";
import { PlanRevealScreen } from "@/app/onboarding/PlanRevealScreen";
import { SleepBaselineScreen } from "@/app/onboarding/SleepBaselineScreen";
import { WeekScreen } from "@/app/onboarding/WeekScreen";

// Utils
import { getCompactHeaderOptions } from "@/navigation/headerOptions";
import { routeForStep, screensFor } from "@/onboarding/screens";
import { trackEvent } from "@/analytics/events";
import { useSessionStore } from "@/stores/appStores";
import { useTheme } from "@/ui/theme/ThemeProvider";

// Types
import type { OnboardingStackParamList } from "@/navigation/types";

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

const hideVisualTitle = { headerTitle: () => null };

export const OnboardingStack = () => {
  const theme = useTheme();
  const { t } = useTranslation("onboarding");
  const step = useSessionStore((state) => state.onboardingStep);
  const variant = useSessionStore((state) => state.onboardingVariant);
  const screens = screensFor(variant);
  const initialRouteName = routeForStep(step, screens);
  const resumed = useRef(false);

  useEffect(() => {
    if (resumed.current || step <= 0) {
      return;
    }
    resumed.current = true;
    trackEvent("onboarding_resumed", { screen_index: step, variant });
  }, [step, variant]);

  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={{
        ...getCompactHeaderOptions(theme),
        ...hideVisualTitle,
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <Stack.Screen
        name="Consent"
        component={ConsentScreen}
        options={{
          title: t("consentTitle"),
          headerBackVisible: false,
          gestureEnabled: false,
        }}
      />
      <Stack.Screen name="AboutYou" component={AboutYouScreen} options={{ title: t("aboutYouTitle") }} />
      <Stack.Screen
        name="HealthCheck"
        component={HealthCheckScreen}
        initialParams={{ mode: "onboarding" }}
        options={{ title: t("healthCheckTitle") }}
      />
      <Stack.Screen name="Body" component={BodyScreen} options={{ title: t("bodyTitle") }} />
      <Stack.Screen name="Goal" component={GoalScreen} options={{ title: t("goalTitle") }} />
      <Stack.Screen name="Week" component={WeekScreen} options={{ title: t("weekTitle") }} />
      <Stack.Screen
        name="SleepBaseline"
        component={SleepBaselineScreen}
        options={{ title: t("sleepTitle") }}
      />
      <Stack.Screen name="PlanReveal" component={PlanRevealScreen} options={{ title: t("revealTitle") }} />
    </Stack.Navigator>
  );
};
