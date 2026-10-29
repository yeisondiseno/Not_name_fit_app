// Libraries
import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";

// Utils
import { getDatabase, isoNow, randomId } from "@/db/database";

// Types
import type { PainAreaId } from "@/pain/types";
import { isPainAreaId } from "@/pain/types";

const ACTIVE_KEY = "pain.active";
const LOCAL_KEY_ID = "local-v1";
const EVALUATION_DAYS = 14;

type PainRow = {
  id: string;
  user_id: string;
  client_id: string;
  area_ciphertext: Uint8Array;
  encryption_key_id: string;
  reported_on: string;
  cleared_on: string | null;
  evaluation_prompted_at: string | null;
  updated_at: string;
  deleted_at: string | null;
};

const encodeAreaLocal = (areaId: PainAreaId): Uint8Array => new TextEncoder().encode(areaId);

const decodeAreaLocal = (bytes: Uint8Array, keyId: string): PainAreaId | null => {
  if (keyId !== LOCAL_KEY_ID) {
    return null;
  }
  const text = new TextDecoder().decode(bytes);
  return isPainAreaId(text) ? text : null;
};

const writeSecureActive = async (areas: PainAreaId[]): Promise<void> => {
  if (areas.length === 0) {
    await SecureStore.deleteItemAsync(ACTIVE_KEY);
    return;
  }
  await SecureStore.setItemAsync(ACTIVE_KEY, JSON.stringify(areas));
};

export const syncPainSecureStore = async (userId: string): Promise<PainAreaId[]> => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<PainRow>(
    `SELECT * FROM pain_areas
     WHERE user_id = ? AND cleared_on IS NULL AND deleted_at IS NULL;`,
    [userId],
  );
  const areas = rows
    .map((row) => decodeAreaLocal(row.area_ciphertext, row.encryption_key_id))
    .filter((area): area is PainAreaId => area !== null);
  await writeSecureActive(areas);
  return areas;
};

export const getActivePainAreaIds = async (userId: string): Promise<PainAreaId[]> =>
  syncPainSecureStore(userId);

export const getActivePainAreas = async (
  userId: string,
): Promise<
  { areaId: PainAreaId; clientId: string; reportedOn: string; evaluationPromptedAt: string | null }[]
> => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<PainRow>(
    `SELECT * FROM pain_areas
     WHERE user_id = ? AND cleared_on IS NULL AND deleted_at IS NULL
     ORDER BY reported_on ASC;`,
    [userId],
  );
  return rows
    .map((row) => {
      const areaId = decodeAreaLocal(row.area_ciphertext, row.encryption_key_id);
      if (!areaId) {
        return null;
      }
      return {
        areaId,
        clientId: row.client_id,
        reportedOn: row.reported_on,
        evaluationPromptedAt: row.evaluation_prompted_at,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);
};

export const reportPainArea = async (userId: string, areaId: PainAreaId): Promise<void> => {
  const active = await getActivePainAreas(userId);
  if (active.some((item) => item.areaId === areaId)) {
    return;
  }
  const db = await getDatabase();
  const now = isoNow();
  const today = now.slice(0, 10);
  const id = randomId();
  const clientId = Crypto.randomUUID();
  await db.runAsync(
    `INSERT INTO pain_areas (
      id, user_id, client_id, area_ciphertext, encryption_key_id,
      reported_on, cleared_on, evaluation_prompted_at, updated_at, created_at, deleted_at
    ) VALUES (?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?, NULL);`,
    [id, userId, clientId, encodeAreaLocal(areaId), LOCAL_KEY_ID, today, now, now],
  );
  await syncPainSecureStore(userId);
};

export const clearPainArea = async (userId: string, areaId: PainAreaId): Promise<void> => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<PainRow>(
    `SELECT * FROM pain_areas
     WHERE user_id = ? AND cleared_on IS NULL AND deleted_at IS NULL;`,
    [userId],
  );
  const now = isoNow();
  const today = now.slice(0, 10);
  for (const row of rows) {
    const decoded = decodeAreaLocal(row.area_ciphertext, row.encryption_key_id);
    if (decoded !== areaId) {
      continue;
    }
    await db.runAsync(
      "UPDATE pain_areas SET cleared_on = ?, updated_at = ? WHERE id = ?;",
      [today, now, row.id],
    );
  }
  await syncPainSecureStore(userId);
};

export const markPainEvaluationPrompted = async (userId: string, clientId: string): Promise<void> => {
  const db = await getDatabase();
  const now = isoNow();
  await db.runAsync(
    "UPDATE pain_areas SET evaluation_prompted_at = ?, updated_at = ? WHERE user_id = ? AND client_id = ?;",
    [now.slice(0, 10), now, userId, clientId],
  );
};

export const daysSinceReport = (reportedOn: string, todayIso: string): number => {
  const start = new Date(`${reportedOn}T12:00:00`);
  const end = new Date(`${todayIso}T12:00:00`);
  return Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
};

export const needsEvaluationPrompt = (
  reportedOn: string,
  evaluationPromptedAt: string | null,
  todayIso: string,
): boolean =>
  evaluationPromptedAt === null && daysSinceReport(reportedOn, todayIso) >= EVALUATION_DAYS;

const base64ToBytes = (value: string): Uint8Array => {
  if (typeof Buffer !== "undefined") {
    return new Uint8Array(Buffer.from(value, "base64"));
  }
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
};

export const collectPainAreasPush = async (
  userId: string,
): Promise<Record<string, unknown>[]> => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<PainRow>(
    "SELECT client_id, area_ciphertext, encryption_key_id, reported_on, cleared_on, evaluation_prompted_at, updated_at, deleted_at FROM pain_areas WHERE user_id = ?;",
    [userId],
  );
  return rows.map((row) => {
    const area = decodeAreaLocal(row.area_ciphertext, row.encryption_key_id);
    return {
      client_id: row.client_id,
      ...(area ? { area } : {}),
      reported_on: row.reported_on,
      cleared_on: row.cleared_on,
      evaluation_prompted_at: row.evaluation_prompted_at,
      updated_at: row.updated_at,
      deleted_at: row.deleted_at,
    };
  });
};

export const applyPainAreasPull = async (
  userId: string,
  records: Record<string, unknown>[],
): Promise<void> => {
  const db = await getDatabase();
  for (const record of records) {
    const clientId = String(record.client_id);
    const deletedAt = record.deleted_at ? String(record.deleted_at) : null;
    const existing = await db.getFirstAsync<{ id: string }>(
      "SELECT id FROM pain_areas WHERE user_id = ? AND client_id = ?;",
      [userId, clientId],
    );
    if (deletedAt && existing) {
      await db.runAsync(
        "UPDATE pain_areas SET deleted_at = ?, updated_at = ? WHERE id = ?;",
        [deletedAt, String(record.updated_at ?? isoNow()), existing.id],
      );
      continue;
    }
    if (deletedAt) {
      continue;
    }
    const ciphertextRaw = record.area_ciphertext;
    const keyId = String(record.encryption_key_id ?? LOCAL_KEY_ID);
    const blob =
      typeof ciphertextRaw === "string"
        ? base64ToBytes(ciphertextRaw)
        : encodeAreaLocal(String(record.area ?? "other") as PainAreaId);
    const now = isoNow();
    if (existing) {
      await db.runAsync(
        `UPDATE pain_areas SET area_ciphertext = ?, encryption_key_id = ?, reported_on = ?, cleared_on = ?,
         evaluation_prompted_at = ?, updated_at = ?, deleted_at = NULL WHERE id = ?;`,
        [
          blob,
          keyId,
          String(record.reported_on),
          record.cleared_on ? String(record.cleared_on) : null,
          record.evaluation_prompted_at ? String(record.evaluation_prompted_at) : null,
          String(record.updated_at ?? now),
          existing.id,
        ],
      );
      continue;
    }
    await db.runAsync(
      `INSERT INTO pain_areas (
        id, user_id, client_id, area_ciphertext, encryption_key_id,
        reported_on, cleared_on, evaluation_prompted_at, updated_at, created_at, deleted_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL);`,
      [
        randomId(),
        userId,
        clientId,
        blob,
        keyId,
        String(record.reported_on),
        record.cleared_on ? String(record.cleared_on) : null,
        record.evaluation_prompted_at ? String(record.evaluation_prompted_at) : null,
        String(record.updated_at ?? now),
        now,
      ],
    );
  }
  await syncPainSecureStore(userId);
};

export const wipePainAreas = async (): Promise<void> => {
  await SecureStore.deleteItemAsync(ACTIVE_KEY);
};
