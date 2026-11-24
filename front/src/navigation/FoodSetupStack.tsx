// React
import { useEffect, useState } from "react";
// Libraries
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Screens
import {
  FoodSetupF1Screen,
  FoodSetupF2Screen,
  FoodSetupF3Screen,
  FoodSetupGoalScreen,
} from "@/app/nutrition/food-setup/FoodSetupScreens";
import {
  FoodSetupF4Screen,
  FoodSetupF5Screen,
  FoodSetupF6Screen,
} from "@/app/nutrition/food-setup/FoodSetupSafetyScreens";

// Utils
import { FOOD_STEP_DONE, foodAnalyticsStage, routeForFoodStep } from "@/setup/foodSteps";
import { useSessionStore } from "@/stores/appStores";
import { trackEvent } from "@/analytics/events";

// Types
import type { FoodSetupStackParamList } from "@/navigation/types";
import type { NativeStackNavigationOptions } from "@react-navigation/native-stack";

const Stack = createNativeStackNavigator<FoodSetupStackParamList>();

const foodSetupNavigatorOptions: NativeStackNavigationOptions = {
  headerShown: false,
};

export const FoodSetupStack = () => {
  const [initialRouteName] = useState(() => {
    const step = useSessionStore.getState().foodSetupStep ?? 0;
    return routeForFoodStep(step, false);
  });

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
    <Stack.Navigator initialRouteName={initialRouteName} screenOptions={foodSetupNavigatorOptions}>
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