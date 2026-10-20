// Types
import type { FactorName, ScoreInputs, ScoreOutput } from "@/recovery/types";

/** i18n key (namespace "today") plus interpolation values; translated in the UI. */
export type ScoreReason = {
  key: string;
  params?: Record<string, number>;
};

// Constants
/** Contributions below this (|Δ| < 2 index points) are too small to name as "the reason". */
const MIN_CONTRIBUTION = 0.02;
const SLEEP_TOLERANCE_H = 0.5;
const LOW_SCALE = 2;
const HIGH_SORENESS = 4;

const roundHalf = (value: number): number => Math.round(value * 2) / 2;

/**
 * The factor that best explains the band: on green, the strongest lift; on yellow/red,
 * the strongest drag. Falls back to the largest absolute move if none points that way.
 */
const dominantFactor = (
  score: ScoreOutput,
  inputs: ScoreInputs | null,
): { name: FactorName; contribution: number } | null => {
  const hasWorkouts = (inputs?.workouts?.length ?? 0) > 0;
  const ranked = (Object.entries(score.factors) as [FactorName, number][])
    .filter(([, contribution]) => Math.abs(contribution) >= MIN_CONTRIBUTION)
    // An empty training window scores as neutral-high; it is not evidence of "light load".
    .filter(([name]) => name !== "load" || hasWorkouts || inputs === null)
    .sort(([, a], [, b]) => Math.abs(b) - Math.abs(a));
  const wantPositive = score.band === "green";
  const top =
    ranked.find(([, contribution]) => contribution > 0 === wantPositive) ?? ranked[0];
  return top ? { name: top[0], contribution: top[1] } : null;
};

const explainSleep = (positive: boolean, inputs: ScoreInputs | null): ScoreReason => {
  const sleep = inputs?.sleep;
  const target = inputs?.baseline?.target_sleep_hours;
  if (!sleep || target === undefined) {
    return { key: positive ? "reason_sleep_good_generic" : "reason_sleep_low_generic" };
  }
  if (positive) {
    return { key: "reason_sleep_good", params: { hours: sleep.hours } };
  }
  if (sleep.hours < target - SLEEP_TOLERANCE_H) {
    return {
      key: "reason_sleep_short",
      params: { hours: sleep.hours, diff: roundHalf(target - sleep.hours), target },
    };
  }
  if (sleep.quality <= LOW_SCALE) {
    return { key: "reason_sleep_quality", params: { quality: sleep.quality } };
  }
  return { key: "reason_sleep_off_target", params: { target } };
};

const explainCheckin = (positive: boolean, inputs: ScoreInputs | null): ScoreReason => {
  const checkin = inputs?.checkin;
  if (positive || !checkin) {
    return { key: positive ? "reason_checkin_good" : "reason_checkin_low_generic" };
  }
  if (checkin.soreness >= HIGH_SORENESS) {
    return { key: "reason_checkin_soreness", params: { value: checkin.soreness } };
  }
  if (checkin.energy <= LOW_SCALE) {
    return { key: "reason_checkin_energy", params: { value: checkin.energy } };
  }
  if (checkin.mood <= LOW_SCALE) {
    return { key: "reason_checkin_mood", params: { value: checkin.mood } };
  }
  return { key: "reason_checkin_low_generic" };
};

const explainers: Record<FactorName, (positive: boolean, inputs: ScoreInputs | null) => ScoreReason> = {
  sleep: explainSleep,
  checkin: explainCheckin,
  load: (positive) => ({ key: positive ? "reason_load_light" : "reason_load_high" }),
  nutrition: (positive) => ({ key: positive ? "reason_nutrition_good" : "reason_nutrition_off" }),
};

/**
 * One sentence on why today's index is what it is: the factor that moved it most,
 * phrased with the user's own numbers when the raw inputs are available.
 * Low confidence names the missing log instead.
 */
export const explainScore = (
  score: ScoreOutput,
  inputs: ScoreInputs | null,
): ScoreReason | null => {
  if (score.confidence === "low") {
    return { key: "sleep" in score.factors ? "reason_missing_checkin" : "reason_missing_sleep" };
  }
  const dominant = dominantFactor(score, inputs);
  if (!dominant) {
    return null;
  }
  return explainers[dominant.name](dominant.contribution > 0, inputs);
};
