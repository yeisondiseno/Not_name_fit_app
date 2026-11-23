// Libraries
import { useIsFocused } from "@react-navigation/native";

// Screens
import { FoodScreen } from "@/app/nutrition/FoodScreen";
import { FoodSetupStack } from "@/navigation/FoodSetupStack";

// Utils
import { FOOD_STEP_DONE } from "@/setup/foodSteps";
import { useSessionStore } from "@/stores/appStores";

/** Food tab — v3 setup gate, then anchors. */
export const NutritionScreen = () => {
  const focused = useIsFocused();
  const onboardingComplete = useSessionStore((s) => s.onboardingComplete);
  const foodSetupStep = useSessionStore((s) => s.foodSetupStep ?? 0);
  const inFoodSetup = onboardingComplete && foodSetupStep < FOOD_STEP_DONE;
  if (!focused) {
    return null;
  }
  if (inFoodSetup) {
    return <FoodSetupStack />;
  }
  return <FoodScreen />;
};