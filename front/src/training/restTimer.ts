/** Timestamp-based rest timer (TRD §9.10) — survives backgrounding. */

export const restTargetInstant = (startedAtMs: number, durationSeconds: number): number =>
  startedAtMs + durationSeconds * 1000;

export const restSecondsRemaining = (targetInstantMs: number, nowMs: number): number =>
  Math.max(0, Math.ceil((targetInstantMs - nowMs) / 1000));

export const extendRest = (targetInstantMs: number, extraSeconds: number): number =>
  targetInstantMs + extraSeconds * 1000;