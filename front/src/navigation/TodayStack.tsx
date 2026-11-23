// React
import { useMemo } from "react";
// Libraries
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";

// Screens
import { CheckInScreen } from "@/app/today/CheckInScreen";
import { CoachScreen } from "@/app/coach/CoachScreen";
import { AboutYouEditScreen } from "@/app/onboarding/AboutYouScreen";
import { BodyEditScreen } from "@/app/onboarding/BodyScreen";
import { GoalTrainingEditScreen } from "@/app/onboarding/GoalScreen";
import { RecurringActivitiesEditScreen } from "@/app/onboarding/WeekScreen";
import { SleepEditScreen } from "@/app/onboarding/SleepBaselineScreen";
import { HealthCheckScreen } from "@/app/onboarding/HealthCheckScreen";
import { ClearanceScreen } from "@/app/profile/ClearanceScreen";
import { HealthCheckStatusScreen } from "@/app/profile/HealthCheckStatusScreen";
import { PrivacyDataScreen } from "@/app/profile/PrivacyDataScreen";
import { ProfileScreen } from "@/app/profile/ProfileScreen";
import { TodayScreen } from "@/app/today/TodayScreen";

// Utils
import { getCompactHeaderOptions } from "@/navigation/headerOptions";
import { TodayProfileHeaderButton } from "@/navigation/TodayProfileHeaderButton";
import { useTheme } from "@/ui/theme/ThemeProvider";

// Types
import type { TodayStackParamList } from "@/navigation/types";
import type { NativeStackNavigationOptions } from "@react-navigation/native-stack";

const Stack = createNativeStackNavigator<TodayStackParamList>();

const EMPTY_HEADER_TITLE: NativeStackNavigationOptions = { title: "" };

const TODAY_HOME_OPTIONS: NativeStackNavigationOptions = {
  headerRight: TodayProfileHeaderButton,
};

export const TodayStack = () => {
  const { t, i18n } = useTranslation(["today", "checkin"]);
  const theme = useTheme();

  const screenOptions = useMemo(() => getCompactHeaderOptions(theme), [theme]);
  const todayHomeOptions = useMemo(
    (): NativeStackNavigationOptions => ({
      ...TODAY_HOME_OPTIONS,
      title: t("title"),
    }),
    [i18n.language, t],
  );
  const coachOptions = useMemo(
    (): NativeStackNavigationOptions => ({ title: t("coachCta") }),
    [i18n.language, t],
  );
  const checkInOptions = useMemo(
    (): NativeStackNavigationOptions => ({ presentation: "modal", title: t("checkin:title") }),
    [i18n.language, t],
  );

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="TodayHome" component={TodayScreen} options={todayHomeOptions} />
      <Stack.Screen name="Profile" component={ProfileScreen} options={EMPTY_HEADER_TITLE} />
      <Stack.Screen name="Coach" component={CoachScreen} options={coachOptions} />
      <Stack.Screen name="CheckIn" component={CheckInScreen} options={checkInOptions} />
      <Stack.Screen name="ProfileHealthCheck" component={HealthCheckStatusScreen} options={EMPTY_HEADER_TITLE} />
      <Stack.Screen name="ProfileClearance" component={ClearanceScreen} options={EMPTY_HEADER_TITLE} />
      <Stack.Screen
        name="ProfileRedoHealthCheck"
        component={HealthCheckScreen}
        initialParams={{ mode: "redo" }}
        options={EMPTY_HEADER_TITLE}
      />
      <Stack.Screen name="ProfileAboutYou" component={AboutYouEditScreen} options={EMPTY_HEADER_TITLE} />
      <Stack.Screen name="ProfileBody" component={BodyEditScreen} options={EMPTY_HEADER_TITLE} />
      <Stack.Screen name="ProfileGoalTraining" component={GoalTrainingEditScreen} options={EMPTY_HEADER_TITLE} />
      <Stack.Screen
        name="ProfileRecurringActivities"
        component={RecurringActivitiesEditScreen}
        options={EMPTY_HEADER_TITLE}
      />
      <Stack.Screen name="ProfileSleep" component={SleepEditScreen} options={EMPTY_HEADER_TITLE} />
      <Stack.Screen name="ProfilePrivacyData" component={PrivacyDataScreen} options={EMPTY_HEADER_TITLE} />
    </Stack.Navigator>
  );
};