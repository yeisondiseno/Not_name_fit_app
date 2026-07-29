// Libraries
import * as Crypto from "expo-crypto";

// Utils
import { getDatabase, isoNow, randomId } from "@/db/database";

// Types
import type { WorkoutLog, WorkoutType } from "@/domain/types";

type WorkoutRow = {
  id: string;
  user_id: string;
  client_id: string;
  date: string;
  type: WorkoutType;
  duration_min: number;
  rpe: number;
  updated_at: string;
  deleted_at: string | null;
};

const mapRow = (row: WorkoutRow): WorkoutLog => ({
  id: row.id,
  userId: row.user_id,
  clientId: row.client_id,
  date: row.date,
  type: row.type,
  durationMin: row.duration_min,
  rpe: row.rpe,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

export const upsertWorkoutLog = async (
  userId: string,
  date: string,
  type: WorkoutType,
  durationMin: number,
  rpe: number,
): Promise<WorkoutLog> => {
  const db = await getDatabase();
  const existing = await db.getFirstAsync<WorkoutRow>(
    "SELECT * FROM workout_logs WHERE user_id = ? AND date = ? AND deleted_at IS NULL;",
    [userId, date],
  );
  const now = isoNow();
  const id = existing?.id ?? randomId();
  const clientId = existing?.client_id ?? Crypto.randomUUID();

  if (existing) {
    await db.runAsync(
      "UPDATE workout_logs SET type = ?, duration_min = ?, rpe = ?, updated_at = ? WHERE id = ?;",
      [type, durationMin, rpe, now, id],
    );
  } else {
    await db.runAsync(
      `INSERT INTO workout_logs (id, user_id, client_id, date, type, duration_min, rpe, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL);`,
      [id, userId, clientId, date, type, durationMin, rpe, now],
    );
  }

  const row = await db.getFirstAsync<WorkoutRow>("SELECT * FROM workout_logs WHERE id = ?;", [id]);
  if (!row) {
    throw new Error("Workout log not found after upsert");
  }
  return mapRow(row);
};

export const deleteWorkoutLog = async (userId: string, date: string): Promise<void> => {
  const db = await getDatabase();
  const now = isoNow();
  await db.runAsync(
    "UPDATE workout_logs SET deleted_at = ?, updated_at = ? WHERE user_id = ? AND date = ? AND deleted_at IS NULL;",
    [now, now, userId, date],
  );
};

export const getWorkoutLog = async (userId: string, date: string): Promise<WorkoutLog | null> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<WorkoutRow>(
    "SELECT * FROM workout_logs WHERE user_id = ? AND date = ? AND deleted_at IS NULL;",
    [userId, date],
  );
  return row ? mapRow(row) : null;
};

export const getWorkoutLogsRange = async (
  userId: string,
  from: string,
  to: string,
): Promise<WorkoutLog[]> => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<WorkoutRow>(
    `SELECT * FROM workout_logs
     WHERE user_id = ? AND date >= ? AND date <= ? AND deleted_at IS NULL
     ORDER BY date DESC;`,
    [userId, from, to],
  );
  return rows.map(mapRow);
};
