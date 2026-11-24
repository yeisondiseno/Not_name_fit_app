// Libraries
import * as Crypto from "expo-crypto";

// Utils
import { getDatabase, isoNow, randomId } from "@/db/database";

// Types
import type { DailyCheckin, NutritionCheckin } from "@/domain/types";

type CheckinRow = {
  id: string;
  user_id: string;
  client_id: string;
  date: string;
  energy: number;
  mood: number;
  soreness: number;
  pain_reported: number;
  updated_at: string;
  deleted_at: string | null;
};

type NutritionRow = {
  id: string;
  user_id: string;
  client_id: string;
  date: string;
  adherence: number;
  hydration: number | null;
  adherence_source: string | null;
  updated_at: string;
  deleted_at: string | null;
};

const mapCheckin = (row: CheckinRow): DailyCheckin => ({
  id: row.id,
  userId: row.user_id,
  clientId: row.client_id,
  date: row.date,
  energy: row.energy,
  mood: row.mood,
  soreness: row.soreness,
  painReported: row.pain_reported === 1,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

const mapNutrition = (row: NutritionRow): NutritionCheckin => ({
  id: row.id,
  userId: row.user_id,
  clientId: row.client_id,
  date: row.date,
  adherence: row.adherence,
  hydration: row.hydration === null ? null : row.hydration === 1,
  adherenceSource: row.adherence_source === "meals" ? "meals" : "manual",
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

export const upsertDailyCheckin = async (
  userId: string,
  date: string,
  energy: number,
  mood: number,
  soreness: number,
  painReported = false,
): Promise<DailyCheckin> => {
  const db = await getDatabase();
  const existing = await db.getFirstAsync<CheckinRow>(
    "SELECT * FROM daily_checkins WHERE user_id = ? AND date = ? AND deleted_at IS NULL;",
    [userId, date],
  );
  const now = isoNow();
  const id = existing?.id ?? randomId();
  const clientId = existing?.client_id ?? Crypto.randomUUID();
  const painValue = painReported ? 1 : 0;

  if (existing) {
    await db.runAsync(
      "UPDATE daily_checkins SET energy = ?, mood = ?, soreness = ?, pain_reported = ?, updated_at = ? WHERE id = ?;",
      [energy, mood, soreness, painValue, now, id],
    );
  } else {
    await db.runAsync(
      `INSERT INTO daily_checkins (id, user_id, client_id, date, energy, mood, soreness, pain_reported, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL);`,
      [id, userId, clientId, date, energy, mood, soreness, painValue, now],
    );
  }

  const row = await db.getFirstAsync<CheckinRow>("SELECT * FROM daily_checkins WHERE id = ?;", [id]);
  if (!row) {
    throw new Error("Check-in not found after upsert");
  }
  return mapCheckin(row);
};

export const getDailyCheckin = async (
  userId: string,
  date: string,
): Promise<DailyCheckin | null> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<CheckinRow>(
    "SELECT * FROM daily_checkins WHERE user_id = ? AND date = ? AND deleted_at IS NULL;",
    [userId, date],
  );
  return row ? mapCheckin(row) : null;
};

export const upsertNutritionCheckin = async (
  userId: string,
  date: string,
  adherence: number,
  hydration: boolean | null,
  source: "meals" | "manual" = "manual",
): Promise<NutritionCheckin> => {
  const db = await getDatabase();
  const existing = await db.getFirstAsync<NutritionRow>(
    "SELECT * FROM nutrition_checkins WHERE user_id = ? AND date = ? AND deleted_at IS NULL;",
    [userId, date],
  );
  const now = isoNow();
  const id = existing?.id ?? randomId();
  const clientId = existing?.client_id ?? Crypto.randomUUID();
  const hydrationValue = hydration === null ? null : hydration ? 1 : 0;

  if (existing) {
    await db.runAsync(
      "UPDATE nutrition_checkins SET adherence = ?, hydration = ?, adherence_source = ?, updated_at = ? WHERE id = ?;",
      [adherence, hydrationValue, source, now, id],
    );
  } else {
    await db.runAsync(
      `INSERT INTO nutrition_checkins (id, user_id, client_id, date, adherence, hydration, adherence_source, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL);`,
      [id, userId, clientId, date, adherence, hydrationValue, source, now],
    );
  }

  const row = await db.getFirstAsync<NutritionRow>(
    "SELECT * FROM nutrition_checkins WHERE id = ?;",
    [id],
  );
  if (!row) {
    throw new Error("Nutrition check-in not found after upsert");
  }
  return mapNutrition(row);
};

export const getNutritionCheckin = async (
  userId: string,
  date: string,
): Promise<NutritionCheckin | null> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<NutritionRow>(
    "SELECT * FROM nutrition_checkins WHERE user_id = ? AND date = ? AND deleted_at IS NULL;",
    [userId, date],
  );
  return row ? mapNutrition(row) : null;
};

export const getNutritionCheckinsRange = async (
  userId: string,
  from: string,
  to: string,
): Promise<NutritionCheckin[]> => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<NutritionRow>(
    `SELECT * FROM nutrition_checkins
     WHERE user_id = ? AND date >= ? AND date <= ? AND deleted_at IS NULL
     ORDER BY date ASC;`,
    [userId, from, to],
  );
  return rows.map(mapNutrition);
};
