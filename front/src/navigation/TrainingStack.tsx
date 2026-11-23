// React
import { useMemo } from "react";
// Libraries
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";

// Screens
import { TrainingSetupStack } from "@/navigation/TrainingSetupStack";
import { LogAnotherScreen } from "@/app/training/LogAnotherScreen";
import { TrainingSessionRoute } from "@/app/training/TrainingSessionRoute";
import { TrainingHistoryScreen } from "@/app/training/TrainingHistoryScreen";
import { TrainingHomeScreen } from "@/app/training/TrainingHomeScreen";
import { TrainingPlanScreen } from "@/app/training/TrainingPlanScreen";
import { TrainingWeekScreen } from "@/app/training/TrainingWeekScreen";

// Utils
import { getCompactHeaderOptions } from "@/navigation/headerOptions";
import { useTheme } from "@/ui/theme/ThemeProvider";

// Types
import type { TrainingStackParamList } from "@/navigation/types";
import type { NativeStackNavigationOptions } from "@react-navigation/native-stack";

const Stack = createNativeStackNavigator<TrainingStackParamList>();

const TRAINING_SETUP_OPTIONS: NativeStackNavigationOptions = { headerShown: false };

export const TrainingStack = () => {
  const { t, i18n } = useTranslation("training");
  const theme = useTheme();

  const screenOptions = useMemo(
    () => ({ ...getCompactHeaderOptions(theme), detachInactiveScreens: true }),
    [theme],
  );
  const homeOptions = useMemo((): NativeStackNavigationOptions => ({ title: t("title") }), [i18n.language]);
  const sessionOptions = useMemo(
    (): NativeStackNavigationOptions => ({ title: t("todayTitle") }),
    [i18n.language],
  );
  const weekOptions = useMemo((): NativeStackNavigationOptions => ({ title: t("weekTitle") }), [i18n.language]);
  const planOptions = useMemo((): NativeStackNavigationOptions => ({ title: t("planTitle") }), [i18n.language]);
  const historyOptions = useMemo(
    (): NativeStackNavigationOptions => ({ title: t("historyTitle") }),
    [i18n.language],
  );
  const logAnotherOptions = useMemo(
    (): NativeStackNavigationOptions => ({ title: t("logAnother") }),
    [i18n.language],
  );

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="TrainingHome" component={TrainingHomeScreen} options={homeOptions} />
      <Stack.Screen name="TrainingSession" component={TrainingSessionRoute} options={sessionOptions} />
      <Stack.Screen name="TrainingWeek" component={TrainingWeekScreen} options={weekOptions} />
      <Stack.Screen name="TrainingPlan" component={TrainingPlanScreen} options={planOptions} />
      <Stack.Screen name="TrainingHistory" component={TrainingHistoryScreen} options={historyOptions} />
      <Stack.Screen name="TrainingLogAnother" component={LogAnotherScreen} options={logAnotherOptions} />
      <Stack.Screen name="TrainingSetup" component={TrainingSetupStack} options={TRAINING_SETUP_OPTIONS} />
    </Stack.Navigator>
  );
};