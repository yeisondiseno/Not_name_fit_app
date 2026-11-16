// Utils
import { getDatabase } from "@/db/database";
import { readFoodFlags } from "@/food/foodFlags";
import { getCurrentScreening } from "@/screening/screeningStore";

// Types
import type { ProfileV2 } from "@/api/profileApi";
import type { ScreeningStatus, UserGoal } from "@/domain/types";
import type { FoodFlags } from "@/food/foodFlags";
import type { AnchorProfileInput } from "@/nutrition/types";

export type FoodProfileContext = {
  profile: AnchorProfileInput | null;
  effectiveScreeningStatus: ScreeningStatus;
  obstetricFlag: boolean;
  weightTrackingEnabled: boolean;
  weightTrackingLocked: boolean;
  disorderedEatingGuardrail: boolean;
  foodSetupCompleted: boolean;
  foodFlags: FoodFlags;
};

const parseProfile = (raw: string | null): ProfileV2 | null => {
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as ProfileV2;
  } catch {
    return null;
  }
};

export const loadFoodProfileContext = async (userId: string): Promise<FoodProfileContext> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{
    profile_json: string | null;
    account_state: string;
    weight_tracking_locked_at: string | null;
    guardrail_reason_ciphertext: Uint8Array | null;
    food_setup_completed_at: string | null;
  }>(
    `SELECT profile_json, account_state, weight_tracking_locked_at, guardrail_reason_ciphertext,
            food_setup_completed_at
     FROM users WHERE id = ?;`,
    [userId],
  );
  const profileV2 = parseProfile(row?.profile_json ?? null);
  const screening = await getCurrentScreening();
  const effectiveScreeningStatus: ScreeningStatus =
    row?.account_state === "active_limited" || screening?.effective_status === "limited"
      ? "limited"
      : "cleared";
  const obstetricFlag = screening?.requires_obstetric_clearance === true;
  const weightTrackingLocked = Boolean(row?.weight_tracking_locked_at);
  const disorderedEatingGuardrail = Boolean(row?.guardrail_reason_ciphertext);

  const goal = (profileV2?.goal ?? "health") as UserGoal;
  const weightKg = profileV2?.weight_kg;
  const heightCm = profileV2?.height_cm;
  const profile =
    weightKg !== null && weightKg !== undefined && heightCm !== null && heightCm !== undefined
      ? { goal, weight_kg: weightKg, height_cm: heightCm }
      : null;

  const foodSetupCompleted = Boolean(row?.food_setup_completed_at);
  const foodFlags = await readFoodFlags(row?.food_setup_completed_at);

  return {
    profile,
    effectiveScreeningStatus,
    obstetricFlag,
    weightTrackingEnabled: profileV2?.weight_tracking_enabled === true,
    weightTrackingLocked,
    disorderedEatingGuardrail,
    foodSetupCompleted,
    foodFlags,
  };
};

export const mergeProfileWeightTracking = (
  profileJson: string | null,
  enabled: boolean,
): string => {
  const base = profileJson ? (JSON.parse(profileJson) as Record<string, unknown>) : {};
  return JSON.stringify({ ...base, weight_tracking_enabled: enabled });
};
