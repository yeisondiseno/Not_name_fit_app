// Screens
import { FoodScreen } from "@/app/nutrition/FoodScreen";
import { FoodSetupStack } from "@/navigation/FoodSetupStack";
import { NutritionScreenV1 } from "@/app/nutrition/NutritionScreenV1";

// Utils
import { useFlag } from "@/flags/useFlag";
import { FOOD_STEP_DONE } from "@/setup/foodSteps";
import { useSessionStore } from "@/stores/appStores";

/** Food tab — v3 food setup gate, then Slice D anchors. */
export const NutritionScreen = () => {
  const foodAnchors = useFlag("slice_d_food_anchors");
  const v3Food = useFlag("v3_food_setup");
  const session = useSessionStore();
  const inFoodSetup =
    v3Food &&
    session.onboardingVariant === "v3" &&
    (session.foodSetupStep ?? 0) < FOOD_STEP_DONE;
  if (inFoodSetup) {
    return <FoodSetupStack />;
  }
  return foodAnchors ? <FoodScreen /> : <NutritionScreenV1 />;
};
