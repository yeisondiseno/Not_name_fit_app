// React
import { useMemo } from "react";
// React Native
import { Pressable, StyleSheet } from "react-native";
// Libraries
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";

// Components
import { Icon } from "@/ui/Icon";
import { AppIcons } from "@/ui/icons";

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
import { useTheme, type Theme } from "@/ui/theme/ThemeProvider";

// Types
import type { TodayStackParamList } from "@/navigation/types";

const Stack = createNativeStackNavigator<TodayStackParamList>();

export const TodayStack = () => {
  const { t } = useTranslation(["today", "checkin"]);
  const theme = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <Stack.Navigator screenOptions={getCompactHeaderOptions(theme)}>
      <Stack.Screen
        name="TodayHome"
        component={TodayScreen}
        options={({ navigation }) => ({
          title: t("title"),
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("profileA11y")}
              onPress={() => navigation.navigate("Profile")}
              style={styles.avatar}
            >
              <Icon icon={AppIcons.profile} size={22} color={theme.colors.foreground} />
            </Pressable>
          ),
        })}
      />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: "" }}
      />
      <Stack.Screen name="Coach" component={CoachScreen} options={{ title: t("coachCta") }} />
      <Stack.Screen
        name="CheckIn"
        component={CheckInScreen}
        options={{ presentation: "modal", title: t("checkin:title") }}
      />
      <Stack.Screen name="ProfileHealthCheck" component={HealthCheckStatusScreen} options={{ title: "" }} />
      <Stack.Screen name="ProfileClearance" component={ClearanceScreen} options={{ title: "" }} />
      <Stack.Screen
        name="ProfileRedoHealthCheck"
        component={HealthCheckScreen}
        initialParams={{ mode: "redo" }}
        options={{ title: "" }}
      />
      <Stack.Screen name="ProfileAboutYou" component={AboutYouEditScreen} options={{ title: "" }} />
      <Stack.Screen name="ProfileBody" component={BodyEditScreen} options={{ title: "" }} />
      <Stack.Screen name="ProfileGoalTraining" component={GoalTrainingEditScreen} options={{ title: "" }} />
      <Stack.Screen
        name="ProfileRecurringActivities"
        component={RecurringActivitiesEditScreen}
        options={{ title: "" }}
      />
      <Stack.Screen name="ProfileSleep" component={SleepEditScreen} options={{ title: "" }} />
      <Stack.Screen name="ProfilePrivacyData" component={PrivacyDataScreen} options={{ title: "" }} />
    </Stack.Navigator>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    avatar: {
      width: theme.layout.touchTarget,
      height: theme.layout.touchTarget,
      alignItems: "center",
      justifyContent: "center",
    },
  });
