import type { NavigationState, PartialState } from "@react-navigation/native";

/** True when this stack (or nested child) is already showing training setup. */
export const isOnTrainingSetupScreen = (
  state: NavigationState | PartialState<NavigationState> | undefined,
): boolean => {
  if (!state?.routes?.length) {
    return false;
  }
  const index = state.index ?? state.routes.length - 1;
  const route = state.routes[index];
  if (!route) {
    return false;
  }
  if (route.name === "TrainingSetup") {
    return true;
  }
  return isOnTrainingSetupScreen(route.state);
};