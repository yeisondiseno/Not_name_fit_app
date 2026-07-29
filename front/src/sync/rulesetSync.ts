// Utils
import { getDatabase } from "@/db/database";
import { fetchRuleset } from "@/api/profileApi";

const RULESET_CHECKSUM_KEY = "ruleset.checksum";

export const refreshRulesetIfNeeded = async (): Promise<void> => {
  try {
    const remote = await fetchRuleset();
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ value: string }>(
      "SELECT value FROM sync_metadata WHERE key = ?;",
      [RULESET_CHECKSUM_KEY],
    );
    if (row?.value === remote.checksum) {
      return;
    }
    await db.runAsync("INSERT OR REPLACE INTO sync_metadata (key, value) VALUES (?, ?);", [
      RULESET_CHECKSUM_KEY,
      remote.checksum,
    ]);
    // Bundled ruleset remains default offline; file cache + OTA in Phase 4.
  } catch {
    // Offline — keep bundled ruleset
  }
};
