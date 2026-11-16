// React
import { useEffect, useState } from "react";
// Libraries
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Screens
import {
  FoodSetupF1Screen,
  FoodSetupF2Screen,
  FoodSetupF3Screen,
  FoodSetupF4Screen,
  FoodSetupF5Screen,
  FoodSetupF6Screen,
  FoodSetupGoalScreen,
} from "@/app/nutrition/food-setup/FoodSetupScreens";

// Utils
import { FOOD_STEP_DONE, foodAnalyticsStage, routeForFoodStep } from "@/setup/foodSteps";
import { getActiveUser } from "@/repositories/userRepository";
import { useSessionStore } from "@/stores/appStores";
import { getCompactHeaderOptions } from "@/navigation/headerOptions";
import { trackEvent } from "@/analytics/events";
import { useTheme } from "@/ui/theme/ThemeProvider";

// Types
import type { FoodSetupStackParamList } from "@/navigation/types";

const Stack = createNativeStackNavigator<FoodSetupStackParamList>();

export const FoodSetupStack = () => {
  const theme = useTheme();
  const step = useSessionStore((s) => s.foodSetupStep ?? 0);
  const [goalSet, setGoalSet] = useState(false);
  useEffect(() => {
    void getActiveUser().then((user) => setGoalSet(Boolean(user?.goal)));
  }, []);
  const initialRouteName = routeForFoodStep(step, goalSet);

  useEffect(() => {
    trackEvent("setup_started", { block: "food" });
  }, []);

  useEffect(() => {
    return () => {
      const state = useSessionStore.getState();
      if ((state.foodSetupStep ?? 0) < FOOD_STEP_DONE) {
        trackEvent("setup_exited", {
          block: "food",
          step: foodAnalyticsStage(state.foodSetupStep ?? 0),
        });
      }
    };
  }, []);

  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={{
        ...getCompactHeaderOptions(theme),
        headerTitle: () => null,
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <Stack.Screen name="FoodSetupGoal" component={FoodSetupGoalScreen} />
      <Stack.Screen name="FoodSetupF1" component={FoodSetupF1Screen} />
      <Stack.Screen name="FoodSetupF2" component={FoodSetupF2Screen} />
      <Stack.Screen name="FoodSetupF3" component={FoodSetupF3Screen} />
      <Stack.Screen name="FoodSetupF4" component={FoodSetupF4Screen} />
      <Stack.Screen name="FoodSetupF5" component={FoodSetupF5Screen} />
      <Stack.Screen name="FoodSetupF6" component={FoodSetupF6Screen} />
    </Stack.Navigator>
  );
};