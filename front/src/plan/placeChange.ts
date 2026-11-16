import type { WorkoutLog } from "@/domain/types";

/** Persistent place change when ≥3 plan sessions report a different place (TRD §13.6). */
export const detectPersistentPlaceChange = (
  logs: WorkoutLog[],
  expectedPlace: "gym" | "home",
  windowDays = 14,
): boolean => {
  const cutoff = Date.now() - windowDays * 86_400_000;
  const recent = logs.filter(
    (row) =>
      row.source === "plan" &&
      row.place != null &&
      row.place !== expectedPlace &&
      new Date(row.updatedAt).getTime() >= cutoff,
  );
  return recent.length >= 3;
};