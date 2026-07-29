// Utils
import { getDatabase, isoNow, randomId } from "@/db/database";

// Types
import type { LocalRecoveryScore } from "@/domain/types";
import type { ScoreOutput } from "@/recovery/types";

type ScoreRow = {
  id: string;
  user_id: string;
  date: string;
  value: number;
  band: "green" | "yellow" | "red";
  confidence: "high" | "medium" | "low";
  factors_json: string;
  ruleset_version: string;
  computed_at: string;
};

const mapRow = (row: ScoreRow): LocalRecoveryScore => ({
  id: row.id,
  userId: row.user_id,
  date: row.date,
  value: row.value,
  band: row.band,
  confidence: row.confidence,
  factorsJson: row.factors_json,
  rulesetVersion: row.ruleset_version,
  computedAt: row.computed_at,
});

export const upsertRecoveryScore = async (
  userId: string,
  date: string,
  score: ScoreOutput,
): Promise<LocalRecoveryScore> => {
  const db = await getDatabase();
  const existing = await db.getFirstAsync<ScoreRow>(
    "SELECT * FROM recovery_scores WHERE user_id = ? AND date = ?;",
    [userId, date],
  );
  const now = isoNow();
  const id = existing?.id ?? randomId();

  if (existing) {
    await db.runAsync(
      `UPDATE recovery_scores SET
        value = ?, band = ?, confidence = ?, factors_json = ?,
        ruleset_version = ?, computed_at = ?
      WHERE id = ?;`,
      [
        score.value,
        score.band,
        score.confidence,
        JSON.stringify(score.factors),
        score.ruleset_version,
        now,
        id,
      ],
    );
  } else {
    await db.runAsync(
      `INSERT INTO recovery_scores (
        id, user_id, date, value, band, confidence, factors_json, ruleset_version, computed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        id,
        userId,
        date,
        score.value,
        score.band,
        score.confidence,
        JSON.stringify(score.factors),
        score.ruleset_version,
        now,
      ],
    );
  }

  const row = await db.getFirstAsync<ScoreRow>("SELECT * FROM recovery_scores WHERE id = ?;", [id]);
  if (!row) {
    throw new Error("Recovery score not found after upsert");
  }
  return mapRow(row);
};

export const getRecoveryScore = async (
  userId: string,
  date: string,
): Promise<LocalRecoveryScore | null> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<ScoreRow>(
    "SELECT * FROM recovery_scores WHERE user_id = ? AND date = ?;",
    [userId, date],
  );
  return row ? mapRow(row) : null;
};

export const getRecoveryScoresRange = async (
  userId: string,
  from: string,
  to: string,
): Promise<LocalRecoveryScore[]> => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<ScoreRow>(
    `SELECT * FROM recovery_scores
     WHERE user_id = ? AND date >= ? AND date <= ?
     ORDER BY date ASC;`,
    [userId, from, to],
  );
  return rows.map(mapRow);
};
