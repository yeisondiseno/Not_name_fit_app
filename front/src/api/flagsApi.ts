// Utils
import { apiRequest } from "@/api/client";

// Types
import type { FlagMap } from "@/flags/defaults";

export type FlagsResponse = {
  version: string;
  flags: FlagMap;
};

export const fetchFlags = async (): Promise<FlagsResponse> =>
  apiRequest("/config/flags", { auth: false });
