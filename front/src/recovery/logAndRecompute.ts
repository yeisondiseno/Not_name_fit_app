// Utils
import { getRecoveryScore } from "@/repositories/recoveryScoreRepository";
import { computeAndPersistRecoveryIndex } from "@/recovery/useRecoveryIndex";

export type IndexDelta = {
  previous: number | null;
  next: number;
};

/** Runs a log write, recomputes today's index, and reports how the index moved. */
export const logAndRecompute = async (
  userId: string,
  date: string,
  locale: string,
  write: () => Promise<void>,
): Promise<IndexDelta> => {
  const before = await getRecoveryScore(userId, date);
  await write();
  const after = await computeAndPersistRecoveryIndex(userId, date, locale);
  return { previous: before?.value ?? null, next: after.value };
};
