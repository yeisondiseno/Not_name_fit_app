// Libraries
import * as Crypto from "expo-crypto";

// Utils
import { getDatabase, isoNow, randomId } from "@/db/database";

// Types
import type { LocalTrainingPlan, PlanStatus } from "@/domain/types";

type PlanRow = {
  id: string;
  user_id: string;
  client_id: string;
  version: number;
  status: PlanStatus;
  template_version: string;
  generator_version: string;
  inputs_snapshot: string;
  inputs_hash: string;
  output_hash: string;
  mesocycle_weeks: number;
  starts_on: string;
  ends_on: string;
  updated_at: string;
  deleted_at: string | null;
};

const mapRow = (row: PlanRow): LocalTrainingPlan => ({
  id: row.id,
  userId: row.user_id,
  clientId: row.client_id,
  version: row.version,
  status: row.status,
  templateVersion: row.template_version,
  generatorVersion: row.generator_version,
  inputsSnapshot: row.inputs_snapshot,
  inputsHash: row.inputs_hash,
  outputHash: row.output_hash,
  mesocycleWeeks: row.mesocycle_weeks,
  startsOn: row.starts_on,
  endsOn: row.ends_on,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

export type TrainingPlanWrite = {
  clientId?: string;
  version: number;
  status: PlanStatus;
  templateVersion: string;
  generatorVersion: string;
  inputsSnapshot: string;
  inputsHash: string;
  outputHash: string;
  mesocycleWeeks: number;
  startsOn: string;
  endsOn: string;
};

export const supersedeActivePlans = async (userId: string): Promise<void> => {
  const db = await getDatabase();
  const now = isoNow();
  await db.runAsync(
    `UPDATE training_plans SET status = 'superseded', updated_at = ?
     WHERE user_id = ? AND status = 'active' AND deleted_at IS NULL;`,
    [now, userId],
  );
};

export const insertTrainingPlan = async (
  userId: string,
  write: TrainingPlanWrite,
): Promise<LocalTrainingPlan> => {
  const db = await getDatabase();
  const now = isoNow();
  const id = randomId();
  const clientId = write.clientId ?? Crypto.randomUUID();
  await db.runAsync(
    `INSERT INTO training_plans (
      id, user_id, client_id, version, status, template_version, generator_version,
      inputs_snapshot, inputs_hash, output_hash, mesocycle_weeks, starts_on, ends_on,
      updated_at, deleted_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL);`,
    [
      id,
      userId,
      clientId,
      write.version,
      write.status,
      write.templateVersion,
      write.generatorVersion,
      write.inputsSnapshot,
      write.inputsHash,
      write.outputHash,
      write.mesocycleWeeks,
      write.startsOn,
      write.endsOn,
      now,
    ],
  );
  const row = await db.getFirstAsync<PlanRow>("SELECT * FROM training_plans WHERE id = ?;", [id]);
  if (!row) {
    throw new Error("Training plan not found after insert");
  }
  return mapRow(row);
};

export const upsertTrainingPlanByClientId = async (
  userId: string,
  write: TrainingPlanWrite & { clientId: string; updatedAt: string; deletedAt: string | null },
): Promise<void> => {
  const db = await getDatabase();
  const existing = await db.getFirstAsync<PlanRow>(
    "SELECT * FROM training_plans WHERE user_id = ? AND client_id = ?;",
    [userId, write.clientId],
  );
  if (existing) {
    await db.runAsync(
      `UPDATE training_plans SET version = ?, status = ?, template_version = ?,
        generator_version = ?, inputs_snapshot = ?, inputs_hash = ?, output_hash = ?,
        mesocycle_weeks = ?, starts_on = ?, ends_on = ?, updated_at = ?, deleted_at = ?
       WHERE id = ?;`,
      [
        write.version,
        write.status,
        write.templateVersion,
        write.generatorVersion,
        write.inputsSnapshot,
        write.inputsHash,
        write.outputHash,
        write.mesocycleWeeks,
        write.startsOn,
        write.endsOn,
        write.updatedAt,
        write.deletedAt,
        existing.id,
      ],
    );
    return;
  }
  await insertTrainingPlan(userId, write);
};

export const getActivePlan = async (userId: string): Promise<LocalTrainingPlan | null> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<PlanRow>(
    `SELECT * FROM training_plans
     WHERE user_id = ? AND status = 'active' AND deleted_at IS NULL
     ORDER BY version DESC LIMIT 1;`,
    [userId],
  );
  return row ? mapRow(row) : null;
};

export const getAllTrainingPlans = async (userId: string): Promise<LocalTrainingPlan[]> => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<PlanRow>(
    "SELECT * FROM training_plans WHERE user_id = ? ORDER BY version DESC;",
    [userId],
  );
  return rows.map(mapRow);
};
