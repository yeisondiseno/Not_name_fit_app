// Utils
import { apiRequest } from "@/api/client";

// Types
import type {
  ActivityEffort,
  ActivityKind,
  EquipmentAccess,
  Sex,
  TrainingExperience,
  UserGoal,
} from "@/domain/types";

export type Quantity = { value: number; unit: string };

export type ProfileV2 = {
  birth_year: number | null;
  sex: Sex | null;
  weight_kg: number | null;
  height_cm: number | null;
  unit_system?: "imperial" | "metric" | null;
  weight?: Quantity | null;
  height?: Quantity | null;
  goal: UserGoal | null;
  training_experience: TrainingExperience | null;
  days_per_week: number | null;
  training_weekdays: number[] | null;
  session_minutes: 30 | 45 | 60 | 75 | null;
  equipment: EquipmentAccess | null;
  /** v3 training setup — home vs gym (TRD §7.14). */
  training_place?: "gym" | "home" | null;
  other_activities: ActivityKind[] | null;
  sleep_baseline_hours: number | null;
  weight_tracking_enabled: boolean;
  locale: string;
  country: string | null;
  training_status: TrainingExperience | null;
  mesocycle_weeks: number | null;
  training_days_per_week?: number | null;
  target_sleep_hours?: number | null;
};

export type RemoteProfile = ProfileV2;

export const fetchProfile = async (): Promise<ProfileV2> => apiRequest("/profile");

export const patchProfile = async (patch: Partial<ProfileV2>): Promise<ProfileV2> =>
  apiRequest("/profile", {
    method: "PATCH",
    body: JSON.stringify(patch),
  });

/** @deprecated v1 alias — prefer patchProfile. */
export const updateRemoteProfile = async (patch: Record<string, unknown>): Promise<ProfileV2> =>
  apiRequest("/profile", {
    method: "PUT",
    body: JSON.stringify(patch),
  });

export type RecurringActivity = {
  id: string;
  client_id: string;
  kind: ActivityKind;
  weekdays: number[];
  minutes: number;
  effort: ActivityEffort;
  updated_at: string;
};

export type RecurringActivityInput = {
  client_id: string;
  kind: ActivityKind;
  weekdays: number[];
  minutes: number;
  effort: ActivityEffort;
};

export const fetchRecurringActivities = async (): Promise<{ items: RecurringActivity[] }> =>
  apiRequest("/recurring-activities");

export const putRecurringActivities = async (
  items: RecurringActivityInput[],
): Promise<{ items: RecurringActivity[] }> =>
  apiRequest("/recurring-activities", {
    method: "PUT",
    body: JSON.stringify({ items }),
  });

export const patchRecurringActivity = async (
  activityId: string,
  patch: Partial<Pick<RecurringActivityInput, "weekdays" | "minutes" | "effort">>,
): Promise<RecurringActivity> =>
  apiRequest(`/recurring-activities/${activityId}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });

export const deleteRecurringActivity = async (activityId: string): Promise<void> =>
  apiRequest(`/recurring-activities/${activityId}`, { method: "DELETE" });

export type NotificationPrefs = {
  checkin_reminder_enabled: boolean;
  checkin_reminder_time: string;
  band_alerts_enabled: boolean;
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
