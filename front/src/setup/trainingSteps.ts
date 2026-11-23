/** Training setup screen ids (TRD §7.14) — twin of backend `setup/domain/steps.py`. */

export const TRAINING_STEP_HEALTH = 0;
export const TRAINING_STEP_GOAL = 1;
export const TRAINING_STEP_EXPERIENCE = 2;
export const TRAINING_STEP_DAYS = 3;
export const TRAINING_STEP_PAIN = 4;
export const TRAINING_STEP_ACTIVITY = 5;
export const TRAINING_STEP_PLACE = 6;
export const TRAINING_STEP_INVENTORY = 7;
export const TRAINING_STEP_REVEAL = 8;
export const TRAINING_STEP_DONE = 9;

export type TrainingSetupRoute =
  | "TrainingSetupHealth"
  | "TrainingSetupGoal"
  | "TrainingSetupExperience"
  | "TrainingSetupDays"
  | "TrainingSetupPain"
  | "TrainingSetupActivity"
  | "TrainingSetupPlace"
  | "TrainingSetupInventory"
  | "TrainingSetupReveal";

export const TRAINING_ROUTE_BY_STEP: Record<number, TrainingSetupRoute> = {
  [TRAINING_STEP_HEALTH]: "TrainingSetupHealth",
  [TRAINING_STEP_GOAL]: "TrainingSetupGoal",
  [TRAINING_STEP_EXPERIENCE]: "TrainingSetupExperience",
  [TRAINING_STEP_DAYS]: "TrainingSetupDays",
  [TRAINING_STEP_PAIN]: "TrainingSetupPain",
  [TRAINING_STEP_ACTIVITY]: "TrainingSetupActivity",
  [TRAINING_STEP_PLACE]: "TrainingSetupPlace",
  [TRAINING_STEP_INVENTORY]: "TrainingSetupInventory",
  [TRAINING_STEP_REVEAL]: "TrainingSetupReveal",
};

export const routeForTrainingStep = (step: number): TrainingSetupRoute =>
  TRAINING_ROUTE_BY_STEP[step] ?? "TrainingSetupHealth";

export const advanceTrainingStep = (step: number, trainingPlace?: "gym" | "home" | null): number => {
  let next = step + 1;
  if (step === TRAINING_STEP_PLACE) {
    next = trainingPlace === "gym" ? TRAINING_STEP_REVEAL : TRAINING_STEP_INVENTORY;
  }
  return next;
};