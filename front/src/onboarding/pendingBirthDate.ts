/** Full birth date for v3 PATCH only — never SQLite outbox (TRD §6.9.1, Option B). */

import * as SecureStore from "expo-secure-store";

const KEY = "onboarding.v3.pending_birth_date";

export const stashPendingBirthDate = async (isoDate: string): Promise<void> => {
  await SecureStore.setItemAsync(KEY, isoDate);
};

export const takePendingBirthDate = async (): Promise<string | null> => {
  const raw = await SecureStore.getItemAsync(KEY);
  if (!raw) {
    return null;
  }
  return raw;
};

export const clearPendingBirthDate = async (): Promise<void> => {
  await SecureStore.deleteItemAsync(KEY);
};

export const clearSensitiveOnboardingDraft = async (): Promise<void> => {
  await clearPendingBirthDate();
};