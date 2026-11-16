/** Full birth date for v3 PATCH only — in-process memory (TRD §6.9.1, Option B; never SQLite / SecureStore). */

let pendingBirthDate: string | null = null;

export const stashPendingBirthDate = async (isoDate: string): Promise<void> => {
  pendingBirthDate = isoDate;
};

export const takePendingBirthDate = async (): Promise<string | null> => pendingBirthDate;

export const clearPendingBirthDate = async (): Promise<void> => {
  pendingBirthDate = null;
};

export const clearSensitiveOnboardingDraft = async (): Promise<void> => {
  pendingBirthDate = null;
};