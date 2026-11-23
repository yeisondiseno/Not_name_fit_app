// React Native
import { Platform } from "react-native";
// Libraries
import Constants, { ExecutionEnvironment } from "expo-constants";

// Constants
// Expo Go cannot load expo-notifications on Android (see push.ts); native-only helpers stay inert there.
const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
const WIND_DOWN_ID = "sleep-wind-down";
const CHANNEL_ID = "sleep";
const SET_ALARM_ACTION = "android.intent.action.SET_ALARM";
const ALARM_LABEL_MAX = 120;

// Types (module-local)
export type NotificationAccess = "granted" | "can_ask" | "blocked" | "unavailable";
export type OpenAlarmResult = "opened" | "no_clock" | "unavailable";

const loadNotifications = async () => (isExpoGo ? null : import("expo-notifications"));

const ensureChannel = async (name: string): Promise<void> => {
  const Notifications = await loadNotifications();
  if (Platform.OS === "android" && Notifications) {
    // Android 13+ shows no permission prompt until a channel exists.
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name,
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
};

export const getNotificationAccess = async (): Promise<NotificationAccess> => {
  const Notifications = await loadNotifications();
  if (!Notifications) {
    return "unavailable";
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) {
    return "granted";
  }
  return current.canAskAgain ? "can_ask" : "blocked";
};

/** Call only from the priming sheet, after the user chose to turn the reminder on. */
export const requestNotificationAccess = async (channelName: string): Promise<NotificationAccess> => {
  const Notifications = await loadNotifications();
  if (!Notifications) {
    return "unavailable";
  }
  await ensureChannel(channelName);
  const result = await Notifications.requestPermissionsAsync();
  if (result.granted) {
    return "granted";
  }
  return result.canAskAgain ? "can_ask" : "blocked";
};

/** One wind-down nudge a night. Lock-screen text must not carry health data. */
export const scheduleWindDown = async (input: {
  time: string;
  title: string;
  body: string;
  channelName: string;
}): Promise<boolean> => {
  const Notifications = await loadNotifications();
  if (!Notifications) {
    return false;
  }
  const [hour = 0, minute = 0] = input.time.split(":").map(Number);
  await ensureChannel(input.channelName);
  await Notifications.cancelScheduledNotificationAsync(WIND_DOWN_ID);
  // shortcut: inexact DAILY trigger (no SCHEDULE_EXACT_ALARM), may fire minutes late; measure in beta (UX D4).
  await Notifications.scheduleNotificationAsync({
    identifier: WIND_DOWN_ID,
    content: { title: input.title, body: input.body },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: CHANNEL_ID,
    },
  });
  return true;
};

export const cancelWindDown = async (): Promise<void> => {
  const Notifications = await loadNotifications();
  await Notifications?.cancelScheduledNotificationAsync(WIND_DOWN_ID);
};

/**
 * Opens the system Clock with the wake alarm pre-filled; the user saves it there.
 * The app never creates or reads alarms itself, and never posts a notification as an alarm.
 */
export const openClockAlarm = async (time: string, label: string): Promise<OpenAlarmResult> => {
  if (Platform.OS !== "android" || isExpoGo) {
    return "unavailable";
  }
  const [hour = 0, minute = 0] = time.split(":").map(Number);
  const { startActivityAsync } = await import("expo-intent-launcher");
  try {
    // shortcut: no EXTRA_DAYS — intent-launcher cannot send an ArrayList<Integer>, so the user
    // turns on "repeat daily" in Clock (the sheet says so); upgrade with a small native module.
    await startActivityAsync(SET_ALARM_ACTION, {
      extra: {
        "android.intent.extra.alarm.HOUR": hour,
        "android.intent.extra.alarm.MINUTES": minute,
        "android.intent.extra.alarm.MESSAGE": label.slice(0, ALARM_LABEL_MAX),
      },
    });
    return "opened";
  } catch {
    return "no_clock";
  }
};
