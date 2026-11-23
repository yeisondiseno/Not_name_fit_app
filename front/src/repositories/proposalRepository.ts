// Utils
import { getDatabase } from "@/db/database";

// Types
import type { LocalPlanProposal, PlanProposalStatus } from "@/plan/proposalTypes";

type ProposalRow = {
  id: string;
  user_id: string;
  plan_id: string;
  base_plan_version: number;
  diff_json: string;
  reason_key: string;
  reason_params_json: string;
  status: PlanProposalStatus;
  validator_version: string;
  origin?: string | null;
  review_id?: string | null;
  created_at: string;
  decided_at: string | null;
  decision_client_id: string | null;
};

const mapRow = (row: ProposalRow): LocalPlanProposal => ({
  id: row.id,
  userId: row.user_id,
  planId: row.plan_id,
  basePlanVersion: row.base_plan_version,
  diffJson: row.diff_json,
  reasonKey: row.reason_key,
  reasonParamsJson: row.reason_params_json,
  status: row.status,
  validatorVersion: row.validator_version,
  origin: (row.origin ?? "coach") as LocalPlanProposal["origin"],
  reviewId: row.review_id ?? null,
  createdAt: row.created_at,
  decidedAt: row.decided_at,
  decisionClientId: row.decision_client_id,
  serverUpdatedAt: null,
});

export const upsertPlanProposal = async (
  userId: string,
  proposal: Omit<LocalPlanProposal, "userId">,
): Promise<void> => {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO plan_proposals (
      id, user_id, plan_id, base_plan_version, diff_json, reason_key, reason_params_json,
      status, validator_version, origin, review_id, created_at, decided_at, decision_client_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      status = excluded.status,
      decided_at = excluded.decided_at,
      decision_client_id = excluded.decision_client_id,
      origin = excluded.origin,
      review_id = excluded.review_id;`,
    [
      proposal.id,
      userId,
      proposal.planId,
      proposal.basePlanVersion,
      proposal.diffJson,
      proposal.reasonKey,
      proposal.reasonParamsJson,
      proposal.status,
      proposal.validatorVersion,
      proposal.origin ?? "coach",
      proposal.reviewId,
      proposal.createdAt,
      proposal.decidedAt,
      proposal.decisionClientId,
    ],
  );
};

export const getPendingProposal = async (userId: string): Promise<LocalPlanProposal | null> => {
  const system = await getPendingSystemProposal(userId);
  if (system) {
    return system;
  }
  return getPendingCoachProposal(userId);
};

export const getPendingSystemProposal = async (userId: string): Promise<LocalPlanProposal | null> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<ProposalRow>(
    `SELECT * FROM plan_proposals
     WHERE user_id = ? AND status = 'pending' AND origin <> 'coach'
     ORDER BY created_at DESC LIMIT 1;`,
    [userId],
  );
  return row ? mapRow(row) : null;
};

export const getPendingCoachProposal = async (userId: string): Promise<LocalPlanProposal | null> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<ProposalRow>(
    `SELECT * FROM plan_proposals
     WHERE user_id = ? AND status = 'pending' AND (origin IS NULL OR origin = 'coach')
     ORDER BY created_at DESC LIMIT 1;`,
    [userId],
  );
  return row ? mapRow(row) : null;
};

export const markProposalStatus = async (
  userId: string,
  proposalId: string,
  status: PlanProposalStatus,
  decisionClientId: string | null,
  decidedAt: string,
): Promise<void> => {
  const db = await getDatabase();
  await db.runAsync(
    `UPDATE plan_proposals
     SET status = ?, decision_client_id = ?, decided_at = ?
     WHERE user_id = ? AND id = ?;`,
    [status, decisionClientId, decidedAt, userId, proposalId],
  );
};

export const replaceProposalsFromServer = async (
  userId: string,
  items: LocalPlanProposal[],
): Promise<void> => {
  for (const item of items) {
    const { userId: omittedUserId, ...rest } = item;
    void omittedUserId;
    await upsertPlanProposal(userId, rest);
  }
};
