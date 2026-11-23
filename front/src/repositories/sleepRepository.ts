// Libraries
import * as Crypto from "expo-crypto";

// Utils
import { getDatabase, isoNow, randomId } from "@/db/database";

// Types
import type { SleepLog } from "@/domain/types";

type SleepRow = {
  id: string;
  user_id: string;
  client_id: string;
  date: string;
  hours: number;
  quality: number;
  bed_time: string | null;
  wake_time: string | null;
  updated_at: string;
  deleted_at: string | null;
};

const mapRow = (row: SleepRow): SleepLog => ({
  id: row.id,
  userId: row.user_id,
  clientId: row.client_id,
  date: row.date,
  hours: row.hours,
  quality: row.quality,
  bedTime: row.bed_time ?? null,
  wakeTime: row.wake_time ?? null,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

export type SleepLogInput = {
  hours: number;
  quality: number;
  bedTime?: string | null;
  wakeTime?: string | null;
};

export const upsertSleepLog = async (
  userId: string,
  date: string,
  { hours, quality, bedTime = null, wakeTime = null }: SleepLogInput,
): Promise<SleepLog> => {
  const db = await getDatabase();
  const existing = await db.getFirstAsync<SleepRow>(
    "SELECT * FROM sleep_logs WHERE user_id = ? AND date = ? AND deleted_at IS NULL;",
    [userId, date],
  );
  const now = isoNow();
  const id = existing?.id ?? randomId();
  const clientId = existing?.client_id ?? Crypto.randomUUID();

  if (existing) {
    await db.runAsync(
      "UPDATE sleep_logs SET hours = ?, quality = ?, bed_time = ?, wake_time = ?, updated_at = ? WHERE id = ?;",
      [hours, quality, bedTime, wakeTime, now, id],
    );
  } else {
    await db.runAsync(
      `INSERT INTO sleep_logs (id, user_id, client_id, date, hours, quality, bed_time, wake_time, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL);`,
      [id, userId, clientId, date, hours, quality, bedTime, wakeTime, now],
    );
  }

  const row = await db.getFirstAsync<SleepRow>("SELECT * FROM sleep_logs WHERE id = ?;", [id]);
  if (!row) {
    throw new Error("Sleep log not found after upsert");
  }
  return mapRow(row);
};

export const getSleepLog = async (userId: string, date: string): Promise<SleepLog | null> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<SleepRow>(
    "SELECT * FROM sleep_logs WHERE user_id = ? AND date = ? AND deleted_at IS NULL;",
    [userId, date],
  );
  return row ? mapRow(row) : null;
};

export const getSleepLogsRange = async (
  userId: string,
  from: string,
  to: string,
): Promise<SleepLog[]> => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<SleepRow>(
    `SELECT * FROM sleep_logs
     WHERE user_id = ? AND date >= ? AND date <= ? AND deleted_at IS NULL
     ORDER BY date ASC;`,
    [userId, from, to],
  );
  return rows.map(mapRow);
};

export const copySleepFromDate = async (
  userId: string,
  sourceDate: string,
  targetDate: string,
): Promise<SleepLog | null> => {
  const source = await getSleepLog(userId, sourceDate);
  if (!source) {
    return null;
  }
  // D2: "same as yesterday" copies times, hours and quality.
  return upsertSleepLog(userId, targetDate, source);
};
