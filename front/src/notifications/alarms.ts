import Constants, { ExecutionEnvironment } from "expo-constants";
import { Platform } from "react-native";

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export const isAlarmIntentAvailable = (): boolean =>
  Platform.OS === "android" && !isExpoGo;

export const openSetAlarmIntent = async (
  hour: number,
  minute: number,
  label: string,
): Promise<boolean> => {
  if (!isAlarmIntentAvailable()) {
    return false;
  }
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    return false;
  }
  if (!Number.isInteger(minute) || minute < 0 || minute > 59) {
    return false;
  }
  const safeLabel = label.slice(0, 120);

  const IntentLauncher = await import("expo-intent-launcher");
  await IntentLauncher.startActivityAsync("android.intent.action.SET_ALARM", {
    extra: {
      "android.intent.extra.alarm.HOUR": hour,
      "android.intent.extra.alarm.MINUTES": minute,
      "android.intent.extra.alarm.MESSAGE": safeLabel,
      "android.intent.extra.alarm.SKIP_UI": false,
    },
  });
  return true;
};

export const openDndSettingsIntent = async (): Promise<boolean> => {
  if (!isAlarmIntentAvailable()) {
    return false;
  }

  const IntentLauncher = await import("expo-intent-launcher");
  await IntentLauncher.startActivityAsync("android.settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS");
  return true;
};
