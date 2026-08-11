// Utils
import { apiRequest } from "@/api/client";

export type RemoteProfile = {
  goal: string;
  training_days_per_week: number;
  target_sleep_hours: number;
  desired_wake_time: string | null;
  locale: string;
  country: string;
};

export const fetchProfile = async (): Promise<RemoteProfile> => apiRequest("/profile");

export const updateRemoteProfile = async (
  patch: Partial<RemoteProfile>,
): Promise<RemoteProfile> =>
  apiRequest("/profile", {
    method: "PUT",
    body: JSON.stringify(patch),
  });

export type NotificationPrefs = {
  checkin_reminder_enabled: boolean;
  checkin_reminder_time: string;
  band_alerts_enabled: boolean;
  bedtime_reminder_enabled: boolean;
  bedtime_reminder_time: string | null;
  wake_reminder_enabled: boolean;
  wake_reminder_time: string | null;
  night_mode_auto_enabled: boolean;
  timezone: string;
};

export const fetchNotificationPrefs = async (): Promise<NotificationPrefs> =>
  apiRequest("/notifications/preferences");

export const updateNotificationPrefs = async (
  patch: Partial<NotificationPrefs> & { expo_token?: string },
): Promise<NotificationPrefs> =>
  apiRequest("/notifications/preferences", {
    method: "PUT",
    body: JSON.stringify(patch),
  });

export type RulesetResponse = {
  version: string;
  checksum: string;
  ruleset: Record<string, unknown>;
};

export const fetchRuleset = async (): Promise<RulesetResponse> =>
  apiRequest("/config/ruleset", { auth: false });
