// Utils
import { apiRequest } from "@/api/client";

export type SyncPushPayload = {
  sleep_logs: Record<string, unknown>[];
  workout_logs: Record<string, unknown>[];
  daily_checkins: Record<string, unknown>[];
  nutrition_checkins: Record<string, unknown>[];
  body_weight_logs?: Record<string, unknown>[];
  training_plans?: Record<string, unknown>[];
  plan_sessions?: Record<string, unknown>[];
  exercise_logs?: Record<string, unknown>[];
  pain_areas?: Record<string, unknown>[];
  walk_logs?: Record<string, unknown>[];
  complementary_logs?: Record<string, unknown>[];
  rest_logs?: Record<string, unknown>[];
};

export type SyncPullResponse = {
  cursor: string;
  sleep_logs: Record<string, unknown>[];
  workout_logs: Record<string, unknown>[];
  daily_checkins: Record<string, unknown>[];
  nutrition_checkins: Record<string, unknown>[];
  body_weight_logs?: Record<string, unknown>[];
  recovery_scores: Record<string, unknown>[];
  training_plans?: Record<string, unknown>[];
  plan_sessions?: Record<string, unknown>[];
  exercise_logs?: Record<string, unknown>[];
  pain_areas?: Record<string, unknown>[];
  walk_logs?: Record<string, unknown>[];
  complementary_logs?: Record<string, unknown>[];
  rest_logs?: Record<string, unknown>[];
};

export const pushSync = async (payload: SyncPushPayload): Promise<{ recovery_scores: Record<string, unknown>[] }> =>
  apiRequest("/sync/push", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const pullSync = async (since: string | null): Promise<SyncPullResponse> => {
  const query = since ? `?since=${encodeURIComponent(since)}` : "";
  return apiRequest(`/sync/pull${query}`);
};

export const fetchRecoveryHistory = async (
  from: string,
  to: string,
): Promise<{ scores: Record<string, unknown>[] }> =>
  apiRequest(`/recovery/scores?date_from=${from}&date_to=${to}`);

export const deleteAccount = async (): Promise<void> => {
  await apiRequest("/account", { method: "DELETE" });
};
