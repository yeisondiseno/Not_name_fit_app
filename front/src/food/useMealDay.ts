// React
import { useCallback, useEffect, useMemo, useState } from "react";
// Libraries
import { useTranslation } from "react-i18next";

// Hooks
import { useLogAction } from "@/hooks/useLogAction";

// Utils
import { offsetIsoDate, todayIsoDate } from "@/db/database";
import { useFeedbackStore } from "@/stores/feedbackStore";
import { slotsFor } from "@/nutrition/meals/catalog";
import { frequentCodes, nextEligible, selectWeek, type SelectInput } from "@/nutrition/meals/selectOptions";
import { isoMondayOf } from "@/plan/dates";
import {
  applyDerivedAdherence,
  getMealLogs,
  getMealPrefs,
  getWeekSet,
  saveMealLog,
  saveMealPrefs,
  saveWeekSet,
} from "@/repositories/mealLogRepository";
import { deviceRegionCode } from "@/safety/safetyCopy";

// Types
import type { MealEntry, MealLog, MealPrefs, MealsMode, MealSlot, Region, WeekSet } from "@/nutrition/meals/types";

// Constants
const WINDOW_DAYS = 28;

// Types (module-local)
type Prefs = MealPrefs & { confirmed: boolean };

const region = (): Region => (deviceRegionCode() === "US" ? "US" : "CO");

/** Today's meals: weekly options, logs, swaps and preferences, all local and offline. */
export const useMealDay = (userId: string | null, mode: MealsMode | null, onDayChanged: () => void) => {
  const { t } = useTranslation("nutrition");
  const { run } = useLogAction();
  const showSnackbar = useFeedbackStore((state) => state.showSnackbar);
  const today = todayIsoDate();
  const week = isoMondayOf(today);
  const [prefs, setPrefs] = useState<Prefs | null>(null);
  const [logs, setLogs] = useState<MealLog[]>([]);
  const [pastWeeks, setPastWeeks] = useState<WeekSet[]>([]);
  const [weekSet, setWeekSet] = useState<WeekSet | null>(null);
  const [loaded, setLoaded] = useState(false);

  const slots = useMemo(() => slotsFor(prefs?.mealsPerDay ?? 3), [prefs?.mealsPerDay]);

  const buildInput = useCallback(
    (p: MealPrefs, history: MealLog[], past: WeekSet[], current?: WeekSet): SelectInput => ({
      slots: slotsFor(p.mealsPerDay),
      prefs: p,
      region: region(),
      logs: mode?.history ? history : [],
      pastWeeks: past,
      current,
      seed: `${userId}:${week}`,
    }),
    [mode?.history, userId, week],
  );

  useEffect(() => {
    if (!userId || !mode || mode.options === "off") {
      return;
    }
    void (async () => {
      const stored = await getMealPrefs(userId);
      const p: Prefs = stored ?? (await saveMealPrefs(userId, {}));
      const history = await getMealLogs(userId, offsetIsoDate(today, -WINDOW_DAYS), today);
      const past = (
        await Promise.all([1, 2, 3, 4].map((n) => getWeekSet(userId, offsetIsoDate(week, -7 * n))))
      ).filter((w): w is WeekSet => w !== null);
      let set = await getWeekSet(userId, week);
      if (!set) {
        set = selectWeek(buildInput(p, history, past), week);
        await saveWeekSet(userId, set);
      }
      setPrefs({ ...p, confirmed: stored?.confirmed ?? false });
      setLogs(history);
      setPastWeeks(past);
      setWeekSet(set);
      setLoaded(true);
    })().catch(() => setLoaded(true));
  }, [userId, mode, today, week, buildInput]);

  const todayLogs = useMemo(
    () => Object.fromEntries(logs.filter((l) => l.date === today).map((l) => [l.slot, l])) as Partial<Record<MealSlot, MealLog>>,
    [logs, today],
  );
  const yesterdayLogs = useMemo(() => {
    const yesterday = offsetIsoDate(today, -1);
    return Object.fromEntries(logs.filter((l) => l.date === yesterday).map((l) => [l.slot, l])) as Partial<Record<MealSlot, MealLog>>;
  }, [logs, today]);
  const frequent = useMemo(() => frequentCodes(logs), [logs]);

  const writeLog = useCallback(
    async (slot: MealSlot, log: MealLog | null): Promise<void> => {
      if (!userId) return;
      await saveMealLog(userId, today, slot, log);
      // Re-read so a late undo never works from a stale list.
      const next = await getMealLogs(userId, offsetIsoDate(today, -WINDOW_DAYS), today);
      setLogs(next);
      await applyDerivedAdherence(userId, today, next.filter((l) => l.date === today && slots.includes(l.slot)));
      onDayChanged();
    },
    [userId, today, slots, onDayChanged],
  );

  const logMeal = useCallback(
    (slot: MealSlot, entry: MealEntry): void => {
      const log: MealLog = { ...entry, date: today, slot };
      const previous = todayLogs[slot] ?? null;
      void run(() => writeLog(slot, log), {
        successMessage: log.outcome === "skipped" ? t("meals.nextMeal") : t("meals.logged"),
        action: { label: t("meals.undo"), onPress: () => void run(() => writeLog(slot, previous), { successMessage: t("meals.undone") }) },
      });
    },
    [run, writeLog, todayLogs, today, t],
  );

  const swap = useCallback(
    async (slot: MealSlot, recipeId: string): Promise<string | null> => {
      if (!userId || !prefs || !weekSet) return null;
      const next = nextEligible(slot, { ...buildInput(prefs, logs, pastWeeks, weekSet), current: weekSet });
      if (!next) return null;
      const state = weekSet.slots[slot] ?? { shown: [], swapped: [] };
      const updated: WeekSet = {
        ...weekSet,
        slots: { ...weekSet.slots, [slot]: { shown: state.shown.map((id) => (id === recipeId ? next : id)), swapped: [...state.swapped, recipeId] } },
      };
      setWeekSet(updated);
      await saveWeekSet(userId, updated);
      return next;
    },
    [userId, prefs, weekSet, logs, pastWeeks, buildInput],
  );

  const updatePrefs = useCallback(
    async (patch: Partial<MealPrefs> & { confirmed?: boolean }): Promise<void> => {
      if (!userId || !weekSet) return;
      const saved = await saveMealPrefs(userId, patch);
      const updated = selectWeek(buildInput(saved, logs, pastWeeks, weekSet), week);
      setPrefs(saved);
      setWeekSet(updated);
      await saveWeekSet(userId, updated);
    },
    [userId, weekSet, buildInput, logs, pastWeeks, week],
  );

  const hide = useCallback(
    (recipeId: string): void => {
      if (!prefs) return;
      const before = prefs.hidden;
      void updatePrefs({ hidden: [...before, recipeId] }).then(() =>
        showSnackbar({
          tone: "info",
          message: t("meals.hidden"),
          actionLabel: t("meals.undo"),
          onAction: () => void updatePrefs({ hidden: before }),
        }),
      );
    },
    [prefs, updatePrefs, showSnackbar, t],
  );

  return { loaded, prefs, slots, weekSet, todayLogs, yesterdayLogs, frequent, logMeal, swap, hide, updatePrefs };
};
