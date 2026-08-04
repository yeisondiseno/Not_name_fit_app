// Libraries
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useTranslation } from "react-i18next";

// Screens
import { ExerciseScreen } from "@/app/exercise/ExerciseScreen";
import { NutritionScreen } from "@/app/nutrition/NutritionScreen";
import { SleepScreen } from "@/app/sleep/SleepScreen";

// Navigation
import { TodayStack } from "@/navigation/TodayStack";

// Utils
import { useTheme } from "@/ui/theme/ThemeProvider";

// Types
import type { MainTabParamList } from "@/navigation/types";

const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainTabs = () => {
  const { t } = useTranslation(["today", "sleep", "exercise", "nutrition"]);
  const theme = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.foregroundMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.card,
          borderTopColor: theme.colors.border,
          height: theme.layout.tabBarHeight,
        },
      }}
    >
      <Tab.Screen
        name="Today"
        component={TodayStack}
        options={{
          title: t("today:title"),
          tabBarLabel: t("today:title"),
          tabBarButtonTestID: "tab-today",
        }}
      />
      <Tab.Screen
        name="Sleep"
        component={SleepScreen}
        options={{
          title: t("sleep:title"),
          tabBarButtonTestID: "tab-sleep",
          headerShown: true,
          headerStyle: { backgroundColor: theme.colors.background },
          headerTintColor: theme.colors.foreground,
        }}
      />
      <Tab.Screen
        name="Exercise"
        component={ExerciseScreen}
        options={{
          title: t("exercise:title"),
          tabBarButtonTestID: "tab-exercise",
          headerShown: true,
          headerStyle: { backgroundColor: theme.colors.background },
          headerTintColor: theme.colors.foreground,
        }}
      />
      <Tab.Screen
        name="Nutrition"
        component={NutritionScreen}
        options={{
          title: t("nutrition:title"),
          tabBarButtonTestID: "tab-nutrition",
          headerShown: true,
          headerStyle: { backgroundColor: theme.colors.background },
          headerTintColor: theme.colors.foreground,
        }}
      />
    </Tab.Navigator>
  );
};
