/** Mirrors `equipment_inventory.v1` (TRD §6.10.1). */

export type WeightEntry = { v: number; u: "kg" | "lb" };

export type InventoryDoc = {
  schema: "equipment_inventory.v1";
  bodyweight: boolean;
  bands: Array<"light" | "medium" | "heavy">;
  dumbbells: { weights: WeightEntry[]; pairs: boolean } | null;
  kettlebells: WeightEntry[] | null;
  barbell: { bar: WeightEntry; plates: WeightEntry[] } | null;
  bench: boolean;
  pull_up_bar: boolean;
  chair_or_step: boolean;
  sturdy_table: boolean;
};

export const emptyHomeInventory = (): InventoryDoc => ({
  schema: "equipment_inventory.v1",
  bodyweight: true,
  bands: [],
  dumbbells: null,
  kettlebells: null,
  barbell: null,
  bench: false,
  pull_up_bar: false,
  chair_or_step: false,
  sturdy_table: false,
});