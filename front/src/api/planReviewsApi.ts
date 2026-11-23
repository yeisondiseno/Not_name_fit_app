import { apiRequest } from "@/api/client";

export type PlanReviewKind = "week2" | "closing";

export type RemotePlanReview = {
  id: string;
  client_id: string;
  plan_id: string;
  kind: PlanReviewKind;
  function_version: string;
  decision_code: string;
  server_decision_code: string | null;
  inputs_summary: Record<string, number | boolean>;
  proposal_id: string | null;
  handoff_required: boolean;
  created_at: string;
};

export type PlanReviewCreateBody = {
  client_id: string;
  plan_id: string;
  kind: PlanReviewKind;
  function_version: string;
  decision_code: string;
  inputs_summary: Record<string, number | boolean>;
};

export const postPlanReview = async (body: PlanReviewCreateBody): Promise<RemotePlanReview> =>
  apiRequest("/plan-reviews", { method: "POST", body: JSON.stringify(body) });

export const fetchCurrentPlanReview = async (): Promise<{ item: RemotePlanReview | null }> =>
  apiRequest("/plan-reviews/current");