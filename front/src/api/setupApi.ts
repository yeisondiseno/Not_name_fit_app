// Utils
import { apiRequest } from "@/api/client";

export type SetupBlockState = {
  step: number;
  completed_at: string | null;
};

export type SleepSetupBlockState = SetupBlockState & {
  /** Wake anchor "HH:MM"; null until the schedule is set. */
  wake_time?: string | null;
  target_sleep_hours?: number;
};

export type SetupState = {
  training: SetupBlockState;
  food: SetupBlockState;
  sleep: SleepSetupBlockState;
  shared: {
    health_check_answered: boolean;
    goal_set: boolean;
  };
  server_time: string;
};

export const fetchSetup = async (): Promise<SetupState> => apiRequest("/setup");

export const patchSetupTraining = async (body: {
  step: number;
  values: Record<string, unknown>;
  client_updated_at: string;
}): Promise<{ training: SetupBlockState }> =>
  apiRequest("/setup/training", {
    method: "PATCH",
    body: JSON.stringify(body),
  });

export const patchSetupSleep = async (body: {
  step: number;
  values: Record<string, unknown>;
  client_updated_at: string;
}): Promise<{ sleep: SleepSetupBlockState }> =>
  apiRequest("/setup/sleep", {
    method: "PATCH",
    body: JSON.stringify(body),
  });

export const patchSetupFood = async (body: {
  step: number;
  values: Record<string, unknown>;
  client_updated_at: string;
}): Promise<{ food: SetupBlockState }> =>
  apiRequest("/setup/food", {
    method: "PATCH",
    body: JSON.stringify(body),
  });

export const completeTrainingSetup = async (body: {
  training_weekdays?: number[];
  client_completed_at: string;
  plan_client_id?: string;
}): Promise<
  { training: SetupBlockState } & (
    | { plan: null }
    | { plan_id: string; plan_version: number }
  )
> =>
  apiRequest("/setup/training/complete", {
    method: "POST",
    body: JSON.stringify(body),
  });