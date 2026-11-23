/**
 * Pure sleep-schedule rules (no I/O). Constants come from the coach skill:
 * `.claude/skills/training-planning/references/sleep-coaching.md` §2–3 and
 * `nutrition-planning/references/macros-timing.md` §6. Evidence: investigation/08.
 */

// Types
import type { SleepLog } from "@/domain/types";
import type { Band } from "@/recovery/types";

// Constants
export const MIN_TARGET_H = 7;
export const MAX_TARGET_H = 9;
/** Time to fall asleep plus brief waking (Ohayon 2017). */
export const ONSET_BUFFER_MIN = 30;
export const WIND_DOWN_LEADS = [30, 45, 60] as const;
export const DEFAULT_WIND_DOWN_LEAD = 45;
export const DEFAULT_WAKE_TIME = "06:00";
/** A night is "on schedule" when the wake time is within ±60 min of the anchor. */
export const REGULARITY_WINDOW_MIN = 60;
/** Summaries need at least this many logged nights. */
export const MIN_NIGHTS_FOR_SUMMARY = 3;
/** Coffee (~100 mg) at least ~9 h before bed (Gardiner 2023). */
export const LAST_COFFEE_BEFORE_BED_H = 9;
const CYCLE_MIN = 90;
const DAY_MIN = 24 * 60;

export const toMinutes = (hhmm: string): number => {
  const [h = 0, m = 0] = hhmm.split(":").map(Number);
  return (((h * 60 + m) % DAY_MIN) + DAY_MIN) % DAY_MIN;
};

export const toHHMM = (total: number): string => {
  const wrapped = ((Math.round(total) % DAY_MIN) + DAY_MIN) % DAY_MIN;
  return `${String(Math.floor(wrapped / 60)).padStart(2, "0")}:${String(wrapped % 60).padStart(2, "0")}`;
};

export const clampTarget = (hours: number): number =>
  Math.min(MAX_TARGET_H, Math.max(MIN_TARGET_H, Math.round(hours * 2) / 2));

/** Time to be in bed: wake − target − onset buffer. */
export const bedtimeFor = (wake: string, targetH: number): string =>
  toHHMM(toMinutes(wake) - Math.round(targetH * 60) - ONSET_BUFFER_MIN);

export const windDownAt = (bedtime: string, leadMin: number): string =>
  toHHMM(toMinutes(bedtime) - leadMin);

/** Latest coffee, rounded earlier to the half hour. */
export const lastCoffeeTime = (bedtime: string): string => {
  const raw = toMinutes(bedtime) - LAST_COFFEE_BEFORE_BED_H * 60;
  return toHHMM(Math.floor(raw / 30) * 30);
};

/** Hours between going to bed and getting up (wraps past midnight). */
export const hoursInBed = (bed: string, wake: string): number => {
  const diff = (toMinutes(wake) - toMinutes(bed) + DAY_MIN) % DAY_MIN;
  return diff / 60;
};

/** Pre-fill for "hours slept": time in bed minus the onset buffer, in 0.25 h steps. */
export const prefillHoursAsleep = (bed: string, wake: string): number =>
  Math.max(0, Math.round((hoursInBed(bed, wake) - ONSET_BUFFER_MIN / 60) * 4) / 4);

/** 90-min cycle bedtimes (an estimate, never a measurement), only when ≥ target. */
export const cycleOptions = (
  wake: string,
  targetH: number,
): { cycles: number; bedtime: string; hours: number }[] =>
  [5, 6]
    .map((cycles) => ({ cycles, hours: (cycles * CYCLE_MIN) / 60 }))
    .filter((option) => option.hours >= targetH)
    .map((option) => ({
      ...option,
      bedtime: toHHMM(toMinutes(wake) - option.cycles * CYCLE_MIN - ONSET_BUFFER_MIN),
    }));

export type WeekSummary = {
  nights: number;
  averageHours: number | null;
  nightsBelow: number;
  /** Σ max(0, target − hours): a long night never offsets a short one. */
  hoursBelow: number;
  /** Nights with a logged wake time inside the regularity window. */
  onSchedule: number;
  withWakeTime: number;
};

export const summarizeWeek = (
  logs: Pick<SleepLog, "hours" | "wakeTime">[],
  targetH: number,
  wakeAnchor: string | null,
): WeekSummary => {
  const nights = logs.length;
  const total = logs.reduce((sum, log) => sum + log.hours, 0);
  const below = logs.filter((log) => log.hours < targetH);
  const withWake = logs.filter((log) => log.wakeTime !== null);
  const onSchedule = wakeAnchor
    ? withWake.filter((log) => {
        const gap = Math.abs(toMinutes(log.wakeTime ?? wakeAnchor) - toMinutes(wakeAnchor));
        return Math.min(gap, DAY_MIN - gap) <= REGULARITY_WINDOW_MIN;
      }).length
    : 0;
  return {
    nights,
    averageHours: nights ? Math.round((total / nights) * 10) / 10 : null,
    nightsBelow: below.length,
    hoursBelow: Math.round(below.reduce((sum, log) => sum + (targetH - log.hours), 0) * 10) / 10,
    onSchedule,
    withWakeTime: withWake.length,
  };
};

export type WearPattern = "recovering" | "accumulated" | "lever" | "oneoff" | "load";

/**
 * Coach reading for "Desgaste físico" (sleep-coaching.md §4.1). Display-only:
 * it explains the engine's band, never changes it.
 */
export const wearPattern = (input: {
  lastNightHours: number | null;
  previousNightShort: boolean;
  week: WeekSummary;
  targetH: number;
  band: Band | null;
  loadContribution: number | undefined;
}): WearPattern | null => {
  const { lastNightHours, previousNightShort, week, targetH, band, loadContribution } = input;
  const weekBelow =
    week.nights >= MIN_NIGHTS_FOR_SUMMARY && week.averageHours !== null && week.averageHours < targetH;
  const loadDrags = (loadContribution ?? 0) < 0;
  if (lastNightHours !== null && lastNightHours >= targetH && previousNightShort) {
    return "recovering";
  }
  if (weekBelow && loadDrags) {
    return "accumulated";
  }
  if (weekBelow && band === "green") {
    return "lever";
  }
  if (lastNightHours !== null && lastNightHours < targetH - 0.5) {
    return "oneoff";
  }
  if (lastNightHours !== null && lastNightHours >= targetH && loadDrags) {
    return "load";
  }
  return null;
};
