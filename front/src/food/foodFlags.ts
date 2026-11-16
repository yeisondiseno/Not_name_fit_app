/** Owner Food flags for Training / anchors (SecureStore + local completion). */

import * as SecureStore from "expo-secure-store";

export type FoodFlags = {
  foodSetupCompleted: boolean;
  edSignals: boolean;
  lowEaSignals: boolean;
  obstetricOrLactation: boolean;
  clinicalExclusion: boolean;
};

const FLAGS_KEY = "food.flags";

export const defaultFoodFlags = (foodSetupCompleted: boolean): FoodFlags => ({
  foodSetupCompleted,
  edSignals: false,
  lowEaSignals: false,
  obstetricOrLactation: false,
  clinicalExclusion: false,
});

type StoredFlags = {
  ed_signals?: boolean;
  low_ea_signals?: boolean;
  obstetric_or_lactation?: boolean;
  clinical_exclusion?: boolean;
};

export const persistFoodFlags = async (flags: FoodFlags): Promise<void> => {
  const stored: StoredFlags = {
    ed_signals: flags.edSignals,
    low_ea_signals: flags.lowEaSignals,
    obstetric_or_lactation: flags.obstetricOrLactation,
    clinical_exclusion: flags.clinicalExclusion,
  };
  await SecureStore.setItemAsync(FLAGS_KEY, JSON.stringify(stored));
};

export const readFoodFlags = async (
  foodSetupCompletedAt: string | null | undefined,
): Promise<FoodFlags> => {
  const completed = Boolean(foodSetupCompletedAt);
  try {
    const raw = await SecureStore.getItemAsync(FLAGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredFlags;
      return {
        foodSetupCompleted: completed,
        edSignals: Boolean(parsed.ed_signals),
        lowEaSignals: Boolean(parsed.low_ea_signals),
        obstetricOrLactation: Boolean(parsed.obstetric_or_lactation),
        clinicalExclusion: Boolean(parsed.clinical_exclusion),
      };
    }
  } catch {
    /* fall through */
  }
  return defaultFoodFlags(completed);
};

export const clearFoodFlags = async (): Promise<void> => {
  await SecureStore.deleteItemAsync(FLAGS_KEY);
};