// Libraries
import * as Crypto from "expo-crypto";

// Utils
import {
  fetchProposals,
  postProposalDecision,
  postProposalRequest,
  type RemoteProposal,
} from "@/api/proposalsApi";
import { ApiError } from "@/api/client";
import { isoNow } from "@/db/database";
import { enqueueOutbox } from "@/onboarding/onboardingRepository";
import { flushOutbox } from "@/onboarding/outbox";
import {
  getPendingProposal,
  markProposalStatus,
  upsertPlanProposal,
} from "@/repositories/proposalRepository";
import { runFullSync } from "@/sync/engine";

// Types
import type { LocalPlanProposal, ProposalDecision } from "@/plan/proposalTypes";

export const mapRemoteProposal = (userId: string, remote: RemoteProposal): LocalPlanProposal => ({
  id: remote.id,
  userId,
  planId: remote.plan_id,
  basePlanVersion: remote.base_plan_version,
  diffJson: JSON.stringify(remote.diff),
  reasonKey: remote.reason_key,
  reasonParamsJson: JSON.stringify(remote.reason_params ?? {}),
  status: remote.status,
  validatorVersion: remote.validator_version,
  origin: remote.origin ?? "coach",
  reviewId: remote.review_id ?? null,
  createdAt: remote.created_at,
  decidedAt: remote.decided_at,
  decisionClientId: remote.decision_client_id,
  serverUpdatedAt: null,
});

export const syncProposalsFromServer = async (userId: string): Promise<LocalPlanProposal | null> => {
  const response = await fetchProposals();
  for (const item of response.items) {
    await upsertPlanProposal(userId, mapRemoteProposal(userId, item));
  }
  return getPendingProposal(userId);
};

export const requestProposalOnline = async (
  userId: string,
  body: Parameters<typeof postProposalRequest>[0],
): Promise<void> => {
  const created = await postProposalRequest(body);
  await upsertPlanProposal(userId, mapRemoteProposal(userId, created));
};

export const requestProposalWithOutbox = async (
  userId: string,
  body: Parameters<typeof postProposalRequest>[0],
): Promise<void> => {
  try {
    await requestProposalOnline(userId, body);
    return;
  } catch (error) {
    if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
      throw error;
    }
    await enqueueOutbox("proposal_request", body);
  }
};

export const submitProposalDecision = async (
  userId: string,
  proposalId: string,
  decision: ProposalDecision,
): Promise<void> => {
  const clientId = Crypto.randomUUID();
  const decidedAt = isoNow();
  const nextStatus = decision === "accept" ? "accepted" : "dismissed";

  try {
    await postProposalDecision(proposalId, { decision, client_id: clientId });
    await markProposalStatus(userId, proposalId, nextStatus, clientId, decidedAt);
    if (decision === "accept") {
      await runFullSync();
    }
    return;
  } catch (error) {
    if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
      throw error;
    }
    await enqueueOutbox("proposal_decision", {
      proposal_id: proposalId,
      decision,
      client_id: clientId,
    });
    await markProposalStatus(userId, proposalId, nextStatus, clientId, decidedAt);
  }
};

export const flushProposalOutboxSideEffects = async (): Promise<void> => {
  await flushOutbox();
  await runFullSync().catch(() => undefined);
};
