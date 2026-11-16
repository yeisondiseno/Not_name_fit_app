/** Strip DOB from durable outbox; merge at send time from SecureStore. */

import { stashPendingBirthDate } from "@/onboarding/pendingBirthDate";

type PatchPayload = {
  screen: number;
  values: Record<string, unknown>;
  client_updated_at: string;
  uses_pending_birth_date?: boolean;
};

export const preparePatchScreenOutbox = async (
  payload: PatchPayload,
): Promise<PatchPayload> => {
  const values = { ...payload.values };
  const birth = values.birth_date;
  if (typeof birth === "string") {
    await stashPendingBirthDate(birth);
    delete values.birth_date;
    return { ...payload, values, uses_pending_birth_date: true };
  }
  return payload;
};