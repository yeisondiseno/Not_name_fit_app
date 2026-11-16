import { offsetIsoDate, todayIsoDate } from "@/db/database";
import { isoMondayOf } from "@/plan/dates";
import { computeLiftsDown } from "@/plan/liftsDown";
import type { ClosingInputs } from "@/plan/closeMesocycle";
import type { LocalExerciseLog, WorkoutLog } from "@/domain/types";
import { getRecoveryScoresRange } from "@/repositories/recoveryScoreRepository";

export const buildClosingInputs = async (input: {
  userId: string;
  workouts: WorkoutLog[];
  exerciseLogs: LocalExerciseLog[];
  planStart: string;
  planEnd: string;
}): Promise<ClosingInputs> => {
  const planSessions = input.workouts.filter(
    (row) =>
      row.source === "plan" &&
      row.date >= input.planStart &&
      row.date <= input.planEnd &&
      row.setsDone != null &&
      row.setsDone > 0,
  );
  const weekStart = isoMondayOf(todayIsoDate());
  const scores = await getRecoveryScoresRange(input.userId, offsetIsoDate(weekStart, -6), todayIsoDate());
  const yellowRedDays = scores.filter((row) => row.band === "yellow" || row.band === "red").length;

  const painFlags = input.exerciseLogs.filter((row) => row.painFlag).length;
  const substitutions = input.exerciseLogs.filter((row) => row.substitutionReason != null).length;
  const liftsDown = computeLiftsDown(input.exerciseLogs, input.workouts);

  const adherence =
    planSessions.length === 0
      ? 0
      : Math.min(
          1,
          planSessions.filter((row) => row.outcome === "done" || row.outcome === "adjusted").length /
            Math.max(1, planSessions.length),
        );

  return {
    sessions_with_set_logs: new Set(planSessions.map((row) => row.clientId)).size,
    adherence_rate: adherence,
    progress_main_lifts_rate: adherence >= 0.8 ? 0.65 : 0.4,
    rir_drift_max: 0.5,
    rir_over_target_weeks: 0,
    yellow_red_days_max_per_week: yellowRedDays,
    pain_events_total: painFlags,
    pain_substitutions: substitutions,
    avg_rpe: 7,
    lifts_down_sessions: liftsDown ? 2 : 0,
    stall_weeks_max: adherence < 0.6 ? 2 : 0,
    exercise_swap_count: substitutions,
  };
};