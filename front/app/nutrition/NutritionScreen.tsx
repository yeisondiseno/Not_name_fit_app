// Screens
import { FoodScreen } from "@/app/nutrition/FoodScreen";
import { FoodSetupStack } from "@/navigation/FoodSetupStack";

// Utils
import { FOOD_STEP_DONE } from "@/setup/foodSteps";
import { useSessionStore } from "@/stores/appStores";

/** Food tab — v3 setup gate, then anchors. */
export const NutritionScreen = () => {
  const session = useSessionStore();
  const inFoodSetup =
    session.onboardingComplete && (session.foodSetupStep ?? 0) < FOOD_STEP_DONE;
  if (inFoodSetup) {
    return <FoodSetupStack />;
  }
  return <FoodScreen />;
};