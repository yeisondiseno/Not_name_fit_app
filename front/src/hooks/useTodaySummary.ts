// React
import { useEffect, useState } from "react";

// Utils
import { offsetIsoDate } from "@/db/database";
import { getDailyCheckin, getNutritionCheckin } from "@/repositories/checkinRepository";
import { getRecoveryScoresRange } from "@/repositories/recoveryScoreRepository";
import { getSleepLog } from "@/repositories/sleepRepository";
import { getActiveUser } from "@/repositories/userRepository";
import { getWorkoutLog } from "@/repositories/workoutRepository";

// Types
import type {
  DailyCheckin,
  NutritionCheckin,
  SleepLog,
  UserGoal,
  WorkoutLog,
} from "@/domain/types";
import type { TrendPoint } from "@/ui/TrendMini";

export type TodaySummary = {
  goal: UserGoal | null;
  checkin: DailyCheckin | null;
  sleep: SleepLog | null;
  workout: WorkoutLog | null;
  nutrition: NutritionCheckin | null;
  history: TrendPoint[];
};

const EMPTY_SUMMARY: TodaySummary = {
  goal: null,
  checkin: null,
  sleep: null,
  workout: null,
  nutrition: null,
  history: [],
};

/** Everything the Today screen needs to show what is logged and what is pending. */
export const useTodaySummary = (
  userId: string | null,
  date: string,
  refreshKey: number,
): TodaySummary => {
  const [summary, setSummary] = useState<TodaySummary>(EMPTY_SUMMARY);

  // External system: local SQLite reads, re-run whenever Today regains focus.
  useEffect(() => {
    if (!userId) {
      return;
    }
    let cancelled = false;
    void Promise.all([
      getActiveUser(),
      getDailyCheckin(userId, date),
      getSleepLog(userId, date),
      getWorkoutLog(userId, date),
      getNutritionCheckin(userId, date),
      getRecoveryScoresRange(userId, offsetIsoDate(date, -13), date),
    ])
      .then(([user, checkin, sleep, workout, nutrition, scores]) => {
        if (cancelled) {
          return;
        }
        setSummary({
          goal: user?.goal ?? null,
          checkin,
          sleep,
          workout,
          nutrition,
          history: scores.map((row) => ({ date: row.date, value: row.value, band: row.band })),
        });
      })
      .catch(() => {
        // Keep the last good summary; the index card still renders from its own source.
      });
    return () => {
      cancelled = true;
    };
  }, [userId, date, refreshKey]);

  return summary;
};
