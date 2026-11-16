// Utils
import { getDatabase, isoNow } from "@/db/database";

import type { InventoryDoc } from "@/inventory/types";

export type LocalInventory = {
  userId: string;
  place: "gym" | "home";
  package: "full_gym" | null;
  items: InventoryDoc;
  revision: number;
  hash: string | null;
  weightsKnown: boolean;
  updatedAt: string;
};

type Row = {
  user_id: string;
  place: "gym" | "home";
  package: string | null;
  items_json: string;
  revision: number;
  hash: string | null;
  weights_known: number;
  updated_at: string;
};

const mapRow = (row: Row): LocalInventory => ({
  userId: row.user_id,
  place: row.place,
  package: row.package === "full_gym" ? "full_gym" : null,
  items: JSON.parse(row.items_json) as InventoryDoc,
  revision: row.revision,
  hash: row.hash,
  weightsKnown: row.weights_known === 1,
  updatedAt: row.updated_at,
});

export const getLocalInventory = async (userId: string): Promise<LocalInventory | null> => {
  const db = await getDatabase();
  const row = await db.getFirstAsync<Row>(
    "SELECT * FROM equipment_inventory WHERE user_id = ?;",
    [userId],
  );
  return row ? mapRow(row) : null;
};

export const upsertLocalInventory = async (
  userId: string,
  patch: Omit<LocalInventory, "userId" | "updatedAt">,
): Promise<void> => {
  const db = await getDatabase();
  const now = isoNow();
  await db.runAsync(
    `INSERT INTO equipment_inventory (
      user_id, place, package, items_json, revision, hash, weights_known, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      place = excluded.place,
      package = excluded.package,
      items_json = excluded.items_json,
      revision = excluded.revision,
      hash = excluded.hash,
      weights_known = excluded.weights_known,
      updated_at = excluded.updated_at;`,
    [
      userId,
      patch.place,
      patch.package,
      JSON.stringify(patch.items),
      patch.revision,
      patch.hash,
      patch.weightsKnown ? 1 : 0,
      now,
    ],
  );
};