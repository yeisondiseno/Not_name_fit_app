import Constants, { ExecutionEnvironment } from "expo-constants";

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

const BEDTIME_NOTIFICATION_ID = "sleep-bedtime-reminder";
const WAKE_NOTIFICATION_ID = "sleep-wake-reminder";

export const scheduleLocalSleepReminder = async (
  kind: "bedtime" | "wake",
  hour: number,
  minute: number,
  title: string,
  body: string,
): Promise<boolean> => {
  if (isExpoGo) {
    return false;
  }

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
  return true;
};

export const syncSleepReminderFallback = async (
  kind: "bedtime" | "wake",
  time: string,
  title: string,
  body: string,
): Promise<boolean> => {
  const [hourPart, minutePart] = time.split(":");
  const hour = Number(hourPart);
  const minute = Number(minutePart);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) {
    return false;
  }
  return scheduleLocalSleepReminder(kind, hour, minute, title, body);
};
