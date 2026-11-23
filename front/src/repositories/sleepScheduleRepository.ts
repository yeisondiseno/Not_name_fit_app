// Utils
import { getDatabase, isoNow } from "@/db/database";

// Types (module-local)
type ScheduleRow = {
  sleep_wake_time: string | null;
  wind_down_lead_min: number | null;
  wake_alarm_saved_at: string | null;
};

export type SleepSchedulePrefs = {
  /** Wake anchor "HH:MM"; null until the schedule is set. */
  wakeTime: string | null;
  /** Minutes before bedtime; null = wind-down reminder off. Device-local. */
  windDownLeadMin: number | null;
  /** Self-reported: the user said they saved the alarm in Clock. Device-local. */
  wakeAlarmSavedAt: string | null;
};

export const getSleepSchedulePrefs = async (userId: string): Promise<SleepSchedulePrefs> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<ScheduleRow>(
    "SELECT sleep_wake_time, wind_down_lead_min, wake_alarm_saved_at FROM users WHERE id = ?;",
    [userId],
  );
  return {
    wakeTime: row?.sleep_wake_time ?? null,
    windDownLeadMin: row?.wind_down_lead_min ?? null,
    wakeAlarmSavedAt: row?.wake_alarm_saved_at ?? null,
  };
};

export const saveSleepSchedulePrefs = async (
  userId: string,
  patch: Partial<SleepSchedulePrefs>,
): Promise<SleepSchedulePrefs> => {
  const next = { ...(await getSleepSchedulePrefs(userId)), ...patch };
  const db = await getDatabase();
  await db.runAsync(
    `UPDATE users SET sleep_wake_time = ?, wind_down_lead_min = ?, wake_alarm_saved_at = ?, updated_at = ?
     WHERE id = ?;`,
    [next.wakeTime, next.windDownLeadMin, next.wakeAlarmSavedAt, isoNow(), userId],
  );
  return next;
};
