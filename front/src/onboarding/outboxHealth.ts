export type PendingHealth = {
  questionnaire_version: string;
  answers: Record<string, boolean>;
  answered_at: string;
};

export type HealthSendDeps = {
  getPending: (
    clientId: string,
  ) => Promise<(PendingHealth & { answered_in?: "training" | "food" }) | null>;
  post: (
    body: PendingHealth & { client_id: string; answered_in?: "training" | "food" },
  ) => Promise<void>;
  deletePending: (clientId: string) => Promise<void>;
};

export const sendHealthScreeningWith = async (
  clientId: string,
  deps: HealthSendDeps,
): Promise<void> => {
  const pending = await deps.getPending(clientId);
  if (!pending) {
    const error = new Error("screening_payload_missing") as Error & { status: number };
    error.status = 422;
    throw error;
  }
  await deps.post({
    client_id: clientId,
    questionnaire_version: pending.questionnaire_version,
    answers: pending.answers,
    answered_at: pending.answered_at,
    answered_in: pending.answered_in,
  });
  await deps.deletePending(clientId);
};
