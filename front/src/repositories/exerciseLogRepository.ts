// Libraries
import * as Crypto from "expo-crypto";

// Utils
import { getDatabase, isoNow, randomId } from "@/db/database";

// Types
import type { LocalExerciseLog } from "@/domain/types";

type ExerciseRow = {
  id: string;
  user_id: string;
  client_id: string;
  workout_log_client_id: string;
  exercise_id: string;
  set_index: number;
  load_kg: number | null;
  reps: number | null;
  rir: number | null;
  updated_at: string;
  deleted_at: string | null;
};

const mapRow = (row: ExerciseRow): LocalExerciseLog => ({
  id: row.id,
  userId: row.user_id,
  clientId: row.client_id,
  workoutLogClientId: row.workout_log_client_id,
  exerciseId: row.exercise_id,
  setIndex: row.set_index,
  loadKg: row.load_kg,
  reps: row.reps,
  rir: row.rir,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

export type ExerciseLogWrite = {
  clientId?: string;
  workoutLogClientId: string;
  exerciseId: string;
  setIndex: number;
  loadKg?: number | null;
  reps?: number | null;
  rir?: number | null;
};

export const insertExerciseLog = async (
  userId: string,
  write: ExerciseLogWrite,
): Promise<LocalExerciseLog> => {
  const db = await getDatabase();
  const now = isoNow();
  const id = randomId();
  const clientId = write.clientId ?? Crypto.randomUUID();
  await db.runAsync(
    `INSERT INTO exercise_logs (
      id, user_id, client_id, workout_log_client_id, exercise_id, set_index,
      load_kg, reps, rir, updated_at, deleted_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL);`,
    [
      id,
      userId,
      clientId,
      write.workoutLogClientId,
      write.exerciseId,
      write.setIndex,
      write.loadKg ?? null,
      write.reps ?? null,
      write.rir ?? null,
      now,
    ],
  );
  const row = await db.getFirstAsync<ExerciseRow>("SELECT * FROM exercise_logs WHERE id = ?;", [id]);
  if (!row) {
    throw new Error("Exercise log not found after insert");
  }
  return mapRow(row);
};

export const upsertExerciseLogByClientId = async (
  userId: string,
  write: ExerciseLogWrite & { clientId: string; updatedAt: string; deletedAt: string | null },
): Promise<void> => {
  const db = await getDatabase();
  const existing = await db.getFirstAsync<ExerciseRow>(
    "SELECT * FROM exercise_logs WHERE user_id = ? AND client_id = ?;",
    [userId, write.clientId],
  );
  if (existing) {
    await db.runAsync(
      `UPDATE exercise_logs SET workout_log_client_id = ?, exercise_id = ?, set_index = ?,
        load_kg = ?, reps = ?, rir = ?, updated_at = ?, deleted_at = ?
       WHERE id = ?;`,
      [
        write.workoutLogClientId,
        write.exerciseId,
        write.setIndex,
        write.loadKg ?? null,
        write.reps ?? null,
        write.rir ?? null,
        write.updatedAt,
        write.deletedAt,
        existing.id,
      ],
    );
    return;
  }
  await insertExerciseLog(userId, write);
};

export const getExerciseLogsForWorkout = async (
  userId: string,
  workoutLogClientId: string,
): Promise<LocalExerciseLog[]> => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<ExerciseRow>(
    `SELECT * FROM exercise_logs
     WHERE user_id = ? AND workout_log_client_id = ? AND deleted_at IS NULL
     ORDER BY set_index ASC;`,
    [userId, workoutLogClientId],
  );
  return rows.map(mapRow);
};

export const getLastLogsForExercise = async (
  userId: string,
  exerciseId: string,
): Promise<LocalExerciseLog[]> => {
  const db = await getDatabase();
  const latest = await db.getFirstAsync<{ workout_log_client_id: string }>(
    `SELECT workout_log_client_id FROM exercise_logs
     WHERE user_id = ? AND exercise_id = ? AND deleted_at IS NULL
     ORDER BY updated_at DESC LIMIT 1;`,
    [userId, exerciseId],
  );
  if (!latest) {
    return [];
  }
  return getExerciseLogsForWorkout(userId, latest.workout_log_client_id);
};

export const replaceExerciseLogsForWorkout = async (
  userId: string,
  workoutLogClientId: string,
  writes: ExerciseLogWrite[],
): Promise<void> => {
  const db = await getDatabase();
  const now = isoNow();
  await db.runAsync(
    `UPDATE exercise_logs SET deleted_at = ?, updated_at = ?
     WHERE user_id = ? AND workout_log_client_id = ? AND deleted_at IS NULL;`,
    [now, now, userId, workoutLogClientId],
  );
  for (const write of writes) {
    await insertExerciseLog(userId, { ...write, workoutLogClientId });
  }
};

export const getAllExerciseLogs = async (userId: string): Promise<LocalExerciseLog[]> => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<ExerciseRow>(
    "SELECT * FROM exercise_logs WHERE user_id = ? ORDER BY updated_at DESC;",
    [userId],
  );
  return rows.map(mapRow);
};
