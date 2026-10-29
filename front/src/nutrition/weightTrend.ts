// Utils
import { offsetIsoDate } from "@/db/database";

// Types
import type { BodyWeightLog, WeightTrendSummary } from "@/nutrition/types";

const MIN_WEEKS = 2;
const MIN_WEIGH_INS_PER_WEEK = 3;

const average = (values: number[]): number | null => {
  if (values.length === 0) {
    return null;
  }
  return values.reduce((acc, value) => acc + value, 0) / values.length;
};

const weekStartMonday = (isoDate: string): string => {
  const date = new Date(`${isoDate}T12:00:00.000Z`);
  const day = date.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  date.setUTCDate(date.getUTCDate() + diff);
  return date.toISOString().slice(0, 10);
};

export const summarizeWeightTrend = (
  logs: BodyWeightLog[],
  logicalDate: string,
  targetPctMin: number | null,
  targetPctMax: number | null,
): WeightTrendSummary => {
  const active = logs.filter((row) => !row.deletedAt);
  const thisStart = weekStartMonday(logicalDate);
  const priorStart = offsetIsoDate(thisStart, -7);
  const priorEnd = offsetIsoDate(thisStart, -1);

  const inRange = (from: string, to: string): number[] =>
    active
      .filter((row) => row.measuredOn >= from && row.measuredOn <= to)
      .map((row) => row.weightKg);

  const thisWeek = inRange(thisStart, logicalDate);
  const priorWeek = inRange(priorStart, priorEnd);

  const thisAvg = average(thisWeek);
  const priorAvg = average(priorWeek);

  const weeksWithData =
    (thisWeek.length >= MIN_WEIGH_INS_PER_WEEK ? 1 : 0) +
    (priorWeek.length >= MIN_WEIGH_INS_PER_WEEK ? 1 : 0);

  const changePct =
    thisAvg !== null && priorAvg !== null && priorAvg > 0
      ? ((thisAvg - priorAvg) / priorAvg) * 100
      : null;

  return {
    ready: weeksWithData >= MIN_WEEKS,
    thisWeekAvgKg: thisAvg,
    priorWeekAvgKg: priorAvg,
    changePct,
    weighInsThisWeek: thisWeek.length,
    targetPctMin,
    targetPctMax,
  };
};
