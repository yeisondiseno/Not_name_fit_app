// Utils
import { isAtOrAfterHour } from "@/today/dayBoundary";

// Types
import type { NextActionInput, NextActionResult } from "@/today/nextAction.types";

const FOOD_PROMPT_HOUR = 17;

export const resolveNextAction = (input: NextActionInput): NextActionResult => {
  const foodHour = input.foodPromptHour ?? FOOD_PROMPT_HOUR;
  const afterFoodWindow = isAtOrAfterHour(input.now, foodHour) || input.sessionLogged;
  const lowConfidence = input.lowConfidence ?? false;

  if (!input.sleepLogged) {
    return { actionId: "log_sleep", params: {} };
  }

  if (!input.checkinDone) {
    return { actionId: "check_in", params: {} };
  }

  if (input.hasPlannedSession && !input.sessionLogged) {
    if (input.accountState === "active_limited") {
      return { actionId: "light_activity", params: {} };
    }
    if (input.recoveryBand === "red") {
      return { actionId: "recovery_or_rest", params: { estimate: lowConfidence } };
    }
    if (input.recoveryBand === "green" || input.recoveryBand === "yellow") {
      return {
        actionId: "start_session",
        params: {
          sessionNameKey: input.sessionNameKey ?? "",
          adjustmentCopyKey: input.adjustmentCopyKey ?? "",
          minutes: input.plannedMinutes ?? 0,
          estimate: lowConfidence,
        },
      };
    }
  }

  if (afterFoodWindow && !input.foodLogged) {
    return { actionId: "log_food", params: {} };
  }

  if (input.isRestDay) {
    return { actionId: "rest_day", params: {} };
  }

  return { actionId: "day_closed", params: {} };
};
