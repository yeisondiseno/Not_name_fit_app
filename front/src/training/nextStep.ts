/** Which set prompt to show next (approach / probe / working). */

export type NextStepKind = "approach" | "probe" | "working" | "exercise_done" | "session_done";

export type NextStepInput = {
  exerciseId: string;
  setsInExercise: number;
  targetWorkingSets: number;
  probeDone: boolean;
  isLastExercise: boolean;
};

export const nextStep = (input: NextStepInput): NextStepKind => {
  if (input.setsInExercise === 0) {
    return "approach";
  }
  if (!input.probeDone && input.setsInExercise === 1) {
    return "probe";
  }
  const workingLogged = Math.max(0, input.setsInExercise - (input.probeDone ? 2 : 1));
  if (workingLogged < input.targetWorkingSets) {
    return "working";
  }
  return input.isLastExercise ? "session_done" : "exercise_done";
};