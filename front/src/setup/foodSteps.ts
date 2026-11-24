/** Food setup screen ids (TRD §6.9.3) — twin of `food_steps.py`. */

export const FOOD_STEP_HEALTH = 0;
export const FOOD_STEP_GOAL = 1;
export const FOOD_STEP_F1 = 2;
export const FOOD_STEP_F2 = 3;
export const FOOD_STEP_F3 = 4;
export const FOOD_STEP_F4 = 5;
export const FOOD_STEP_F5 = 6;
export const FOOD_STEP_F6 = 7;
export const FOOD_STEP_DONE = 8;

export type FoodSetupRoute =
  | "FoodSetupGoal"
  | "FoodSetupF1"
  | "FoodSetupF2"
  | "FoodSetupF3"
  | "FoodSetupF4"
  | "FoodSetupF5"
  | "FoodSetupF6";

const ROUTE_BY_STEP: Record<number, FoodSetupRoute> = {
  [FOOD_STEP_GOAL]: "FoodSetupGoal",
  [FOOD_STEP_F1]: "FoodSetupF1",
  [FOOD_STEP_F2]: "FoodSetupF2",
  [FOOD_STEP_F3]: "FoodSetupF3",
  [FOOD_STEP_F4]: "FoodSetupF4",
  [FOOD_STEP_F5]: "FoodSetupF5",
  [FOOD_STEP_F6]: "FoodSetupF6",
};

export const routeForFoodStep = (step: number, goalSet: boolean): FoodSetupRoute => {
  if (!goalSet && step <= FOOD_STEP_GOAL) {
    return "FoodSetupGoal";
  }
  if (step < FOOD_STEP_F1) {
    return "FoodSetupF1";
  }
  return ROUTE_BY_STEP[Math.min(step, FOOD_STEP_F6)] ?? "FoodSetupF4";
};

/** Coarse analytics stage for the current food setup pointer (TRD §10.5). */
export const foodAnalyticsStage = (step: number): (typeof FOOD_SETUP_ANALYTICS_STAGES)[number] => {
  if (step <= FOOD_STEP_F3) {
    return "foods_meals";
  }
  if (step <= FOOD_STEP_F5) {
    return "safety_screens_done";
  }
  return "anchors_shown";
};

export const FOOD_SETUP_ANALYTICS_STAGES = [
  "foods_meals",
  "safety_screens_done",
  "anchors_shown",
] as const;

export const FOOD_EXCLUDE_CODES = [
  "pork",
  "beef",
  "shellfish",
  "dairy",
  "gluten",
  "fish",
  "vegetarian",
  "vegan",
  "egg",
  "soy",
  "peanut_tree_nut",
  "halal",
  "kosher",
] as const;