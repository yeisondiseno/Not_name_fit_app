// Libraries
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Screens
import { TrainingSetupStack } from "@/navigation/TrainingSetupStack";
import { LogAnotherScreen } from "@/app/training/LogAnotherScreen";
import { TrainingSessionRoute } from "@/app/training/TrainingSessionRoute";
import { TrainingHistoryScreen } from "@/app/training/TrainingHistoryScreen";
import { TrainingHomeScreen } from "@/app/training/TrainingHomeScreen";
import { TrainingPlanScreen } from "@/app/training/TrainingPlanScreen";
import { TrainingWeekScreen } from "@/app/training/TrainingWeekScreen";

// Types
import type { TrainingStackParamList } from "@/navigation/types";
import type { NativeStackNavigationOptions } from "@react-navigation/native-stack";

const Stack = createNativeStackNavigator<TrainingStackParamList>();

const screenOptions: NativeStackNavigationOptions = {
  detachInactiveScreens: false,
  headerShadowVisible: false,
  headerBackTitleVisible: false,
};

const TRAINING_SETUP_OPTIONS: NativeStackNavigationOptions = { headerShown: false };

export const TrainingStack = () => (
  <Stack.Navigator screenOptions={screenOptions}>
    <Stack.Screen name="TrainingHome" component={TrainingHomeScreen} />
    <Stack.Screen name="TrainingSession" component={TrainingSessionRoute} />
    <Stack.Screen name="TrainingWeek" component={TrainingWeekScreen} />
    <Stack.Screen name="TrainingPlan" component={TrainingPlanScreen} />
    <Stack.Screen name="TrainingHistory" component={TrainingHistoryScreen} />
    <Stack.Screen name="TrainingLogAnother" component={LogAnotherScreen} />
    <Stack.Screen name="TrainingSetup" component={TrainingSetupStack} options={TRAINING_SETUP_OPTIONS} />
  </Stack.Navigator>
);