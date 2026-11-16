// React
import { useCallback, useEffect, useState } from "react";

// Utils
import { getPendingProposal } from "@/repositories/proposalRepository";
import { syncProposalsFromServer } from "@/plan/proposalService";
import { runWeeklyReviewIfReady } from "@/plan/weeklyReviewFlow";
import { runMesocycleReviewIfDue } from "@/plan/mesocycleReviewFlow";
import { useFlag } from "@/flags/useFlag";

// Types
import type { LocalPlanProposal } from "@/plan/proposalTypes";

export const usePendingProposal = (userId: string | null, refreshKey = 0) => {
  const proposalsEnabled = useFlag("slice_e_coach_proposals");
  const mesocycleClosing = useFlag("v3_mesocycle_closing");
  const [proposal, setProposal] = useState<LocalPlanProposal | null>(null);
  const [loading, setLoading] = useState(false);

  const reload = useCallback(async (): Promise<void> => {
    if (!userId || !proposalsEnabled) {
      setProposal(null);
      return;
    }
    setLoading(true);
    try {
      if (mesocycleClosing) {
        await runMesocycleReviewIfDue(userId).catch(() => undefined);
      } else {
        await runWeeklyReviewIfReady(userId);
      }
      await syncProposalsFromServer(userId).catch(() => undefined);
      const pending = await getPendingProposal(userId);
      setProposal(pending);
    } finally {
      setLoading(false);
    }
  }, [userId, proposalsEnabled, mesocycleClosing]);

  useEffect(() => {
    void reload();
  }, [reload, refreshKey]);

  return { proposal, loading, reload };
};
