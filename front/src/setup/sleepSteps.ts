/** Sleep setup (TRD §7.14). */

export const SLEEP_STEP_BASELINE = 0;
export const SLEEP_STEP_DONE = 1;

export const targetSleepHoursFromSchedule = (bedtime: string, wake: string): number => {
  const [bh, bm] = bedtime.split(":").map(Number);
  const [wh, wm] = wake.split(":").map(Number);
  const base = Date.UTC(2000, 0, 1);
  let bed = base + bh * 3_600_000 + bm * 60_000;
  let wakeMs = base + wh * 3_600_000 + wm * 60_000;
  if (wakeMs <= bed) {
    wakeMs += 24 * 3_600_000;
  }
  const hours = (wakeMs - bed) / 3_600_000;
  return Math.round(hours * 2) / 2;
};