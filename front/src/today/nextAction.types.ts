// Types
import type { AccountState } from "@/domain/types";

export type NextActionId =
  | "log_sleep"
  | "check_in"
  | "start_session"
  | "recovery_or_rest"
  | "light_activity"
  | "log_food"
  | "rest_day"
  | "day_closed";

export type NextActionParams = Record<string, string | number | boolean>;

export type NextActionResult = {
  actionId: NextActionId;
  params: NextActionParams;
};

export type NextActionInput = {
  now: Date;
  /** Local hour when the app day rolls (default 04:00). */
  dayBoundaryHour?: number;
  /** Sleep log exists for the logical today date (last night). */
  sleepLogged: boolean;
  checkinDone: boolean;
  /** A strength or deload session is scheduled logical today. */
  hasPlannedSession: boolean;
  sessionLogged: boolean;
  recoveryBand: "green" | "yellow" | "red";
  accountState: AccountState;
  foodLogged: boolean;
  /** No planned training session on this calendar day. */
  isRestDay: boolean;
  sessionNameKey?: string;
  adjustmentCopyKey?: string | null;
  plannedMinutes?: number;
  lowConfidence?: boolean;
  /** Hour (local) when food logging becomes the next action. */
  foodPromptHour?: number;
};
