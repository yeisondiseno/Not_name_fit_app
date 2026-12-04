// Utils
import { apiRequest } from "@/api/client";
import { saveTokens } from "@/api/tokenStore";
import i18n from "@/i18n";

// Types
import type { AccountState } from "@/domain/types";

export type StartResponse = {
  status: "code_sent";
  dev_code?: string;
};

export type VerifyResponse = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
  account_state: AccountState;
  onboarding_step: number;
};

export const start = async (identifier: string): Promise<StartResponse> =>
  apiRequest("/auth/start", {
    method: "POST",
    auth: false,
    body: JSON.stringify({ identifier, locale: i18n.language }),
  });

export const verify = async (identifier: string, code: string): Promise<VerifyResponse> => {
  const data = await apiRequest<VerifyResponse>("/auth/verify", {
    method: "POST",
    auth: false,
    body: JSON.stringify({ identifier, code }),
  });
  await saveTokens(data.access_token, data.refresh_token);
  return data;
};

export const logoutRemote = async (): Promise<void> => {
  // Tokens cleared locally; account remains on server until DELETE /account
};
