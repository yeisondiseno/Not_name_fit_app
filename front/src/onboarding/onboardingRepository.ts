// Utils
import { getDatabase, isoNow, randomId } from "@/db/database";
import { assertOutboxPayload } from "@/setup/outboxSchemas";

export type OutboxOp =
  | "consent"
  | "patch_screen"
  | "health_screening"
  | "complete"
  | "proposal_request"
  | "proposal_decision"
  | "setup_step"
  | "setup_step_food"
  | "setup_step_sleep"
  | "setup_complete_training"
  | "inventory_put"
  | "recurring_put";

export type OutboxEntry = {
  id: string;
  seq: number;
  op: OutboxOp;
  payloadJson: string;
  attempts: number;
  lastErrorCode: string | null;
  createdAt: string;
};

type OutboxRow = {
  id: string;
  seq: number;
  op: OutboxOp;
  payload_json: string;
  attempts: number;
  last_error_code: string | null;
  created_at: string;
};

const mapEntry = (row: OutboxRow): OutboxEntry => ({
  id: row.id,
  seq: row.seq,
  op: row.op,
  payloadJson: row.payload_json,
  attempts: row.attempts,
  lastErrorCode: row.last_error_code,
  createdAt: row.created_at,
});

export const listOutbox = async (): Promise<OutboxEntry[]> => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<OutboxRow>(
    "SELECT * FROM onboarding_outbox ORDER BY seq ASC;",
  );
  return rows.map(mapEntry);
};

export const enqueueOutbox = async (
  op: OutboxOp,
  payload: unknown,
  preparedPayload?: unknown,
): Promise<OutboxEntry> => {
  const durable = preparedPayload ?? payload;
  assertOutboxPayload(op, durable);
  const db = await getDatabase();
  const last = await db.getFirstAsync<{ seq: number }>(
    "SELECT seq FROM onboarding_outbox ORDER BY seq DESC LIMIT 1;",
  );
  const seq = (last?.seq ?? 0) + 1;
  const entry: OutboxEntry = {
    id: randomId(),
    seq,
    op,
    payloadJson: JSON.stringify(durable),
    attempts: 0,
    lastErrorCode: null,
    createdAt: isoNow(),
  };
  await db.runAsync(
    `INSERT INTO onboarding_outbox (id, seq, op, payload_json, attempts, last_error_code, created_at)
     VALUES (?, ?, ?, ?, 0, NULL, ?);`,
    [entry.id, entry.seq, entry.op, entry.payloadJson, entry.createdAt],
  );
  return entry;
};

export const incrementOutboxAttempt = async (id: string, errorCode: string | null): Promise<void> => {
  const db = await getDatabase();
  await db.runAsync(
    "UPDATE onboarding_outbox SET attempts = attempts + 1, last_error_code = ? WHERE id = ?;",
    [errorCode, id],
  );
};

export const deleteOutboxEntry = async (id: string): Promise<void> => {
  const db = await getDatabase();
  await db.runAsync("DELETE FROM onboarding_outbox WHERE id = ?;", [id]);
};

export const deleteAllOutbox = async (): Promise<void> => {
  const db = await getDatabase();
  await db.execAsync("DELETE FROM onboarding_outbox;");
};
