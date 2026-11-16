/** Pure setup gates (TRD §9.7, §9.8). */

import type { AccountState, OnboardingVariant } from "@/domain/types";
import {
  routeForTrainingStep,
  TRAINING_STEP_GOAL,
  TRAINING_STEP_INVENTORY,
  TRAINING_STEP_REVEAL,
} from "@/setup/trainingSteps";
import type { TrainingSetupRoute } from "@/setup/trainingSteps";

export type SetupGateInput = {
  v3TrainingSetup: boolean;
  onboardingVariant: OnboardingVariant;
  onboardingComplete: boolean;
  trainingSetupCompletedAt: string | null;
  trainingSetupStep: number;
  healthCheckAnswered: boolean;
  goalSet: boolean;
  accountState: AccountState;
};

export const strengthLocked = (input: SetupGateInput): boolean => {
  if (!input.v3TrainingSetup) {
    return false;
  }
  if (input.onboardingVariant !== "v3") {
    return false;
  }
  if (!input.onboardingComplete) {
    return true;
  }
  return input.trainingSetupCompletedAt === null;
};

export const trainingSetupRequired = (input: SetupGateInput): boolean =>
  strengthLocked(input);

export type { SetupBlock } from "@/setup/useBlockGate";
export { useBlockGate } from "@/setup/useBlockGate";

export const resolvedTrainingSetupRoute = (
  input: SetupGateInput,
  trainingPlace: "gym" | "home" | null,
): TrainingSetupRoute => {
  const step = input.trainingSetupStep;
  if (!input.healthCheckAnswered) {
    return "TrainingSetupHealth";
  }
  if (!input.goalSet && step <= TRAINING_STEP_GOAL) {
    return routeForTrainingStep(TRAINING_STEP_GOAL);
  }
  if (trainingPlace === "gym" && step === TRAINING_STEP_INVENTORY) {
    return routeForTrainingStep(TRAINING_STEP_REVEAL);
  }
  return routeForTrainingStep(Math.min(step, 8));
};