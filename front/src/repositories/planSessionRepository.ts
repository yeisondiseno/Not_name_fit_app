// Libraries
import * as Crypto from "expo-crypto";

// Utils
import { getDatabase, isoNow, randomId } from "@/db/database";

// Types
import type { LocalPlanSession, SessionKind } from "@/domain/types";

type SessionRow = {
  id: string;
  plan_id: string;
  user_id: string;
  client_id: string;
  week_index: number;
  day_index: number;
  weekday: number;
  scheduled_on: string;
  kind: SessionKind;
  name_key: string;
  planned_minutes: number;
  exercises: string;
  recurring_activity_id: string | null;
  priority: number;
  moved_from: string | null;
  updated_at: string;
  deleted_at: string | null;
};

const mapRow = (row: SessionRow): LocalPlanSession => ({
  id: row.id,
  planId: row.plan_id,
  userId: row.user_id,
  clientId: row.client_id,
  weekIndex: row.week_index,
  dayIndex: row.day_index,
  weekday: row.weekday,
  scheduledOn: row.scheduled_on,
  kind: row.kind,
  nameKey: row.name_key,
  plannedMinutes: row.planned_minutes,
  exercises: row.exercises,
  recurringActivityId: row.recurring_activity_id,
  priority: Boolean(row.priority),
  movedFrom: row.moved_from,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

export type PlanSessionWrite = {
  planId: string;
  clientId?: string;
  weekIndex: number;
  dayIndex: number;
  weekday: number;
  scheduledOn: string;
  kind: SessionKind;
  nameKey: string;
  plannedMinutes: number;
  exercises: string;
  recurringActivityId?: string | null;
  priority?: boolean;
  movedFrom?: string | null;
};

export const insertPlanSession = async (
  userId: string,
  write: PlanSessionWrite,
): Promise<LocalPlanSession> => {
  const db = await getDatabase();
  const now = isoNow();
  const id = randomId();
  const clientId = write.clientId ?? Crypto.randomUUID();
  await db.runAsync(
    `INSERT INTO plan_sessions (
      id, plan_id, user_id, client_id, week_index, day_index, weekday, scheduled_on,
      kind, name_key, planned_minutes, exercises, recurring_activity_id, priority,
      moved_from, updated_at, deleted_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL);`,
    [
      id,
      write.planId,
      userId,
      clientId,
      write.weekIndex,
      write.dayIndex,
      write.weekday,
      write.scheduledOn,
      write.kind,
      write.nameKey,
      write.plannedMinutes,
      write.exercises,
      write.recurringActivityId ?? null,
      write.priority ? 1 : 0,
      write.movedFrom ?? null,
      now,
    ],
  );
  const row = await db.getFirstAsync<SessionRow>("SELECT * FROM plan_sessions WHERE id = ?;", [id]);
  if (!row) {
    throw new Error("Plan session not found after insert");
  }
  return mapRow(row);
};

export const upsertPlanSessionByClientId = async (
  userId: string,
  write: PlanSessionWrite & { clientId: string; updatedAt: string; deletedAt: string | null },
): Promise<void> => {
  const db = await getDatabase();
  const existing = await db.getFirstAsync<SessionRow>(
    "SELECT * FROM plan_sessions WHERE user_id = ? AND client_id = ?;",
    [userId, write.clientId],
  );
  if (existing) {
    await db.runAsync(
      `UPDATE plan_sessions SET plan_id = ?, week_index = ?, day_index = ?, weekday = ?,
        scheduled_on = ?, kind = ?, name_key = ?, planned_minutes = ?, exercises = ?,
        recurring_activity_id = ?, priority = ?, moved_from = ?, updated_at = ?, deleted_at = ?
       WHERE id = ?;`,
      [
        write.planId,
        write.weekIndex,
        write.dayIndex,
        write.weekday,
        write.scheduledOn,
        write.kind,
        write.nameKey,
        write.plannedMinutes,
        write.exercises,
        write.recurringActivityId ?? null,
        write.priority ? 1 : 0,
        write.movedFrom ?? null,
        write.updatedAt,
        write.deletedAt,
        existing.id,
      ],
    );
    return;
  }
  await insertPlanSession(userId, write);
};

export const getPlanSessionByClientId = async (
  userId: string,
  clientId: string,
): Promise<LocalPlanSession | null> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<SessionRow>(
    "SELECT * FROM plan_sessions WHERE user_id = ? AND client_id = ? AND deleted_at IS NULL;",
    [userId, clientId],
  );
  return row ? mapRow(row) : null;
};

export const getPlanSessionsForPlan = async (
  userId: string,
  planId: string,
): Promise<LocalPlanSession[]> => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<SessionRow>(
    `SELECT * FROM plan_sessions
     WHERE user_id = ? AND plan_id = ? AND deleted_at IS NULL
     ORDER BY week_index ASC, weekday ASC, day_index ASC;`,
    [userId, planId],
  );
  return rows.map(mapRow);
};

export const getPlanSessionsOnDate = async (
  userId: string,
  date: string,
): Promise<LocalPlanSession[]> => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<SessionRow>(
    `SELECT * FROM plan_sessions
     WHERE user_id = ? AND scheduled_on = ? AND deleted_at IS NULL
     ORDER BY day_index ASC;`,
    [userId, date],
  );
  return rows.map(mapRow);
};

export const getPlanSessionsInRange = async (
  userId: string,
  from: string,
  to: string,
): Promise<LocalPlanSession[]> => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<SessionRow>(
    `SELECT * FROM plan_sessions
     WHERE user_id = ? AND scheduled_on >= ? AND scheduled_on <= ? AND deleted_at IS NULL
     ORDER BY scheduled_on ASC, day_index ASC;`,
    [userId, from, to],
  );
  return rows.map(mapRow);
};

export const getAllPlanSessions = async (userId: string): Promise<LocalPlanSession[]> => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<SessionRow>(
    "SELECT * FROM plan_sessions WHERE user_id = ? ORDER BY scheduled_on ASC;",
    [userId],
  );
  return rows.map(mapRow);
};

export const movePlanSession = async (
  userId: string,
  clientId: string,
  scheduledOn: string,
  weekday: number,
): Promise<LocalPlanSession | null> => {
  const existing = await getPlanSessionByClientId(userId, clientId);
  if (!existing) {
    return null;
  }
  const db = await getDatabase();
  const now = isoNow();
  await db.runAsync(
    `UPDATE plan_sessions SET scheduled_on = ?, weekday = ?, moved_from = ?, updated_at = ?
     WHERE id = ?;`,
    [scheduledOn, weekday, existing.movedFrom ?? existing.clientId, now, existing.id],
  );
  return getPlanSessionByClientId(userId, clientId);
};
