// Utils
import { apiRequest } from "@/api/client";

// Types
import type { ProposalDecision, ProposalDiffDocument, PlanProposalStatus } from "@/plan/proposalTypes";

export type RemoteProposal = {
  id: string;
  plan_id: string;
  base_plan_version: number;
  diff: ProposalDiffDocument;
  reason_key: string;
  reason_params: Record<string, number>;
  status: PlanProposalStatus;
  validator_version: string;
  created_at: string;
  decided_at: string | null;
  decision_client_id: string | null;
};

export type ProposalRequestBody = {
  client_id: string;
  plan_id: string;
  base_plan_version: number;
  reason_key: string;
  reason_params: Record<string, number>;
};

export type ProposalDecisionBody = {
  decision: ProposalDecision;
  client_id: string;
};

export const postProposalRequest = async (body: ProposalRequestBody): Promise<RemoteProposal> =>
  apiRequest("/proposals/requests", {
    method: "POST",
    body: JSON.stringify(body),
  });

export const fetchProposals = async (): Promise<{ items: RemoteProposal[] }> =>
  apiRequest("/proposals");

export const postProposalDecision = async (
  proposalId: string,
  body: ProposalDecisionBody,
): Promise<RemoteProposal> =>
  apiRequest(`/proposals/${proposalId}/decision`, {
    method: "POST",
    body: JSON.stringify(body),
  });
