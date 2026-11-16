// Utils
import { trackEvent } from "@/analytics/events";
import { insertWorkoutLog } from "@/repositories/workoutRepository";
import { replaceExerciseLogsForWorkout } from "@/repositories/exerciseLogRepository";

// Types
import type {
  SessionKind,
  SessionOutcome,
  WorkoutSource,
  WorkoutType,
} from "@/domain/types";
import type { BandName } from "@/plan/types";

export const KIND_TYPE: Record<SessionKind, WorkoutType> = {
  strength: "strength",
  deload: "strength",
  cardio: "cardio",
  recovery: "cardio",
  recurring_block: "mixed",
  complementary: "other",
};

export const KIND_SOURCE: Record<SessionKind, WorkoutSource> = {
  strength: "plan",
  deload: "plan",
  cardio: "plan",
  recovery: "plan",
  recurring_block: "recurring",
  complementary: "plan",
};

export const EFFORT_RPE: Record<string, number> = {
  easy: 3,
  moderate: 5,
  hard: 7,
};

export type ExerciseDetailWrite = {
  exerciseId: string;
  setIndex: number;
  loadKg: number | null;
  reps: number | null;
  rir: number | null;
};

export const logPlanSession = async (input: {
  userId: string;
  date: string;
  kind: SessionKind;
  durationMin: number;
  rpe: number;
  planSessionClientId: string;
  outcome: SessionOutcome;
  bandApplied: BandName | null;
  details?: ExerciseDetailWrite[];
}): Promise<void> => {
  const saved = await insertWorkoutLog(input.userId, {
    date: input.date,
    type: KIND_TYPE[input.kind],
    durationMin: input.durationMin,
    rpe: input.rpe,
    planSessionClientId: input.planSessionClientId,
    outcome: input.outcome,
    bandApplied: input.bandApplied,
    source: KIND_SOURCE[input.kind],
  });
  if (input.details && input.details.length > 0) {
    await replaceExerciseLogsForWorkout(
      input.userId,
      saved.clientId,
      input.details.map((item) => ({
        workoutLogClientId: saved.clientId,
        exerciseId: item.exerciseId,
        setIndex: item.setIndex,
        loadKg: item.loadKg,
        reps: item.reps,
        rir: item.rir,
      })),
    );
  }
  if (input.bandApplied) {
    trackEvent("session_logged", { outcome: input.outcome, band: input.bandApplied });
  }
};
