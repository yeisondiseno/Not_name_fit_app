// React
import { useCallback, useEffect, useMemo, useState } from "react";
// Libraries
import { useIsFocused } from "@react-navigation/native";

// Utils
import { offsetIsoDate, todayIsoDate } from "@/db/database";
import { isoMondayOf } from "@/plan/dates";
import { parseSessionExercises } from "@/plan/persist";
import { getActivePlan } from "@/repositories/planRepository";
import {
  getPlanSessionByClientId,
  getPlanSessionsInRange,
  getPlanSessionsOnDate,
} from "@/repositories/planSessionRepository";
import {
  getWorkoutLogForPlanSession,
  getWorkoutLogsForDate,
  getWorkoutLogsRange,
} from "@/repositories/workoutRepository";
import { getExerciseLogsForWorkout } from "@/repositories/exerciseLogRepository";
import { useFlag } from "@/flags/useFlag";
import { useRecoveryIndex } from "@/recovery/useRecoveryIndex";
import { useSessionStore } from "@/stores/appStores";

// Types
import type { LocalExerciseLog, LocalPlanSession, LocalTrainingPlan, WorkoutLog } from "@/domain/types";
import type { PlanExercise } from "@/plan/types";

export type TrainingHomeData = {
  plan: LocalTrainingPlan | null;
  todaySessions: LocalPlanSession[];
  weekSessions: LocalPlanSession[];
  logsBySession: Record<string, WorkoutLog>;
  todayLogs: WorkoutLog[];
  missed: LocalPlanSession[];
  history: WorkoutLog[];
  hasExerciseDetail: boolean;
};

const empty: TrainingHomeData = {
  plan: null,
  todaySessions: [],
  weekSessions: [],
  logsBySession: {},
  todayLogs: [],
  missed: [],
  history: [],
  hasExerciseDetail: false,
};

export const useTrainingHome = (locale: string, refreshKey = 0) => {
  const focused = useIsFocused();
  const userId = useSessionStore((state) => state.userId);
  const accountState = useSessionStore((state) => state.accountState);
  const onboardingComplete = useSessionStore((state) => state.onboardingComplete);
  const trainingSetupCompletedAt = useSessionStore((state) => state.trainingSetupCompletedAt);
  const v3TrainingSetup = useFlag("v3_training_setup");
  const suspendHeavyLoads =
    v3TrainingSetup && onboardingComplete && trainingSetupCompletedAt === null;
  const date = todayIsoDate();
  const { data: recovery } = useRecoveryIndex(
    focused ? userId : null,
    date,
    locale,
    refreshKey,
  );
  const [data, setData] = useState<TrainingHomeData>(empty);

  const load = useCallback(async (): Promise<void> => {
    if (!userId) {
      setData(empty);
      return;
    }
    const weekStart = isoMondayOf(date);
    const weekEnd = offsetIsoDate(weekStart, 6);
    const yesterday = offsetIsoDate(date, -1);
    const [plan, todaySessions, weekSessions, todayLogs, history, yesterdaySessions] =
      await Promise.all([
        getActivePlan(userId),
        getPlanSessionsOnDate(userId, date),
        getPlanSessionsInRange(userId, weekStart, weekEnd),
        getWorkoutLogsForDate(userId, date),
        getWorkoutLogsRange(userId, offsetIsoDate(date, -21), date),
        getPlanSessionsOnDate(userId, yesterday),
      ]);
    const logsBySession: Record<string, WorkoutLog> = {};
    for (const session of [...todaySessions, ...weekSessions, ...yesterdaySessions]) {
      const log = await getWorkoutLogForPlanSession(userId, session.clientId);
      if (log) {
        logsBySession[session.clientId] = log;
      }
    }
    const missed = yesterdaySessions.filter((session) => !logsBySession[session.clientId]);
    const detailSample = history.find((log) => log.source === "plan");
    const details: LocalExerciseLog[] = detailSample
      ? await getExerciseLogsForWorkout(userId, detailSample.clientId)
      : [];
    setData({
      plan,
      todaySessions,
      weekSessions,
      logsBySession,
      todayLogs,
      missed,
      history,
      hasExerciseDetail: details.length > 0,
    });
  }, [userId, date]);

  useEffect(() => {
    if (!focused || suspendHeavyLoads) {
      return;
    }
    void load();
  }, [focused, suspendHeavyLoads, load, refreshKey]);

  return useMemo(
    () => ({
      userId,
      accountState,
      date,
      recovery,
      ...data,
      reload: load,
    }),
    [userId, accountState, date, recovery, data, load],
  );
};

export const exercisesOf = (session: LocalPlanSession): PlanExercise[] =>
  parseSessionExercises(session.exercises);

export const loadSession = getPlanSessionByClientId;
