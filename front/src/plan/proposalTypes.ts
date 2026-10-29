// Types
import type { PlanExercise, PlanSession, PlanWeek, TrainingPlanV0 } from "@/plan/types";

export type ProposalDiffOp =
  | {
      op: "add_sets";
      session_day_index: number;
      exercise_id: string;
      sets: number;
    }
  | {
      op: "remove_sets";
      session_day_index: number;
      exercise_id: string;
      sets: number;
    }
  | {
      op: "swap_exercise";
      session_day_index: number;
      exercise_id: string;
      replacement_exercise_id: string;
    }
  | {
      op: "deload_week";
      volume_factor: number;
      rir_min: number;
    }
  | {
      op: "move_session";
      session_day_index: number;
      target_weekday: number;
    };

export type ProposalDiffDocument = {
  schema_version: "diff.schema.v1";
  ops: ProposalDiffOp[];
};

export type ApplyDiffResult =
  | { ok: true; plan: TrainingPlanV0 }
  | { ok: false; code: string };

export type ValidateDiffResult = { valid: true } | { valid: false; code: string };

export type PlanProposalStatus =
  | "pending"
  | "accepted"
  | "dismissed"
  | "rejected_invalid"
  | "expired";

export type LocalPlanProposal = {
  id: string;
  userId: string;
  planId: string;
  basePlanVersion: number;
  diffJson: string;
  reasonKey: string;
  reasonParamsJson: string;
  status: PlanProposalStatus;
  validatorVersion: string;
  createdAt: string;
  decidedAt: string | null;
  decisionClientId: string | null;
  serverUpdatedAt: string | null;
};

export type ProposalDecision = "accept" | "dismiss";

export type { PlanExercise, PlanSession, PlanWeek };
