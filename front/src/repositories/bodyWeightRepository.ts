// Utils
import { getDatabase, isoNow, randomId, todayIsoDate } from "@/db/database";

// Types
import type { BodyWeightLog } from "@/nutrition/types";

type BodyWeightRow = {
  id: string;
  user_id: string;
  client_id: string;
  measured_on: string;
  weight_kg: number;
  updated_at: string;
  server_updated_at: string | null;
  created_at: string;
  deleted_at: string | null;
};

const mapRow = (row: BodyWeightRow): BodyWeightLog => ({
  id: row.id,
  userId: row.user_id,
  clientId: row.client_id,
  measuredOn: row.measured_on,
  weightKg: row.weight_kg,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

export const upsertBodyWeightLog = async (
  userId: string,
  measuredOn: string,
  weightKg: number,
  clientId?: string,
): Promise<BodyWeightLog> => {
  const db = await getDatabase();
  const existing = await db.getFirstAsync<BodyWeightRow>(
    "SELECT * FROM body_weight_logs WHERE user_id = ? AND measured_on = ? AND deleted_at IS NULL;",
    [userId, measuredOn],
  );
  const now = isoNow();
  const id = existing?.id ?? randomId();
  const resolvedClientId = existing?.client_id ?? clientId ?? randomId();
  const createdAt = existing?.created_at ?? now;
  await db.runAsync(
    `INSERT INTO body_weight_logs (
      id, user_id, client_id, measured_on, weight_kg, updated_at, server_updated_at, created_at, deleted_at
    ) VALUES (?, ?, ?, ?, ?, ?, NULL, ?, NULL)
    ON CONFLICT(id) DO UPDATE SET weight_kg = excluded.weight_kg, updated_at = excluded.updated_at;`,
    [id, userId, resolvedClientId, measuredOn, weightKg, now, createdAt],
  );
  const row = await db.getFirstAsync<BodyWeightRow>(
    "SELECT * FROM body_weight_logs WHERE user_id = ? AND measured_on = ? AND deleted_at IS NULL;",
    [userId, measuredOn],
  );
  if (!row) {
    throw new Error("body_weight_log_missing_after_upsert");
  }
  return mapRow(row);
};

export const getBodyWeightLogsRange = async (
  userId: string,
  from: string,
  to: string,
): Promise<BodyWeightLog[]> => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<BodyWeightRow>(
    `SELECT * FROM body_weight_logs
     WHERE user_id = ? AND measured_on >= ? AND measured_on <= ?
     ORDER BY measured_on ASC;`,
    [userId, from, to],
  );
  return rows.map(mapRow);
};

export const getBodyWeightLogForDate = async (
  userId: string,
  measuredOn: string,
): Promise<BodyWeightLog | null> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<BodyWeightRow>(
    "SELECT * FROM body_weight_logs WHERE user_id = ? AND measured_on = ? AND deleted_at IS NULL;",
    [userId, measuredOn],
  );
  return row ? mapRow(row) : null;
};

export const logTodayBodyWeight = async (userId: string, weightKg: number): Promise<BodyWeightLog> =>
  upsertBodyWeightLog(userId, todayIsoDate(), weightKg);

export const collectBodyWeightPush = async (
  userId: string,
): Promise<
  Array<{
    client_id: string;
    measured_on: string;
    weight_kg: number;
    updated_at: string;
    deleted_at: string | null;
  }>
> => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<BodyWeightRow>(
    "SELECT * FROM body_weight_logs WHERE user_id = ?;",
    [userId],
  );
  return rows.map((row) => ({
    client_id: row.client_id,
    measured_on: row.measured_on,
    weight_kg: row.weight_kg,
    updated_at: row.updated_at,
    deleted_at: row.deleted_at,
  }));
};
