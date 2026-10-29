// React
import { useCallback, useEffect, useState } from "react";

// Utils
import { getPendingProposal } from "@/repositories/proposalRepository";
import { syncProposalsFromServer } from "@/plan/proposalService";
import { runWeeklyReviewIfReady } from "@/plan/weeklyReviewFlow";
import { useFlag } from "@/flags/useFlag";

// Types
import type { LocalPlanProposal } from "@/plan/proposalTypes";

export const usePendingProposal = (userId: string | null, refreshKey = 0) => {
  const proposalsEnabled = useFlag("slice_e_coach_proposals");
  const [proposal, setProposal] = useState<LocalPlanProposal | null>(null);
  const [loading, setLoading] = useState(false);

  const reload = useCallback(async (): Promise<void> => {
    if (!userId || !proposalsEnabled) {
      setProposal(null);
      return;
    }
    setLoading(true);
    try {
      await runWeeklyReviewIfReady(userId);
      await syncProposalsFromServer(userId).catch(() => undefined);
      const pending = await getPendingProposal(userId);
      setProposal(pending);
    } finally {
      setLoading(false);
    }
  }, [userId, proposalsEnabled]);

  useEffect(() => {
    void reload();
  }, [reload, refreshKey]);

  return { proposal, loading, reload };
};
