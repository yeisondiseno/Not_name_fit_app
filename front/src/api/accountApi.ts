// Utils
import { apiRequest } from "@/api/client";

export const exportAccount = async (): Promise<unknown> => apiRequest("/account/export");

export const deleteAccount = async (): Promise<{ status: string }> =>
  apiRequest("/account", { method: "DELETE" });
