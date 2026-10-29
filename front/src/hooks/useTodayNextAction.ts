// React
import { useCallback, useEffect, useMemo, useState } from "react";

// Utils
import { logicalIsoDate } from "@/today/dayBoundary";
import { resolveNextAction } from "@/today/nextAction";
import { adjustSession } from "@/plan/adjustSession";
import { isoMondayOf } from "@/plan/dates";
import { exercisesOf, useTrainingHome } from "@/hooks/useTrainingHome";
import { getActivePainAreaIds } from "@/pain/painStore";
import { getSleepLog } from "@/repositories/sleepRepository";
import { getDailyCheckin, getNutritionCheckin } from "@/repositories/checkinRepository";
import { useSessionStore } from "@/stores/appStores";

// Types
import type { NextActionInput, NextActionResult } from "@/today/nextAction.types";
import type { LocalPlanSession } from "@/domain/types";
import type { PainAreaId } from "@/pain/types";

const strengthSession = (sessions: LocalPlanSession[]): LocalPlanSession | undefined =>
  sessions.find((session) => session.kind === "strength" || session.kind === "deload");

export const useTodayNextAction = (locale: string, refreshKey = 0) => {
  const userId = useSessionStore((state) => state.userId);
  const accountState = useSessionStore((state) => state.accountState);
  const home = useTrainingHome(locale, refreshKey);
  const [sleepLogged, setSleepLogged] = useState(false);
  const [checkinDone, setCheckinDone] = useState(false);
  const [foodLogged, setFoodLogged] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [painAreas, setPainAreas] = useState<PainAreaId[]>([]);

  const logicalDate = useMemo(() => logicalIsoDate(now), [now]);
  const todaySession = useMemo(() => strengthSession(home.todaySessions), [home.todaySessions]);
  const sessionLogged = useMemo(
    () => (todaySession ? Boolean(home.logsBySession[todaySession.clientId]) : false),
    [todaySession, home.logsBySession],
  );
  const hasPlannedSession = Boolean(todaySession);
  const isRestDay = !hasPlannedSession;

  const band = home.recovery?.band ?? "green";
  const lowConfidence = home.recovery?.confidence === "low";

  const adjusted = useMemo(() => {
    if (!todaySession) {
      return null;
    }
    const session = {
      day_index: todaySession.dayIndex,
      weekday: todaySession.weekday,
      kind: todaySession.kind,
      name_key: todaySession.nameKey,
      planned_minutes: todaySession.plannedMinutes,
      recurring_activity_kind: null,
      exercises: exercisesOf(todaySession),
    };
    return adjustSession(session, band, home.recovery?.confidence ?? "low", painAreas);
  }, [todaySession, band, home.recovery?.confidence, painAreas]);

  const loadPain = useCallback(async (): Promise<void> => {
    if (!userId) {
      setPainAreas([]);
      return;
    }
    const areas = await getActivePainAreaIds(userId);
    setPainAreas(areas);
  }, [userId]);

  const loadLogs = useCallback(async (): Promise<void> => {
    if (!userId) {
      setSleepLogged(false);
      setCheckinDone(false);
      setFoodLogged(false);
      return;
    }
    const date = logicalIsoDate(new Date());
    const [sleep, checkin, food] = await Promise.all([
      getSleepLog(userId, date),
      getDailyCheckin(userId, date),
      getNutritionCheckin(userId, date),
    ]);
    setSleepLogged(Boolean(sleep));
    setCheckinDone(Boolean(checkin));
    setFoodLogged(Boolean(food));
  }, [userId]);

  useEffect(() => {
    setNow(new Date());
    void loadLogs();
    void loadPain();
  }, [loadLogs, loadPain, refreshKey]);

  const input: NextActionInput = useMemo(
    () => ({
      now,
      sleepLogged,
      checkinDone,
      hasPlannedSession,
      sessionLogged,
      recoveryBand: band,
      accountState,
      foodLogged,
      isRestDay,
      sessionNameKey: todaySession?.nameKey,
      adjustmentCopyKey: adjusted?.copy_key?.replace("training.", "") ?? null,
      plannedMinutes: todaySession?.plannedMinutes,
      lowConfidence,
    }),
    [
      now,
      sleepLogged,
      checkinDone,
      hasPlannedSession,
      sessionLogged,
      band,
      accountState,
      foodLogged,
      isRestDay,
      todaySession,
      adjusted,
      lowConfidence,
    ],
  );

  const nextAction: NextActionResult = useMemo(() => resolveNextAction(input), [input]);

  const weekProgress = useMemo(() => {
    if (!home.plan) {
      return null;
    }
    const planStartMonday = isoMondayOf(home.plan.startsOn);
    const currentMonday = isoMondayOf(logicalDate);
    const weekIndex =
      Math.floor(
        (new Date(`${currentMonday}T12:00:00`).getTime() -
          new Date(`${planStartMonday}T12:00:00`).getTime()) /
          (7 * 24 * 60 * 60 * 1000),
      ) + 1;
    const weekSessions = home.weekSessions.filter(
      (session) => session.kind === "strength" || session.kind === "deload",
    );
    const done = weekSessions.filter((session) => home.logsBySession[session.clientId]).length;
    return {
      weekIndex: Math.min(Math.max(weekIndex, 1), home.plan.mesocycleWeeks),
      mesocycleWeeks: home.plan.mesocycleWeeks,
      done,
      total: weekSessions.length,
      sessions: weekSessions,
    };
  }, [home.plan, home.weekSessions, home.logsBySession, logicalDate]);

  return {
    nextAction,
    input,
    home,
    todaySession,
    adjusted,
    weekProgress,
    logicalDate,
    reload: loadLogs,
  };
};
