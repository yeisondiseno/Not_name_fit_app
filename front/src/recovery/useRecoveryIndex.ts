// React
import { useCallback, useEffect, useState } from "react";

// Utils
import { offsetIsoDate } from "@/db/database";
import { getActiveUser } from "@/repositories/userRepository";
import { getSleepLog } from "@/repositories/sleepRepository";
import { getWorkoutLogsRange } from "@/repositories/workoutRepository";
import {
  getDailyCheckin,
  getNutritionCheckin,
} from "@/repositories/checkinRepository";
import {
  getRecoveryScore,
  upsertRecoveryScore,
} from "@/repositories/recoveryScoreRepository";
import { computeScore } from "@/recovery/computeScore";
import { explainScore, type ScoreReason } from "@/recovery/explainScore";
import { getBundledRuleset } from "@/recovery/ruleset";

// Types
import { DEFAULT_SLEEP_HOURS, type LocalRecoveryScore } from "@/domain/types";
import type { BandCopy, ScoreInputs, ScoreOutput } from "@/recovery/types";

export type RecoveryIndexView = ScoreOutput & {
  bandCopy: BandCopy;
  /** Why the index is what it is today; null when no single factor stands out. */
  reason: ScoreReason | null;
  persisted: LocalRecoveryScore | null;
};

const resolveBandCopy = (
  score: ScoreOutput,
  locale: string,
): BandCopy => {
  const ruleset = getBundledRuleset();
  const lang = locale.startsWith("en") ? "en" : "es";
  const texts = ruleset.band_texts[lang];
  if (score.confidence === "low") {
    return texts.low_confidence;
  }
  return texts[score.band];
};

export const computeAndPersistRecoveryIndex = async (
  userId: string,
  date: string,
  locale: string,
): Promise<RecoveryIndexView> => {
  const user = await getActiveUser();
  const ruleset = getBundledRuleset();
  const windowStart = offsetIsoDate(date, -6);

  const [sleep, checkin, nutrition, workouts] = await Promise.all([
    getSleepLog(userId, date),
    getDailyCheckin(userId, date),
    getNutritionCheckin(userId, date),
    getWorkoutLogsRange(userId, windowStart, date),
  ]);

  const inputs: ScoreInputs = {
    date,
    locale,
    baseline: {
      target_sleep_hours: user?.targetSleepHours ?? DEFAULT_SLEEP_HOURS,
      training_days_per_week: user?.trainingDaysPerWeek ?? 4,
    },
    sleep: sleep ? { hours: sleep.hours, quality: sleep.quality } : null,
    checkin: checkin
      ? { energy: checkin.energy, mood: checkin.mood, soreness: checkin.soreness }
      : null,
    nutrition: nutrition
      ? { adherence: nutrition.adherence, hydration: nutrition.hydration ?? undefined }
      : null,
    workouts: workouts
      .filter((w) => !w.outcome || !["skipped", "replaced"].includes(w.outcome))
      .map((w) => ({
        date: w.date,
        duration_min: w.durationMin,
        rpe: w.rpe,
      })),
  };
  const score = computeScore(inputs, ruleset);

  const persisted = await upsertRecoveryScore(userId, date, score);
  return {
    ...score,
    bandCopy: resolveBandCopy(score, locale),
    reason: explainScore(score, inputs),
    persisted,
  };
};

export const useRecoveryIndex = (
  userId: string | null,
  date: string,
  locale: string,
  refreshKey = 0,
): { data: RecoveryIndexView | null; loading: boolean; refresh: () => void } => {
  const [data, setData] = useState<RecoveryIndexView | null>(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => {
    setTick((value) => value + 1);
  }, []);

  useEffect(() => {
    if (!userId) {
      setData(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    void (async () => {
      try {
        const result = await computeAndPersistRecoveryIndex(userId, date, locale);
        if (!cancelled) {
          setData(result);
        }
      } catch {
        const cached = await getRecoveryScore(userId, date);
        if (!cancelled && cached) {
          const partial: ScoreOutput = {
            value: cached.value,
            band: cached.band,
            confidence: cached.confidence,
            factors: JSON.parse(cached.factorsJson) as ScoreOutput["factors"],
            ruleset_version: cached.rulesetVersion,
          };
          setData({
            ...partial,
            bandCopy: resolveBandCopy(partial, locale),
            reason: explainScore(partial, null),
            persisted: cached,
          });
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [userId, date, locale, refreshKey, tick]);

  return { data, loading, refresh };
};
