// Libraries
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

// Screens
import { NutritionScreen } from "@/app/nutrition/NutritionScreen";
import { SleepScreen } from "@/app/sleep/SleepScreen";
import { TrainingStack } from "@/navigation/TrainingStack";

// Components
import { Icon } from "@/ui/Icon";
import { AppIcons } from "@/ui/icons";

// Navigation
import { TodayStack } from "@/navigation/TodayStack";

// Types
import type { MainTabParamList } from "@/navigation/types";
import type { BottomTabNavigationOptions } from "@react-navigation/bottom-tabs";

const Tab = createBottomTabNavigator<MainTabParamList>();

type TabIconProps = { color: string; size: number };

const TodayTabIcon = ({ color, size }: TabIconProps) => (
  <Icon icon={AppIcons.today} color={color} size={size} />
);
const SleepTabIcon = ({ color, size }: TabIconProps) => (
  <Icon icon={AppIcons.sleep} color={color} size={size} />
);
const ExerciseTabIcon = ({ color, size }: TabIconProps) => (
  <Icon icon={AppIcons.exercise} color={color} size={size} />
);
const NutritionTabIcon = ({ color, size }: TabIconProps) => (
  <Icon icon={AppIcons.nutrition} color={color} size={size} />
);

const tabScreenOptions: BottomTabNavigationOptions = {
  headerShown: false,
  lazy: true,
  unmountOnBlur: true,
  freezeOnBlur: true,
};

const todayOptions: BottomTabNavigationOptions = {
  title: "Today",
  tabBarLabel: "Today",
  tabBarButtonTestID: "tab-today",
  tabBarIcon: TodayTabIcon,
};

const exerciseOptions: BottomTabNavigationOptions = {
  title: "Exercise",
  tabBarLabel: "Exercise",
  tabBarButtonTestID: "tab-exercise",
  headerShown: false,
  tabBarIcon: ExerciseTabIcon,
};

const nutritionOptions: BottomTabNavigationOptions = {
  title: "Nutrition",
  tabBarLabel: "Nutrition",
  tabBarButtonTestID: "tab-nutrition",
  headerShown: true,
  tabBarIcon: NutritionTabIcon,
};

const sleepOptions: BottomTabNavigationOptions = {
  title: "Sleep",
  tabBarButtonTestID: "tab-sleep",
  headerShown: true,
  tabBarIcon: SleepTabIcon,
};

export const MainTabs = () => (
  <Tab.Navigator screenOptions={tabScreenOptions}>
    <Tab.Screen name="Today" component={TodayStack} options={todayOptions} />
    <Tab.Screen name="Exercise" component={TrainingStack} options={exerciseOptions} />
    <Tab.Screen name="Nutrition" component={NutritionScreen} options={nutritionOptions} />
    <Tab.Screen name="Sleep" component={SleepScreen} options={sleepOptions} />
  </Tab.Navigator>
);