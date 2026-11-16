// Utils
import { apiRequest } from "@/api/client";

// Types
import type { ScreeningStatus } from "@/domain/types";

export type ScreeningPostResponse = {
  status: ScreeningStatus;
};

export type ScreeningCurrent = {
  status: ScreeningStatus;
  effective_status: ScreeningStatus;
  questionnaire_version: string;
  flagged_questions: string[];
  requires_obstetric_clearance: boolean;
  answered_at: string;
  clearance: { kind: "general" | "obstetric"; confirmed_at: string } | null;
};

export const postHealthScreening = async (body: {
  client_id: string;
  questionnaire_version: string;
  answers: Record<string, boolean>;
  answered_at: string;
  answered_in?: "training" | "food";
}): Promise<ScreeningPostResponse> =>
  apiRequest("/health-screenings", {
    method: "POST",
    body: JSON.stringify(body),
  });

export const fetchCurrentScreening = async (): Promise<ScreeningCurrent> =>
  apiRequest("/health-screenings/current");

export const postClearance = async (body: {
  kind: "general" | "obstetric";
  wording_version: string;
}): Promise<{ status: ScreeningStatus; effective_status: ScreeningStatus }> =>
  apiRequest("/health-screenings/current/clearance", {
    method: "POST",
    body: JSON.stringify(body),
  });
