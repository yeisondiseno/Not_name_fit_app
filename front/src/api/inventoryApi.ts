// Utils
import { apiRequest } from "@/api/client";

import type { InventoryDoc } from "@/inventory/types";

export type InventoryResponse = {
  place: "gym" | "home";
  package: "full_gym" | null;
  items: InventoryDoc;
  revision: number;
  hash: string;
  weights_known: boolean;
  requires_regeneration: boolean;
  feasibility?: {
    offered_days: number[];
    low_stimulus: boolean;
    reason_keys: string[];
  };
};

export const fetchEquipmentInventory = async (): Promise<InventoryResponse> =>
  apiRequest("/equipment-inventory");

export const putEquipmentInventory = async (body: {
  client_id: string;
  base_revision: number;
  place: "gym" | "home";
  package?: "full_gym";
  items?: InventoryDoc;
}): Promise<InventoryResponse> =>
  apiRequest("/equipment-inventory", {
    method: "PUT",
    body: JSON.stringify(body),
  });