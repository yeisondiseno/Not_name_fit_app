import Constants, { ExecutionEnvironment } from "expo-constants";
import { Platform } from "react-native";
import { ActivityAction, startActivityAsync } from "expo-intent-launcher";

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export const isAlarmIntentAvailable = (): boolean =>
  Platform.OS === "android" && !isExpoGo;

const SET_ALARM_ACTION = "android.intent.action.SET_ALARM";

export type OpenAlarmResult =
  | { ok: true }
  | { ok: false; reason: "unavailable" | "invalid_time" | "no_handler" | "error"; message?: string };

export const openSetAlarmIntent = async (
  hour: number,
  minute: number,
  label: string,
): Promise<OpenAlarmResult> => {
  if (!isAlarmIntentAvailable()) {
    return { ok: false, reason: "unavailable" };
  }
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    return { ok: false, reason: "invalid_time" };
  }
  if (!Number.isInteger(minute) || minute < 0 || minute > 59) {
    return { ok: false, reason: "invalid_time" };
  }

  const safeLabel = label.slice(0, 120);

  try {
    await startActivityAsync(SET_ALARM_ACTION, {
      extra: {
        "android.intent.extra.alarm.HOUR": hour,
        "android.intent.extra.alarm.MINUTES": minute,
        "android.intent.extra.alarm.MESSAGE": safeLabel,
      },
    });
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (/No Activity found|resolveActivity/i.test(message)) {
      return { ok: false, reason: "no_handler", message };
    }
    return { ok: false, reason: "error", message };
  }
};

export const openDndSettingsIntent = async (): Promise<boolean> => {
  if (!isAlarmIntentAvailable()) {
    return false;
  }

  try {
    await startActivityAsync(ActivityAction.NOTIFICATION_POLICY_ACCESS_SETTINGS);
    return true;
  } catch {
    return false;
  }
};
