import Constants, { ExecutionEnvironment } from "expo-constants";

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

const BEDTIME_NOTIFICATION_ID = "sleep-bedtime-reminder";
const WAKE_NOTIFICATION_ID = "sleep-wake-reminder";

export type ScheduleReminderResult =
  | { ok: true }
  | { ok: false; reason: "expo_go" | "permission_denied" | "error"; message?: string };

const ensureNotificationPermissions = async (): Promise<boolean> => {
  if (isExpoGo) {
    return false;
  }

  const Notifications = await import("expo-notifications");
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === "granted") {
    return true;
  }
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
};

export const scheduleLocalSleepReminder = async (
  kind: "bedtime" | "wake",
  hour: number,
  minute: number,
  title: string,
  body: string,
): Promise<ScheduleReminderResult> => {
  if (isExpoGo) {
    return { ok: false, reason: "expo_go" };
  }

  const granted = await ensureNotificationPermissions();
  if (!granted) {
    return { ok: false, reason: "permission_denied" };
  }

  try {
    const Notifications = await import("expo-notifications");
    const identifier = kind === "bedtime" ? BEDTIME_NOTIFICATION_ID : WAKE_NOTIFICATION_ID;

    await Notifications.cancelScheduledNotificationAsync(identifier);
    await Notifications.scheduleNotificationAsync({
      identifier,
      content: { title, body },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { ok: false, reason: "error", message };
  }
};

export const syncSleepReminderFallback = async (
  kind: "bedtime" | "wake",
  time: string,
  title: string,
  body: string,
): Promise<ScheduleReminderResult> => {
  const [hourPart, minutePart] = time.split(":");
  const hour = Number(hourPart);
  const minute = Number(minutePart);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) {
    return { ok: false, reason: "error", message: "Invalid time" };
  }
  return scheduleLocalSleepReminder(kind, hour, minute, title, body);
};
