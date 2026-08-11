/** Pure sleep-schedule helpers (client-side, no I/O). */

const parseTimeToMinutes = (time: string): number => {
  const [hourPart, minutePart] = time.split(":");
  const hour = Number(hourPart);
  const minute = Number(minutePart);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) {
    throw new Error(`Invalid time format: ${time}`);
  }
  return hour * 60 + minute;
};

const formatMinutes = (totalMinutes: number): string => {
  const normalized = ((totalMinutes % (24 * 60)) + 24 * 60) % (24 * 60);
  const hour = Math.floor(normalized / 60);
  const minute = normalized % 60;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
};

export const computeRecommendedBedtime = (
  wakeTime: string,
  targetSleepHours: number,
  onsetBufferMin = 15,
): string => {
  const wakeMinutes = parseTimeToMinutes(wakeTime);
  const sleepMinutes = Math.round(targetSleepHours * 60);
  return formatMinutes(wakeMinutes - sleepMinutes - onsetBufferMin);
};

export const isInNightModeWindow = (
  now: Date,
  recommendedBedtime: string,
  desiredWakeTime: string,
  windDownMinutes = 30,
): boolean => {
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const startMinutes = parseTimeToMinutes(recommendedBedtime) - windDownMinutes;
  const endMinutes = parseTimeToMinutes(desiredWakeTime);

  if (startMinutes > endMinutes) {
    return nowMinutes >= startMinutes || nowMinutes < endMinutes;
  }
  return nowMinutes >= startMinutes && nowMinutes < endMinutes;
};

export const parseTimeParts = (time: string): { hour: number; minute: number } => {
  const [hourPart, minutePart] = time.split(":");
  return { hour: Number(hourPart), minute: Number(minutePart) };
};
