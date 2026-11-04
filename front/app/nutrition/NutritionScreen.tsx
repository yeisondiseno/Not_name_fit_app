// Screens
import { FoodScreen } from "@/app/nutrition/FoodScreen";
import { NutritionScreenV1 } from "@/app/nutrition/NutritionScreenV1";

// Utils
import { useFlag } from "@/flags/useFlag";

/** Food tab — Slice D when `slice_d_food_anchors` is on, v1 nutrition otherwise. */
export const NutritionScreen = () => {
  const foodAnchors = useFlag("slice_d_food_anchors");
  return foodAnchors ? <FoodScreen /> : <NutritionScreenV1 />;
};
