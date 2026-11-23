import { getDatabase, isoNow } from "@/db/database";
import type { GuidedSessionState } from "@/training/sessionTypes";

type DraftRow = {
  user_id: string;
  plan_session_client_id: string;
  workout_log_client_id: string | null;
  logical_date: string;
  draft_json: string;
  started_at: string;
  updated_at: string;
};

export const saveSessionDraft = async (
  userId: string,
  state: GuidedSessionState,
  startedAt: string,
): Promise<void> => {
  const db = await getDatabase();
  const now = isoNow();
  await db.runAsync(
    `INSERT INTO session_drafts (
      user_id, plan_session_client_id, workout_log_client_id, logical_date,
      draft_json, started_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id, plan_session_client_id) DO UPDATE SET
      workout_log_client_id = excluded.workout_log_client_id,
      logical_date = excluded.logical_date,
      draft_json = excluded.draft_json,
      started_at = excluded.started_at,
      updated_at = excluded.updated_at;`,
    [
      userId,
      state.planSessionClientId,
      state.workoutLogClientId || null,
      state.logicalDate,
      JSON.stringify(state),
      startedAt,
      now,
    ],
  );
};

export type SessionDraftBundle = {
  state: GuidedSessionState;
  startedAt: string;
};

export const loadSessionDraft = async (
  userId: string,
  planSessionClientId: string,
): Promise<SessionDraftBundle | null> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<DraftRow>(
    `SELECT * FROM session_drafts WHERE user_id = ? AND plan_session_client_id = ?;`,
    [userId, planSessionClientId],
  );
  if (!row) {
    return null;
  }
  return {
    state: JSON.parse(row.draft_json) as GuidedSessionState,
    startedAt: row.started_at,
  };
};

export const deleteSessionDraft = async (
  userId: string,
  planSessionClientId: string,
): Promise<void> => {
  const db = await getDatabase();
  await db.runAsync(
    `DELETE FROM session_drafts WHERE user_id = ? AND plan_session_client_id = ?;`,
    [userId, planSessionClientId],
  );
};

export const listSessionDrafts = async (userId: string): Promise<GuidedSessionState[]> => {
  const db = await getDatabase();
  const rows = await db.getAllAsync<DraftRow>(
    `SELECT draft_json FROM session_drafts WHERE user_id = ? ORDER BY updated_at DESC;`,
    [userId],
  );
  return rows.map((row) => JSON.parse(row.draft_json) as GuidedSessionState);
};