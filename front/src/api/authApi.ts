// Utils
import { apiRequest } from "@/api/client";
import { saveTokens } from "@/api/tokenStore";

export const register = async (identifier: string): Promise<{ user_id: string; dev_code?: string }> =>
  apiRequest("/auth/register", {
    method: "POST",
    auth: false,
    body: JSON.stringify({ identifier }),
  });

export const login = async (identifier: string): Promise<{ user_id: string; dev_code?: string }> =>
  apiRequest("/auth/login", {
    method: "POST",
    auth: false,
    body: JSON.stringify({ identifier }),
  });

export const verify = async (
  identifier: string,
  code: string,
  purpose: "register" | "login" = "register",
): Promise<void> => {
  const data = await apiRequest<{
    access_token: string;
    refresh_token: string;
  }>("/auth/verify", {
    method: "POST",
    auth: false,
    body: JSON.stringify({ identifier, code, purpose }),
  });
  await saveTokens(data.access_token, data.refresh_token);
};

export const logoutRemote = async (): Promise<void> => {
  // Tokens cleared locally; account remains on server until DELETE /account
};
