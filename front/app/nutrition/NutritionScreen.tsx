// Screens
import { FoodScreen } from "@/app/nutrition/FoodScreen";
import { FoodSetupSafetyScreen } from "@/app/nutrition/FoodSetupSafetyScreen";
import { NutritionScreenV1 } from "@/app/nutrition/NutritionScreenV1";

// Utils
import { useFlag } from "@/flags/useFlag";
import { useSessionStore } from "@/stores/appStores";

/** Food tab — v3 food setup gate, then Slice D anchors. */
export const NutritionScreen = () => {
  const foodAnchors = useFlag("slice_d_food_anchors");
  const v3Food = useFlag("v3_food_setup");
  const session = useSessionStore();
  const needsFoodSetup =
    v3Food && session.onboardingVariant === "v3" && session.foodSetupCompletedAt === null;
  if (needsFoodSetup) {
    return <FoodSetupSafetyScreen />;
  }
  return foodAnchors ? <FoodScreen /> : <NutritionScreenV1 />;
};
