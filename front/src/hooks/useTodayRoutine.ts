// React
import { useCallback, useEffect, useState } from "react";

// Utils
import { readFoodFlags } from "@/food/foodFlags";
import { getDatabase } from "@/db/database";
import { logicalIsoDate } from "@/today/dayBoundary";
import { routineForDay, type RoutineForDayResult } from "@/plan/routineForDay";
import { getCurrentScreening } from "@/screening/screeningStore";
import {
  countWalkDaysInIsoWeek,
  getComplementaryLogForDate,
  getRestLogForDate,
  getWalkLogForDate,
} from "@/repositories/routineLogRepository";
import { useTrainingHome } from "@/hooks/useTrainingHome";
import { useSessionStore } from "@/stores/appStores";

// Types
import type { ScreeningStatus } from "@/domain/types";

const emptyRoutine: RoutineForDayResult = {
  items: [],
  weeklyWalkDays: 0,
  weeklyWalkGoal: 0,
  showWeeklyWalkRow: false,
  dayClosed: false,
};

export const useTodayRoutine = (locale: string, refreshKey = 0) => {
  const userId = useSessionStore((state) => state.userId);
  const accountState = useSessionStore((state) => state.accountState);
  const home = useTrainingHome(locale, refreshKey);
  const [routine, setRoutine] = useState<RoutineForDayResult>(emptyRoutine);
  const [logicalDate, setLogicalDate] = useState(() => logicalIsoDate(new Date()));
  const [screeningStatus, setScreeningStatus] = useState<ScreeningStatus>("cleared");

  const load = useCallback(async (): Promise<void> => {
    if (!userId) {
      setRoutine(emptyRoutine);
      return;
    }
    const date = logicalIsoDate(new Date());
    setLogicalDate(date);
    const screening = await getCurrentScreening();
    const limited = accountState === "active_limited" || screening?.effective_status === "limited";
    const effective: ScreeningStatus = limited ? "limited" : "cleared";
    setScreeningStatus(effective);

    const db = await getDatabase();
    const userRow = await db.getFirstAsync<{ food_setup_completed_at: string | null }>(
      "SELECT food_setup_completed_at FROM users WHERE id = ?;",
      [userId],
    );
    const foodFlags = await readFoodFlags(userRow?.food_setup_completed_at);

    const [walkLog, complementaryLog, restLog, walkDaysThisWeek] = await Promise.all([
      getWalkLogForDate(userId, date),
      getComplementaryLogForDate(userId, date),
      getRestLogForDate(userId, date),
      countWalkDaysInIsoWeek(userId, date),
    ]);

    const band = home.recovery?.band ?? "green";
    const confidence = home.recovery?.confidence ?? "low";

    setRoutine(
      routineForDay({
        logicalDate: date,
        plan: home.plan,
        band,
        confidence,
        screeningStatus: effective,
        accountLimited: accountState === "active_limited",
        foodFlags,
        todaySessions: home.todaySessions,
        logsBySession: home.logsBySession,
        walkLog,
        complementaryLog,
        restLog,
        walkDaysThisWeek,
      }),
    );
  }, [
    userId,
    accountState,
    home.plan,
    home.todaySessions,
    home.logsBySession,
    home.recovery?.band,
    home.recovery?.confidence,
  ]);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  return {
    routine,
    logicalDate,
    screeningStatus,
    plan: home.plan,
    band: home.recovery?.band ?? "green",
    reload: load,
  };
};