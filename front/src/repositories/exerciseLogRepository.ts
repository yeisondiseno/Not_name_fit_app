// Libraries
import * as Crypto from "expo-crypto";

// Utils
import { getDatabase, isoNow, randomId } from "@/db/database";

// Types
import type { LoadKindV3, LocalExerciseLog, SetStateV3, SetTypeV3 } from "@/domain/types";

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
  exercise_order: number | null;
  set_type: SetTypeV3 | null;
  load_kind: LoadKindV3 | null;
  load_value: number | null;
  load_unit: string | null;
  band_level: string | null;
  seconds: number | null;
  set_state: SetStateV3 | null;
  pain_flag: number;
  pain_area_client_id: string | null;
  rest_seconds: number | null;
  substituted_for_exercise_id: string | null;
  substitution_reason: string | null;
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
  exerciseOrder: row.exercise_order,
  setType: row.set_type,
  loadKind: row.load_kind,
  loadValue: row.load_value,
  loadUnit: row.load_unit,
  bandLevel: row.band_level,
  seconds: row.seconds,
  setState: row.set_state,
  painFlag: Boolean(row.pain_flag),
  painAreaClientId: row.pain_area_client_id,
  restSeconds: row.rest_seconds,
  substitutedForExerciseId: row.substituted_for_exercise_id,
  substitutionReason: row.substitution_reason,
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

export type ExerciseLogV3Write = ExerciseLogWrite & {
  exerciseOrder: number;
  setType: SetTypeV3;
  setState: SetStateV3;
  restSeconds?: number | null;
  painFlag?: boolean;
  loadKg?: number | null;
  rir?: number | null;
};

export const countSetsForWorkout = async (
  userId: string,
  workoutLogClientId: string,
): Promise<number> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) AS count FROM exercise_logs
     WHERE user_id = ? AND workout_log_client_id = ? AND deleted_at IS NULL;`,
    [userId, workoutLogClientId],
  );
  return row?.count ?? 0;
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

export const insertExerciseLogV3 = async (
  userId: string,
  write: ExerciseLogV3Write,
): Promise<LocalExerciseLog> => {
  const db = await getDatabase();
  const now = isoNow();
  const id = randomId();
  const clientId = write.clientId ?? Crypto.randomUUID();
  await db.runAsync(
    `INSERT INTO exercise_logs (
      id, user_id, client_id, workout_log_client_id, exercise_id, set_index,
      load_kg, reps, rir, updated_at, deleted_at,
      exercise_order, set_type, set_state, pain_flag, rest_seconds
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?);`,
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
      write.exerciseOrder,
      write.setType,
      write.setState,
      write.painFlag ? 1 : 0,
      write.restSeconds ?? null,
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
  write: ExerciseLogWrite & {
    clientId: string;
    updatedAt: string;
    deletedAt: string | null;
  } & Partial<{
    exerciseOrder: number | null;
    setType: SetTypeV3 | null;
    setState: SetStateV3 | null;
    loadKind: LoadKindV3 | null;
    loadValue: number | null;
    loadUnit: string | null;
    bandLevel: string | null;
    seconds: number | null;
    painFlag: boolean;
    painAreaClientId: string | null;
    restSeconds: number | null;
    substitutedForExerciseId: string | null;
    substitutionReason: string | null;
  }>,
): Promise<void> => {
  const db = await getDatabase();
  const existing = await db.getFirstAsync<ExerciseRow>(
    "SELECT * FROM exercise_logs WHERE user_id = ? AND client_id = ?;",
    [userId, write.clientId],
  );
  if (existing) {
    await db.runAsync(
      `UPDATE exercise_logs SET workout_log_client_id = ?, exercise_id = ?, set_index = ?,
        load_kg = ?, reps = ?, rir = ?, updated_at = ?, deleted_at = ?,
        exercise_order = ?, set_type = ?, set_state = ?, pain_flag = ?, rest_seconds = ?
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
        write.exerciseOrder ?? existing.exercise_order,
        write.setType ?? existing.set_type,
        write.setState ?? existing.set_state,
        write.painFlag === undefined ? existing.pain_flag : write.painFlag ? 1 : 0,
        write.restSeconds ?? existing.rest_seconds,
        existing.id,
      ],
    );
    return;
  }
  if (write.setType && write.setState != null && write.exerciseOrder != null) {
    await insertExerciseLogV3(userId, {
      clientId: write.clientId,
      workoutLogClientId: write.workoutLogClientId,
      exerciseId: write.exerciseId,
      setIndex: write.setIndex,
      loadKg: write.loadKg,
      reps: write.reps,
      rir: write.rir,
      exerciseOrder: write.exerciseOrder,
      setType: write.setType,
      setState: write.setState,
      restSeconds: write.restSeconds,
      painFlag: write.painFlag,
    });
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