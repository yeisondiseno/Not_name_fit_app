// Utils
import { getDatabase } from "@/db/database";

const CURSOR_KEY = "sync.cursor";

export const getSyncCursor = async (): Promise<string | null> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ value: string }>(
    "SELECT value FROM sync_metadata WHERE key = ?;",
    [CURSOR_KEY],
  );
  return row?.value ?? null;
};

export const getSyncMetadata = async (key: string): Promise<string | null> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ value: string }>(
    "SELECT value FROM sync_metadata WHERE key = ?;",
    [key],
  );
  return row?.value ?? null;
};

export const setSyncMetadata = async (key: string, value: string): Promise<void> => {
  const db = await getDatabase();
  await db.runAsync("INSERT OR REPLACE INTO sync_metadata (key, value) VALUES (?, ?);", [
    key,
    value,
  ]);
};

export const setSyncCursor = async (cursor: string): Promise<void> => {
  await setSyncMetadata(CURSOR_KEY, cursor);
};
