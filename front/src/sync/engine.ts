// Utils
import { getDatabase } from "@/db/database";
import { getActiveUser } from "@/repositories/userRepository";
import { getSleepLogsRange } from "@/repositories/sleepRepository";
import { getWorkoutLogsRange } from "@/repositories/workoutRepository";
import { getNutritionCheckinsRange } from "@/repositories/checkinRepository";
import { upsertRecoveryScore } from "@/repositories/recoveryScoreRepository";
import type { ScoreOutput } from "@/recovery/types";

const CURSOR_KEY = "sync.cursor";

const str = (value: unknown): string => String(value);
const num = (value: unknown): number => Number(value);

export const getSyncCursor = async (): Promise<string | null> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ value: string }>(
    "SELECT value FROM sync_metadata WHERE key = ?;",
    [CURSOR_KEY],
  );
  return row?.value ?? null;
};

export const setSyncCursor = async (cursor: string): Promise<void> => {
  const db = await getDatabase();
  await db.runAsync("INSERT OR REPLACE INTO sync_metadata (key, value) VALUES (?, ?);", [
    CURSOR_KEY,
    cursor,
  ]);
};

export const collectPushPayload = async (userId: string) => {
  const from = "1970-01-01";
  const to = "2999-12-31";
  const [sleep, workouts] = await Promise.all([
    getSleepLogsRange(userId, from, to),
    getWorkoutLogsRange(userId, from, to),
  ]);

  const db = await getDatabase();
  const checkins = await db.getAllAsync<{
    client_id: string;
    date: string;
    energy: number;
    mood: number;
    soreness: number;
    updated_at: string;
    deleted_at: string | null;
  }>(
    "SELECT client_id, date, energy, mood, soreness, updated_at, deleted_at FROM daily_checkins WHERE user_id = ?;",
    [userId],
  );
  const nutrition = await getNutritionCheckinsRange(userId, from, to);

  return {
    sleep_logs: sleep.map((row) => ({
      client_id: row.clientId,
      date: row.date,
      hours: row.hours,
      quality: row.quality,
      saw_sunlight: row.sawSunlight,
      updated_at: row.updatedAt,
      deleted_at: row.deletedAt,
    })),
    workout_logs: workouts.map((row) => ({
      client_id: row.clientId,
      date: row.date,
      type: row.type === "mixed" ? "sport" : row.type,
      duration_min: row.durationMin,
      rpe: row.rpe,
      updated_at: row.updatedAt,
      deleted_at: row.deletedAt,
    })),
    daily_checkins: checkins.map((row) => ({
      client_id: row.client_id,
      date: row.date,
      energy: row.energy,
      mood: row.mood,
      soreness: row.soreness,
      updated_at: row.updated_at,
      deleted_at: row.deleted_at,
    })),
    nutrition_checkins: nutrition.map((row) => ({
      client_id: row.clientId,
      date: row.date,
      adherence: row.adherence,
      hydration: row.hydration === null ? null : row.hydration ? 1 : 0,
      updated_at: row.updatedAt,
      deleted_at: row.deletedAt,
    })),
  };
};

type PullRecord = Record<string, unknown>;

const parseSawSunlight = (value: unknown): number | null => {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === "boolean") {
    return value ? 1 : 0;
  }
  return null;
};

export const applyPullPayload = async (userId: string, payload: Record<string, unknown>): Promise<void> => {
  const db = await getDatabase();

  const sleepRecords = (payload.sleep_logs as PullRecord[]) ?? [];
  for (const record of sleepRecords) {
    if (record.deleted_at) {
      await db.runAsync(
        "UPDATE sleep_logs SET deleted_at = ?, updated_at = ? WHERE user_id = ? AND client_id = ?;",
        [str(record.deleted_at), str(record.updated_at), userId, str(record.client_id)],
      );
      continue;
    }
    const incomingUpdatedAt = str(record.updated_at);
    const existing = await db.getFirstAsync<{ updated_at: string }>(
      "SELECT updated_at FROM sleep_logs WHERE user_id = ? AND date = ? AND deleted_at IS NULL;",
      [userId, str(record.date)],
    );
    if (existing && existing.updated_at > incomingUpdatedAt) {
      continue;
    }
    await db.runAsync(
      `INSERT INTO sleep_logs (id, user_id, client_id, date, hours, quality, saw_sunlight, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)
       ON CONFLICT(user_id, date) DO UPDATE SET
         hours = excluded.hours,
         quality = excluded.quality,
         saw_sunlight = excluded.saw_sunlight,
         updated_at = excluded.updated_at,
         client_id = excluded.client_id;`,
      [
        `${str(record.client_id)}-sleep`,
        userId,
        str(record.client_id),
        str(record.date),
        num(record.hours),
        num(record.quality),
        parseSawSunlight(record.saw_sunlight),
        incomingUpdatedAt,
      ],
    );
  }

  const workoutRecords = (payload.workout_logs as PullRecord[]) ?? [];
  for (const record of workoutRecords) {
    const type = record.type === "sport" ? "mixed" : str(record.type);
    if (record.deleted_at) {
      await db.runAsync(
        "UPDATE workout_logs SET deleted_at = ?, updated_at = ? WHERE user_id = ? AND client_id = ?;",
        [str(record.deleted_at), str(record.updated_at), userId, str(record.client_id)],
      );
      continue;
    }
    await db.runAsync(
      `INSERT INTO workout_logs (id, user_id, client_id, date, type, duration_min, rpe, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)
       ON CONFLICT(user_id, date) DO UPDATE SET
         type = excluded.type, duration_min = excluded.duration_min, rpe = excluded.rpe, updated_at = excluded.updated_at;`,
      [
        `${str(record.client_id)}-workout`,
        userId,
        str(record.client_id),
        str(record.date),
        type,
        num(record.duration_min),
        num(record.rpe),
        str(record.updated_at),
      ],
    );
  }

  const checkinRecords = (payload.daily_checkins as PullRecord[]) ?? [];
  for (const record of checkinRecords) {
    if (record.deleted_at) {
      continue;
    }
    await db.runAsync(
      `INSERT INTO daily_checkins (id, user_id, client_id, date, energy, mood, soreness, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)
       ON CONFLICT(user_id, date) DO UPDATE SET
         energy = excluded.energy, mood = excluded.mood, soreness = excluded.soreness, updated_at = excluded.updated_at;`,
      [
        `${str(record.client_id)}-checkin`,
        userId,
        str(record.client_id),
        str(record.date),
        num(record.energy),
        num(record.mood),
        num(record.soreness),
        str(record.updated_at),
      ],
    );
  }

  const nutritionRecords = (payload.nutrition_checkins as PullRecord[]) ?? [];
  for (const record of nutritionRecords) {
    if (record.deleted_at) {
      continue;
    }
    const hydration =
      record.hydration === null || record.hydration === undefined
        ? null
        : num(record.hydration) === 1
          ? 1
          : 0;
    await db.runAsync(
      `INSERT INTO nutrition_checkins (id, user_id, client_id, date, adherence, hydration, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, NULL)
       ON CONFLICT(user_id, date) DO UPDATE SET
         adherence = excluded.adherence, hydration = excluded.hydration, updated_at = excluded.updated_at;`,
      [
        `${str(record.client_id)}-nutrition`,
        userId,
        str(record.client_id),
        str(record.date),
        num(record.adherence),
        hydration,
        str(record.updated_at),
      ],
    );
  }

  const scoreRecords = (payload.recovery_scores as PullRecord[]) ?? [];
  for (const record of scoreRecords) {
    const score: ScoreOutput = {
      value: num(record.value),
      band: record.band as ScoreOutput["band"],
      confidence: record.confidence as ScoreOutput["confidence"],
      factors: (record.factors as ScoreOutput["factors"]) ?? {},
      ruleset_version: str(record.ruleset_version),
    };
    await upsertRecoveryScore(userId, str(record.date), score);
  }
};

export const runFullSync = async (): Promise<void> => {
  const user = await getActiveUser();
  if (!user) {
    return;
  }

  const { pushSync, pullSync } = await import("@/api/syncApi");
  const payload = await collectPushPayload(user.id);
  await pushSync(payload);
  const since = await getSyncCursor();
  const pulled = await pullSync(since);
  await applyPullPayload(user.id, pulled as unknown as Record<string, unknown>);
  await setSyncCursor(pulled.cursor);
};
