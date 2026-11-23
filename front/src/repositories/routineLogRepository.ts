// Libraries
import * as Crypto from "expo-crypto";

// Utils
import { getDatabase, isoNow, offsetIsoDate, randomId } from "@/db/database";
import { isoMondayOf } from "@/plan/dates";

// Types
import type { ComplementaryLog, RestLog, WalkLog } from "@/domain/types";

const WALK_DAY_MINUTES = 10;

type WalkRow = {
  id: string;
  user_id: string;
  client_id: string;
  date: string;
  state: string;
  input_mode: string | null;
  minutes: number | null;
  steps: number | null;
  level_applied: number | null;
  plan_session_client_id: string | null;
  updated_at: string;
  deleted_at: string | null;
};

const mapWalk = (row: WalkRow): WalkLog => ({
  id: row.id,
  userId: row.user_id,
  clientId: row.client_id,
  date: row.date,
  state: row.state as WalkLog["state"],
  inputMode: row.input_mode as WalkLog["inputMode"],
  minutes: row.minutes,
  steps: row.steps,
  levelApplied: row.level_applied,
  planSessionClientId: row.plan_session_client_id,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

export const getWalkLogForDate = async (userId: string, date: string): Promise<WalkLog | null> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<WalkRow>(
    `SELECT * FROM walk_logs
     WHERE user_id = ? AND date = ? AND deleted_at IS NULL
     ORDER BY updated_at DESC LIMIT 1;`,
    [userId, date],
  );
  return row ? mapWalk(row) : null;
};

export const upsertWalkLog = async (
  userId: string,
  date: string,
  payload:
    | {
        state: "skipped";
      }
    | {
        state: "done";
        inputMode: "minutes" | "steps";
        minutes?: number;
        steps?: number;
        levelApplied: number;
        planSessionClientId?: string | null;
      },
): Promise<WalkLog> => {
  const db = await getDatabase();
  const existing = await getWalkLogForDate(userId, date);
  const now = isoNow();
  const id = existing?.id ?? randomId();
  const clientId = existing?.clientId ?? Crypto.randomUUID();
  const inputMode = payload.state === "done" ? payload.inputMode : null;
  const minutes = payload.state === "done" && payload.inputMode === "minutes" ? payload.minutes ?? null : null;
  const steps = payload.state === "done" && payload.inputMode === "steps" ? payload.steps ?? null : null;
  const levelApplied = payload.state === "done" ? payload.levelApplied : null;
  const planSession =
    payload.state === "done" ? (payload.planSessionClientId ?? null) : null;

  await db.runAsync(
    `INSERT INTO walk_logs (
      id, user_id, client_id, date, state, input_mode, minutes, steps, level_applied,
      plan_session_client_id, updated_at, server_updated_at, deleted_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL)
    ON CONFLICT(id) DO UPDATE SET
      state = excluded.state,
      input_mode = excluded.input_mode,
      minutes = excluded.minutes,
      steps = excluded.steps,
      level_applied = excluded.level_applied,
      plan_session_client_id = excluded.plan_session_client_id,
      updated_at = excluded.updated_at;`,
    [
      id,
      userId,
      clientId,
      date,
      payload.state,
      inputMode,
      minutes,
      steps,
      levelApplied,
      planSession,
      now,
    ],
  );
  const row = await db.getFirstAsync<WalkRow>("SELECT * FROM walk_logs WHERE id = ?;", [id]);
  if (!row) {
    throw new Error("walk_log_missing_after_upsert");
  }
  return mapWalk(row);
};

export const countWalkDaysInIsoWeek = async (userId: string, logicalDate: string): Promise<number> => {
  const monday = isoMondayOf(logicalDate);
  const sunday = offsetIsoDate(monday, 6);
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ date: string; minutes: number | null; steps: number | null; state: string }>(
    `SELECT date, minutes, steps, state FROM walk_logs
     WHERE user_id = ? AND date >= ? AND date <= ? AND deleted_at IS NULL AND state = 'done';`,
    [userId, monday, sunday],
  );
  const days = new Set<string>();
  for (const row of rows) {
    const minutes = row.minutes ?? 0;
    const steps = row.steps ?? 0;
    if (minutes >= WALK_DAY_MINUTES || steps >= WALK_DAY_MINUTES * 100) {
      days.add(row.date);
    }
  }
  return days.size;
};

type ComplementaryRow = {
  id: string;
  user_id: string;
  client_id: string;
  date: string;
  state: string;
  items_json: string;
  plan_session_client_id: string | null;
  updated_at: string;
  deleted_at: string | null;
};

const mapComplementary = (row: ComplementaryRow): ComplementaryLog => ({
  id: row.id,
  userId: row.user_id,
  clientId: row.client_id,
  date: row.date,
  state: row.state as ComplementaryLog["state"],
  itemsJson: row.items_json,
  planSessionClientId: row.plan_session_client_id,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

export const getComplementaryLogForDate = async (
  userId: string,
  date: string,
): Promise<ComplementaryLog | null> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<ComplementaryRow>(
    `SELECT * FROM complementary_logs
     WHERE user_id = ? AND date = ? AND deleted_at IS NULL
     ORDER BY updated_at DESC LIMIT 1;`,
    [userId, date],
  );
  return row ? mapComplementary(row) : null;
};

export const upsertComplementaryLog = async (
  userId: string,
  date: string,
  state: ComplementaryLog["state"],
  itemsJson: string,
): Promise<ComplementaryLog> => {
  const db = await getDatabase();
  const existing = await getComplementaryLogForDate(userId, date);
  const now = isoNow();
  const id = existing?.id ?? randomId();
  const clientId = existing?.clientId ?? Crypto.randomUUID();
  await db.runAsync(
    `INSERT INTO complementary_logs (
      id, user_id, client_id, date, state, items_json, plan_session_client_id,
      updated_at, server_updated_at, deleted_at
    ) VALUES (?, ?, ?, ?, ?, ?, NULL, ?, NULL, NULL)
    ON CONFLICT(id) DO UPDATE SET state = excluded.state, items_json = excluded.items_json, updated_at = excluded.updated_at;`,
    [id, userId, clientId, date, state, itemsJson, now],
  );
  const row = await db.getFirstAsync<ComplementaryRow>("SELECT * FROM complementary_logs WHERE id = ?;", [id]);
  if (!row) {
    throw new Error("complementary_log_missing");
  }
  return mapComplementary(row);
};

type RestRow = {
  id: string;
  user_id: string;
  client_id: string;
  date: string;
  updated_at: string;
  deleted_at: string | null;
};

const mapRest = (row: RestRow): RestLog => ({
  id: row.id,
  userId: row.user_id,
  clientId: row.client_id,
  date: row.date,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

export const getRestLogForDate = async (userId: string, date: string): Promise<RestLog | null> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<RestRow>(
    "SELECT * FROM rest_logs WHERE user_id = ? AND date = ? AND deleted_at IS NULL;",
    [userId, date],
  );
  return row ? mapRest(row) : null;
};

export const upsertRestLog = async (userId: string, date: string): Promise<RestLog> => {
  const db = await getDatabase();
  const existing = await getRestLogForDate(userId, date);
  const now = isoNow();
  const id = existing?.id ?? randomId();
  const clientId = existing?.clientId ?? Crypto.randomUUID();
  await db.runAsync(
    `INSERT INTO rest_logs (id, user_id, client_id, date, updated_at, server_updated_at, deleted_at)
     VALUES (?, ?, ?, ?, ?, NULL, NULL)
     ON CONFLICT(id) DO UPDATE SET updated_at = excluded.updated_at;`,
    [id, userId, clientId, date, now],
  );
  const row = await db.getFirstAsync<RestRow>("SELECT * FROM rest_logs WHERE id = ?;", [id]);
  if (!row) {
    throw new Error("rest_log_missing");
  }
  return mapRest(row);
};

export const collectRoutineLogsPush = async (
  userId: string,
): Promise<{
  walk_logs: Array<Record<string, unknown>>;
  complementary_logs: Array<Record<string, unknown>>;
  rest_logs: Array<Record<string, unknown>>;
}> => {
  const db = await getDatabase();
  const walks = await db.getAllAsync<WalkRow>("SELECT * FROM walk_logs WHERE user_id = ?;", [userId]);
  const comp = await db.getAllAsync<ComplementaryRow>(
    "SELECT * FROM complementary_logs WHERE user_id = ?;",
    [userId],
  );
  const rests = await db.getAllAsync<RestRow>("SELECT * FROM rest_logs WHERE user_id = ?;", [userId]);
  return {
    walk_logs: walks.map((row) => ({
      client_id: row.client_id,
      date: row.date,
      state: row.state,
      input_mode: row.input_mode,
      minutes: row.minutes,
      steps: row.steps,
      level_applied: row.level_applied,
      plan_session_client_id: row.plan_session_client_id,
      updated_at: row.updated_at,
      deleted_at: row.deleted_at,
    })),
    complementary_logs: comp.map((row) => ({
      client_id: row.client_id,
      date: row.date,
      state: row.state,
      items: JSON.parse(row.items_json || "[]") as unknown,
      plan_session_client_id: row.plan_session_client_id,
      updated_at: row.updated_at,
      deleted_at: row.deleted_at,
    })),
    rest_logs: rests.map((row) => ({
      client_id: row.client_id,
      date: row.date,
      updated_at: row.updated_at,
      deleted_at: row.deleted_at,
    })),
  };
};