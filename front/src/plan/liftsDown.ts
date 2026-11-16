import type { LocalExerciseLog, WorkoutLog } from "@/domain/types";

const peakLoadForWorkout = (
  logs: LocalExerciseLog[],
  workoutClientId: string,
): number => {
  let peak = 0;
  for (const row of logs) {
    if (row.deletedAt || row.workoutLogClientId !== workoutClientId) {
      continue;
    }
    if (row.setType != null && row.setType !== "working") {
      continue;
    }
    if (row.loadKg == null || row.loadKg <= 0) {
      continue;
    }
    peak = Math.max(peak, row.loadKg);
  }
  return peak;
};

/** True when at least two plan sessions show a lower peak working load than the prior session. */
export const computeLiftsDown = (
  exerciseLogs: LocalExerciseLog[],
  workoutLogs: WorkoutLog[],
): boolean => {
  const planWorkouts = workoutLogs
    .filter((row) => row.source === "plan" && !row.deletedAt)
    .sort((a, b) => a.date.localeCompare(b.date) || a.updatedAt.localeCompare(b.updatedAt));
  if (planWorkouts.length < 3) {
    return false;
  }

  let dropSessions = 0;
  for (let index = 1; index < planWorkouts.length; index += 1) {
    const previous = peakLoadForWorkout(exerciseLogs, planWorkouts[index - 1]!.clientId);
    const current = peakLoadForWorkout(exerciseLogs, planWorkouts[index]!.clientId);
    if (previous > 0 && current > 0 && current < previous * 0.95) {
      dropSessions += 1;
    }
  }
  return dropSessions >= 2;
};