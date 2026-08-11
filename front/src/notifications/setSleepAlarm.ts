import Constants, { ExecutionEnvironment } from "expo-constants";
import { Platform } from "react-native";

import { isAlarmIntentAvailable, openSetAlarmIntent } from "@/notifications/alarms";
import { syncSleepReminderFallback } from "@/notifications/sleepReminders";

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export type SetSleepAlarmResult =
  | { status: "clock_opened" }
  | { status: "reminder_scheduled"; time: string }
  | { status: "expo_go_manual"; time: string }
  | { status: "permission_denied"; time: string }
  | { status: "failed"; time: string; message: string };

export const setSleepAlarm = async (input: {
  kind: "bedtime" | "wake";
  time: string;
  hour: number;
  minute: number;
  label: string;
  fallbackTitle: string;
  fallbackBody: string;
}): Promise<SetSleepAlarmResult> => {
  const { kind, time, hour, minute, label, fallbackTitle, fallbackBody } = input;

  if (Platform.OS !== "android") {
    return {
      status: "failed",
      time,
      message: "Alarms are Android-only in this build.",
    };
  }

  if (isExpoGo) {
    return { status: "expo_go_manual", time };
  }

  const intentResult = await openSetAlarmIntent(hour, minute, label);
  if (intentResult.ok) {
    return { status: "clock_opened" };
  }

  const reminderResult = await syncSleepReminderFallback(kind, time, fallbackTitle, fallbackBody);
  if (reminderResult.ok) {
    return { status: "reminder_scheduled", time };
  }
  if (reminderResult.reason === "permission_denied") {
    return { status: "permission_denied", time };
  }
  if (reminderResult.reason === "expo_go") {
    return { status: "expo_go_manual", time };
  }

  if (intentResult.reason === "unavailable" && !isAlarmIntentAvailable()) {
    return { status: "expo_go_manual", time };
  }

  return {
    status: "failed",
    time,
    message:
      intentResult.message ??
      reminderResult.message ??
      "Could not open Clock or schedule a reminder.",
  };
};
