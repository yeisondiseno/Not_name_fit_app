// Utils
import { getDatabase } from "@/db/database";
import { getActiveUser } from "@/repositories/userRepository";
import { getSleepLogsRange } from "@/repositories/sleepRepository";
import { getNutritionCheckinsRange } from "@/repositories/checkinRepository";
import { upsertRecoveryScore } from "@/repositories/recoveryScoreRepository";
import { applyPlanPull, collectPlanPush } from "@/sync/planSync";
import { applyPainAreasPull, collectPainAreasPush } from "@/pain/painStore";
import { collectBodyWeightPush } from "@/repositories/bodyWeightRepository";
import { collectRoutineLogsPush } from "@/repositories/routineLogRepository";
import { applyRoutineLogsPull } from "@/sync/routineLogSync";
import { getSyncCursor, setSyncCursor } from "@/sync/syncMetadata";
import type { ScoreOutput } from "@/recovery/types";

const str = (value: unknown): string => String(value);
const num = (value: unknown): number => Number(value);

export { getSyncCursor, setSyncCursor } from "@/sync/syncMetadata";

export const collectPushPayload = async (userId: string) => {
  const from = "1970-01-01";
  const to = "2999-12-31";
  const [sleep, planPush, painPush, bodyWeight, routinePush] = await Promise.all([
    getSleepLogsRange(userId, from, to),
    collectPlanPush(userId),
    collectPainAreasPush(userId),
    collectBodyWeightPush(userId),
    collectRoutineLogsPush(userId),
  ]);

  const db = await getDatabase();
  const checkins = await db.getAllAsync<{
    client_id: string;
    date: string;
    energy: number;
    mood: number;
    soreness: number;
    pain_reported: number;
    updated_at: string;
    deleted_at: string | null;
  }>(
    "SELECT client_id, date, energy, mood, soreness, pain_reported, updated_at, deleted_at FROM daily_checkins WHERE user_id = ?;",
    [userId],
  );
  const nutrition = await getNutritionCheckinsRange(userId, from, to);

  return {
    sleep_logs: sleep.map((row) => ({
      client_id: row.clientId,
      date: row.date,
      hours: row.hours,
      quality: row.quality,
      bed_time: row.bedTime,
      wake_time: row.wakeTime,
      updated_at: row.updatedAt,
      deleted_at: row.deletedAt,
    })),
    workout_logs: planPush.workout_logs,
    training_plans: planPush.training_plans,
    plan_sessions: planPush.plan_sessions,
    exercise_logs: planPush.exercise_logs,
    daily_checkins: checkins.map((row) => ({
      client_id: row.client_id,
      date: row.date,
      energy: row.energy,
      mood: row.mood,
      soreness: row.soreness,
      pain_reported: row.pain_reported === 1,
      updated_at: row.updated_at,
      deleted_at: row.deleted_at,
    })),
    pain_areas: painPush,
    nutrition_checkins: nutrition.map((row) => ({
      client_id: row.clientId,
      date: row.date,
      adherence: row.adherence,
      hydration: row.hydration === null ? null : row.hydration ? 1 : 0,
      updated_at: row.updatedAt,
      deleted_at: row.deletedAt,
    })),
    body_weight_logs: bodyWeight,
    walk_logs: routinePush.walk_logs,
    complementary_logs: routinePush.complementary_logs,
    rest_logs: routinePush.rest_logs,
  };
};

type PullRecord = Record<string, unknown>;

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
    await db.runAsync(
      `INSERT INTO sleep_logs (id, user_id, client_id, date, hours, quality, bed_time, wake_time, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
       ON CONFLICT(user_id, date) DO UPDATE SET
         hours = excluded.hours, quality = excluded.quality, bed_time = excluded.bed_time,
         wake_time = excluded.wake_time, updated_at = excluded.updated_at, client_id = excluded.client_id;`,
      [
        `${str(record.client_id)}-sleep`,
        userId,
        str(record.client_id),
        str(record.date),
        num(record.hours),
        num(record.quality),
        typeof record.bed_time === "string" ? record.bed_time : null,
        typeof record.wake_time === "string" ? record.wake_time : null,
        str(record.updated_at),
      ],
    );
  }

  await applyPlanPull(userId, payload);
  await applyRoutineLogsPull(userId, payload);

  const checkinRecords = (payload.daily_checkins as PullRecord[]) ?? [];
  for (const record of checkinRecords) {
    if (record.deleted_at) {
      continue;
    }
    await db.runAsync(
      `INSERT INTO daily_checkins (id, user_id, client_id, date, energy, mood, soreness, pain_reported, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
       ON CONFLICT(user_id, date) DO UPDATE SET
         energy = excluded.energy, mood = excluded.mood, soreness = excluded.soreness,
         pain_reported = excluded.pain_reported, updated_at = excluded.updated_at;`,
      [
        `${str(record.client_id)}-checkin`,
        userId,
        str(record.client_id),
        str(record.date),
        num(record.energy),
        num(record.mood),
        num(record.soreness),
        record.pain_reported === true ||
          record.pain_reported === 1 ||
          record.pain_reported === "true"
            ? 1
            : 0,
        str(record.updated_at),
      ],
    );
  }

  const painRecords = (payload.pain_areas as PullRecord[]) ?? [];
  if (painRecords.length > 0) {
    await applyPainAreasPull(userId, painRecords);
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

  const weightRecords = (payload.body_weight_logs as PullRecord[]) ?? [];
  for (const record of weightRecords) {
    if (record.deleted_at) {
      await db.runAsync(
        "UPDATE body_weight_logs SET deleted_at = ?, updated_at = ? WHERE user_id = ? AND client_id = ?;",
        [str(record.deleted_at), str(record.updated_at), userId, str(record.client_id)],
      );
      continue;
    }
    await db.runAsync(
      `INSERT INTO body_weight_logs (
        id, user_id, client_id, measured_on, weight_kg, updated_at, server_updated_at, created_at, deleted_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)
      ON CONFLICT(user_id, measured_on) DO UPDATE SET
        weight_kg = excluded.weight_kg,
        updated_at = excluded.updated_at,
        client_id = excluded.client_id;`,
      [
        `${str(record.client_id)}-weight`,
        userId,
        str(record.client_id),
        str(record.measured_on),
        num(record.weight_kg),
        str(record.updated_at),
        record.server_updated_at ? str(record.server_updated_at) : null,
        str(record.updated_at),
      ],
    );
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
