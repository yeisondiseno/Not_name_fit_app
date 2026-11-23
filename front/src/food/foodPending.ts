/** In-progress Food answers (F3/F4) — SecureStore only (TRD §9.8). */

import * as SecureStore from "expo-secure-store";
import { getActiveUser } from "@/repositories/userRepository";

const prefix = "food.pending.";

const keyForUser = async (): Promise<string | null> => {
  const user = await getActiveUser();
  if (!user) {
    return null;
  }
  return `${prefix}${user.clientId}`;
};

export const saveFoodPending = async (patch: Record<string, unknown>): Promise<void> => {
  const key = await keyForUser();
  if (!key) {
    return;
  }
  const prev = await readFoodPending();
  await SecureStore.setItemAsync(key, JSON.stringify({ ...prev, ...patch }));
};

export const readFoodPending = async (): Promise<Record<string, unknown>> => {
  const key = await keyForUser();
  if (!key) {
    return {};
  }
  try {
    const raw = await SecureStore.getItemAsync(key);
    return raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
  } catch {
    return {};
  }
};

export const clearFoodPending = async (): Promise<void> => {
  const key = await keyForUser();
  if (key) {
    await SecureStore.deleteItemAsync(key);
  }
};