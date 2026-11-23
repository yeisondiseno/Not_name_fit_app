// Libraries
import * as SecureStore from "expo-secure-store";

// Utils
import { QUESTIONNAIRE_VERSION } from "@/screening/questionnaire";

export type ScreeningAnsweredIn = "training" | "food";

export type PendingScreening = {
  questionnaire_version: string;
  answers: Record<string, boolean>;
  answered_at: string;
  answered_in?: ScreeningAnsweredIn;
};

export type CurrentScreeningCache = {
  status: "cleared" | "limited";
  effective_status: "cleared" | "limited";
  flagged_questions: string[];
  requires_obstetric_clearance: boolean;
};

const CURRENT_KEY = "screening.current";
const PENDING_IDS_KEY = "screening.pending_ids";

const pendingKey = (clientId: string): string => `screening.pending.${clientId}`;

const readJson = async <T>(key: string): Promise<T | null> => {
  const raw = await SecureStore.getItemAsync(key);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
};

const pendingIds = async (): Promise<string[]> => (await readJson<string[]>(PENDING_IDS_KEY)) ?? [];

const writePendingIds = async (ids: string[]): Promise<void> => {
  if (ids.length === 0) {
    await SecureStore.deleteItemAsync(PENDING_IDS_KEY);
    return;
  }
  await SecureStore.setItemAsync(PENDING_IDS_KEY, JSON.stringify(ids));
};

export const savePendingScreening = async (
  clientId: string,
  answers: Record<string, boolean>,
  answeredAt: string,
  answeredIn?: ScreeningAnsweredIn,
): Promise<void> => {
  const payload: PendingScreening = {
    questionnaire_version: QUESTIONNAIRE_VERSION,
    answers,
    answered_at: answeredAt,
    ...(answeredIn ? { answered_in: answeredIn } : {}),
  };
  await SecureStore.setItemAsync(pendingKey(clientId), JSON.stringify(payload));
  const ids = await pendingIds();
  if (!ids.includes(clientId)) {
    await writePendingIds([...ids, clientId]);
  }
};

export const getPendingScreening = async (clientId: string): Promise<PendingScreening | null> =>
  readJson<PendingScreening>(pendingKey(clientId));

export const deletePendingScreening = async (clientId: string): Promise<void> => {
  await SecureStore.deleteItemAsync(pendingKey(clientId));
  await writePendingIds((await pendingIds()).filter((id) => id !== clientId));
};

export const saveCurrentScreening = async (cache: CurrentScreeningCache): Promise<void> => {
  await SecureStore.setItemAsync(CURRENT_KEY, JSON.stringify(cache));
};

export const getCurrentScreening = async (): Promise<CurrentScreeningCache | null> =>
  readJson<CurrentScreeningCache>(CURRENT_KEY);

export const deleteAllScreeningKeys = async (): Promise<void> => {
  const ids = await pendingIds();
  await Promise.all(ids.map((id) => SecureStore.deleteItemAsync(pendingKey(id))));
  await SecureStore.deleteItemAsync(PENDING_IDS_KEY);
  await SecureStore.deleteItemAsync(CURRENT_KEY);
};
