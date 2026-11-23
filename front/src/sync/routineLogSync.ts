// Utils
import { getDatabase } from "@/db/database";

type PullRecord = Record<string, unknown>;
const str = (value: unknown): string => String(value);
const num = (value: unknown): number => Number(value);
const optionalStr = (value: unknown): string | null =>
  value === null || value === undefined || value === "" ? null : String(value);

export const applyRoutineLogsPull = async (
  userId: string,
  payload: Record<string, unknown>,
): Promise<void> => {
  const db = await getDatabase();

  for (const record of (payload.walk_logs as PullRecord[]) ?? []) {
    const clientId = str(record.client_id);
    if (record.deleted_at) {
      await db.runAsync(
        "UPDATE walk_logs SET deleted_at = ?, updated_at = ? WHERE user_id = ? AND client_id = ?;",
        [str(record.deleted_at), str(record.updated_at), userId, clientId],
      );
      continue;
    }
    await db.runAsync(
      `INSERT INTO walk_logs (
        id, user_id, client_id, date, state, input_mode, minutes, steps, level_applied,
        plan_session_client_id, updated_at, server_updated_at, deleted_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
      ON CONFLICT(user_id, client_id) DO UPDATE SET
        date = excluded.date,
        state = excluded.state,
        input_mode = excluded.input_mode,
        minutes = excluded.minutes,
        steps = excluded.steps,
        level_applied = excluded.level_applied,
        plan_session_client_id = excluded.plan_session_client_id,
        updated_at = excluded.updated_at;`,
      [
        `${clientId}-walk`,
        userId,
        clientId,
        str(record.date),
        str(record.state),
        optionalStr(record.input_mode),
        record.minutes === null || record.minutes === undefined ? null : num(record.minutes),
        record.steps === null || record.steps === undefined ? null : num(record.steps),
        record.level_applied === null || record.level_applied === undefined
          ? null
          : num(record.level_applied),
        optionalStr(record.plan_session_client_id),
        str(record.updated_at),
        record.server_updated_at ? str(record.server_updated_at) : null,
      ],
    );
  }

  for (const record of (payload.complementary_logs as PullRecord[]) ?? []) {
    const clientId = str(record.client_id);
    if (record.deleted_at) {
      await db.runAsync(
        "UPDATE complementary_logs SET deleted_at = ?, updated_at = ? WHERE user_id = ? AND client_id = ?;",
        [str(record.deleted_at), str(record.updated_at), userId, clientId],
      );
      continue;
    }
    const items = JSON.stringify(record.items ?? []);
    await db.runAsync(
      `INSERT INTO complementary_logs (
        id, user_id, client_id, date, state, items_json, plan_session_client_id,
        updated_at, server_updated_at, deleted_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
      ON CONFLICT(user_id, client_id) DO UPDATE SET
        date = excluded.date,
        state = excluded.state,
        items_json = excluded.items_json,
        updated_at = excluded.updated_at;`,
      [
        `${clientId}-comp`,
        userId,
        clientId,
        str(record.date),
        str(record.state),
        items,
        optionalStr(record.plan_session_client_id),
        str(record.updated_at),
        record.server_updated_at ? str(record.server_updated_at) : null,
      ],
    );
  }

  for (const record of (payload.rest_logs as PullRecord[]) ?? []) {
    const clientId = str(record.client_id);
    if (record.deleted_at) {
      await db.runAsync(
        "UPDATE rest_logs SET deleted_at = ?, updated_at = ? WHERE user_id = ? AND client_id = ?;",
        [str(record.deleted_at), str(record.updated_at), userId, clientId],
      );
      continue;
    }
    await db.runAsync(
      `INSERT INTO rest_logs (id, user_id, client_id, date, updated_at, server_updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, NULL)
       ON CONFLICT(user_id, client_id) DO UPDATE SET date = excluded.date, updated_at = excluded.updated_at;`,
      [
        `${clientId}-rest`,
        userId,
        clientId,
        str(record.date),
        str(record.updated_at),
        record.server_updated_at ? str(record.server_updated_at) : null,
      ],
    );
  }
};