import { apiRequest } from "@/api/client";

export type FoodFlagsOwner = {
  food_setup_completed: boolean;
  ed_signals: boolean;
  low_ea_signals: boolean;
  obstetric_or_lactation: boolean;
  clinical_exclusion: boolean;
  weight_tracking_locked: boolean;
  referral_key: string | null;
  status: "ok" | "restricted" | "pending";
};

export const fetchFoodSetupStatus = async (): Promise<{ flags: FoodFlagsOwner }> =>
  apiRequest("/food-setup/status");