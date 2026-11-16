import type { SessionOutcome } from "@/domain/types";

/** Twin of `back/app/modules/logs/set_logs.recompute_outcome` (TRD §6.11.2). */
export const deriveSessionOutcome = (
  clientOutcome: "done" | "adjusted",
  workingSetsDone: number,
  workingSetsPlanned: number,
): SessionOutcome => {
  const planned = workingSetsPlanned > 0 ? workingSetsPlanned : workingSetsDone;
  if (planned <= 0) {
    return clientOutcome;
  }
  if (workingSetsDone / planned < 0.6) {
    return "partial";
  }
  return clientOutcome;
};