// Libraries
import * as Crypto from "expo-crypto";

// Utils
import { getDatabase, isoNow, randomId } from "@/db/database";

// Types
import type {
  SessionOutcome,
  TrainingPlace,
  WorkoutLog,
  WorkoutSessionType,
  WorkoutSource,
  WorkoutType,
} from "@/domain/types";

type WorkoutRow = {
  id: string;
  user_id: string;
  client_id: string;
  date: string;
  type: WorkoutType;
  duration_min: number;
  rpe: number;
  plan_session_client_id: string | null;
  outcome: SessionOutcome | null;
  band_applied: "green" | "yellow" | "red" | null;
  session_type: WorkoutSessionType | null;
  place: TrainingPlace | null;
  sets_done: number | null;
  sets_planned: number | null;
  substitution_count: number;
  source: WorkoutSource;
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
  planSessionClientId: row.plan_session_client_id ?? null,
  outcome: row.outcome ?? null,
  sessionType: row.session_type ?? null,
  place: row.place ?? null,
  setsDone: row.sets_done ?? null,
  setsPlanned: row.sets_planned ?? null,
  substitutionCount: row.substitution_count ?? 0,
  bandApplied: row.band_applied ?? null,
  source: row.source ?? "free",
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

export type WorkoutWrite = {
  date: string;
  type: WorkoutType;
  durationMin: number;
  rpe: number;
  planSessionClientId?: string | null;
  outcome?: SessionOutcome | null;
  sessionType?: WorkoutSessionType | null;
  place?: TrainingPlace | null;
  setsDone?: number | null;
  setsPlanned?: number | null;
  substitutionCount?: number;
  bandApplied?: "green" | "yellow" | "red" | null;
  source?: WorkoutSource;
  clientId?: string;
};

const insertColumns = `id, user_id, client_id, date, type, duration_min, rpe,
    plan_session_client_id, outcome, band_applied, source, session_type, place,
    sets_done, sets_planned, substitution_count, updated_at, deleted_at`;

export const insertWorkoutLog = async (userId: string, write: WorkoutWrite): Promise<WorkoutLog> => {
  const db = await getDatabase();
  const now = isoNow();
  const id = randomId();
  const clientId = write.clientId ?? Crypto.randomUUID();
  await db.runAsync(
    `INSERT INTO workout_logs (${insertColumns})
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL);`,
    [
      id,
      userId,
      clientId,
      write.date,
      write.type,
      write.durationMin,
      write.rpe,
      write.planSessionClientId ?? null,
      write.outcome ?? null,
      write.bandApplied ?? null,
      write.source ?? "free",
      write.sessionType ?? null,
      write.place ?? null,
      write.setsDone ?? null,
      write.setsPlanned ?? null,
      write.substitutionCount ?? 0,
      now,
    ],
  );
  const row = await db.getFirstAsync<WorkoutRow>("SELECT * FROM workout_logs WHERE id = ?;", [id]);
  if (!row) {
    throw new Error("Workout log not found after insert");
  }
  return mapRow(row);
};

export const upsertWorkoutLogByClientId = async (
  userId: string,
  clientId: string,
  write: WorkoutWrite,
): Promise<WorkoutLog> => {
  const db = await getDatabase();
  const existing = await db.getFirstAsync<WorkoutRow>(
    "SELECT * FROM workout_logs WHERE user_id = ? AND client_id = ?;",
    [userId, clientId],
  );
  const now = isoNow();
  if (existing) {
    await db.runAsync(
      `UPDATE workout_logs SET date = ?, type = ?, duration_min = ?, rpe = ?,
        plan_session_client_id = ?, outcome = ?, band_applied = ?, source = ?,
        session_type = ?, place = ?, sets_done = ?, sets_planned = ?, substitution_count = ?,
        updated_at = ?, deleted_at = NULL WHERE id = ?;`,
      [
        write.date,
        write.type,
        write.durationMin,
        write.rpe,
        write.planSessionClientId ?? existing.plan_session_client_id,
        write.outcome ?? existing.outcome,
        write.bandApplied ?? existing.band_applied,
        write.source ?? existing.source,
        write.sessionType ?? existing.session_type,
        write.place ?? existing.place,
        write.setsDone ?? existing.sets_done,
        write.setsPlanned ?? existing.sets_planned,
        write.substitutionCount ?? existing.substitution_count,
        now,
        existing.id,
      ],
    );
    const row = await db.getFirstAsync<WorkoutRow>("SELECT * FROM workout_logs WHERE id = ?;", [
      existing.id,
    ]);
    if (!row) {
      throw new Error("Workout log not found after update");
    }
    return mapRow(row);
  }
  return insertWorkoutLog(userId, { ...write, clientId });
};

/** Free-log upsert used by the ungated Exercise screen. Does not clobber plan logs. */
export const upsertWorkoutLog = async (
  userId: string,
  date: string,
  type: WorkoutType,
  durationMin: number,
  rpe: number,
): Promise<WorkoutLog> => {
  const db = await getDatabase();
  const existing = await db.getFirstAsync<WorkoutRow>(
    `SELECT * FROM workout_logs
     WHERE user_id = ? AND date = ? AND source = 'free' AND deleted_at IS NULL
     ORDER BY updated_at DESC LIMIT 1;`,
    [userId, date],
  );
  if (existing) {
    return upsertWorkoutLogByClientId(userId, existing.client_id, {
      date,
      type,
      durationMin,
      rpe,
      source: "free",
    });
  }
  return insertWorkoutLog(userId, { date, type, durationMin, rpe, source: "free" });
};

export const deleteWorkoutLog = async (userId: string, date: string): Promise<void> => {
  const db = await getDatabase();
  const now = isoNow();
  await db.runAsync(
    `UPDATE workout_logs SET deleted_at = ?, updated_at = ?
     WHERE user_id = ? AND date = ? AND source = 'free' AND deleted_at IS NULL;`,
    [now, now, userId, date],
  );
};

export const getWorkoutLog = async (userId: string, date: string): Promise<WorkoutLog | null> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<WorkoutRow>(
    `SELECT * FROM workout_logs
     WHERE user_id = ? AND date = ? AND deleted_at IS NULL
     ORDER BY updated_at DESC LIMIT 1;`,
    [userId, date],
  );
  return row ? mapRow(row) : null;
};

export const getWorkoutLogByClientId = async (
  userId: string,
  clientId: string,
): Promise<WorkoutLog | null> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<WorkoutRow>(
    "SELECT * FROM workout_logs WHERE user_id = ? AND client_id = ? AND deleted_at IS NULL;",
    [userId, clientId],
  );
  return row ? mapRow(row) : null;
};

export const getWorkoutLogForPlanSession = async (
  userId: string,
  planSessionClientId: string,
): Promise<WorkoutLog | null> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<WorkoutRow>(
    `SELECT * FROM workout_logs
     WHERE user_id = ? AND plan_session_client_id = ? AND deleted_at IS NULL
     ORDER BY updated_at DESC LIMIT 1;`,
    [userId, planSessionClientId],
  );
  return row ? mapRow(row) : null;
};

export const getWorkoutLogsForDate = async (userId: string, date: string): Promise<WorkoutLog[]> => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<WorkoutRow>(
    `SELECT * FROM workout_logs
     WHERE user_id = ? AND date = ? AND deleted_at IS NULL
     ORDER BY updated_at DESC;`,
    [userId, date],
  );
  return rows.map(mapRow);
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
     ORDER BY date DESC, updated_at DESC;`,
    [userId, from, to],
  );
  return rows.map(mapRow);
};

export const getAllWorkoutLogs = async (userId: string): Promise<WorkoutLog[]> => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<WorkoutRow>(
    "SELECT * FROM workout_logs WHERE user_id = ? ORDER BY date DESC;",
    [userId],
  );
  return rows.map(mapRow);
};
