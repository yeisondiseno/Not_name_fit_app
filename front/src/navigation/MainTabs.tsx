// Libraries
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Screens
import { ExerciseScreen } from "@/app/exercise/ExerciseScreen";
import { NutritionScreen } from "@/app/nutrition/NutritionScreen";
import { SleepScreen } from "@/app/sleep/SleepScreen";
import { TrainingStack } from "@/navigation/TrainingStack";

// Components
import { Icon } from "@/ui/Icon";
import { AppIcons } from "@/ui/icons";

// Navigation
import { TodayStack } from "@/navigation/TodayStack";

// Utils
import { getCompactHeaderOptions } from "@/navigation/headerOptions";
import { useFlag } from "@/flags/useFlag";
import { useTheme } from "@/ui/theme/ThemeProvider";

// Types
import type { MainTabParamList } from "@/navigation/types";

const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainTabs = () => {
  const { t } = useTranslation(["today", "sleep", "exercise", "nutrition", "training"]);
  const guided = useFlag("slice_b_guided_plan");
  const todayV2 = useFlag("slice_c_today_v2");
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const tabBarBottomInset = Math.max(insets.bottom, 0);
  const compactHeader = getCompactHeaderOptions(theme);
  const v2Tabs = todayV2 && guided;
  const foodLabel = v2Tabs ? t("today:tabFood") : t("nutrition:title");

  const screenOptions = {
    headerShown: false,
    ...compactHeader,
    tabBarActiveTintColor:
      theme.scheme === "light" ? theme.colors.primaryOnSurface : theme.colors.primary,
    tabBarInactiveTintColor: theme.colors.foregroundMuted,
    tabBarStyle: {
      backgroundColor: theme.colors.card,
      borderTopColor: theme.colors.border,
      height: theme.layout.tabBarHeight + tabBarBottomInset,
      paddingBottom: tabBarBottomInset,
      paddingTop: theme.spacing.xs,
    },
  };

  const todayScreen = (
    <Tab.Screen
      key="today"
      name="Today"
      component={TodayStack}
      options={{
        title: t("today:title"),
        tabBarLabel: t("today:title"),
        tabBarButtonTestID: "tab-today",
        tabBarIcon: ({ color, size }) => <Icon icon={AppIcons.today} color={color} size={size} />,
      }}
    />
  );

  const sleepScreen = (
    <Tab.Screen
      key="sleep"
      name="Sleep"
      component={SleepScreen}
      options={{
        title: t("sleep:title"),
        tabBarButtonTestID: "tab-sleep",
        headerShown: true,
        tabBarIcon: ({ color, size }) => <Icon icon={AppIcons.sleep} color={color} size={size} />,
      }}
    />
  );

  const exerciseScreen = (
    <Tab.Screen
      key="exercise"
      name="Exercise"
      component={guided ? TrainingStack : ExerciseScreen}
      options={{
        title: guided ? t("training:title") : t("exercise:title"),
        tabBarLabel: guided ? t("training:title") : t("exercise:title"),
        tabBarButtonTestID: "tab-exercise",
        headerShown: !guided,
        tabBarIcon: ({ color, size }) => <Icon icon={AppIcons.exercise} color={color} size={size} />,
      }}
    />
  );

  const nutritionScreen = (
    <Tab.Screen
      key="nutrition"
      name="Nutrition"
      component={NutritionScreen}
      options={{
        title: foodLabel,
        tabBarLabel: foodLabel,
        tabBarButtonTestID: "tab-nutrition",
        headerShown: true,
        tabBarIcon: ({ color, size }) => <Icon icon={AppIcons.nutrition} color={color} size={size} />,
      }}
    />
  );

  const tabOrder = v2Tabs
    ? [todayScreen, exerciseScreen, nutritionScreen, sleepScreen]
    : [todayScreen, sleepScreen, exerciseScreen, nutritionScreen];

  return <Tab.Navigator screenOptions={screenOptions}>{tabOrder}</Tab.Navigator>;
};
