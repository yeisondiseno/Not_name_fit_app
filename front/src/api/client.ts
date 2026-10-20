// Utils
import { API_BASE_URL, API_PREFIX } from "@/api/config";
import { clearTokens, getAccessToken, getRefreshToken, saveTokens } from "@/api/tokenStore";

export type ApiErrorBody = {
  detail?: string | { code?: string; message?: string };
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type RequestOptions = RequestInit & {
  auth?: boolean;
  retry?: boolean;
  /** Abort after this many ms so an unreachable host fails fast instead of hanging. */
  timeoutMs?: number;
};

// Constants
const DEFAULT_TIMEOUT_MS = 10_000;

const fetchWithTimeout = async (
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> => {
  if (init.signal) {
    return fetch(url, init);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
};

const parseError = async (response: Response): Promise<string> => {
  try {
    const body = (await response.json()) as ApiErrorBody;
    if (typeof body.detail === "string") {
      return body.detail;
    }
    if (body.detail && typeof body.detail === "object" && body.detail.message) {
      return body.detail.message;
    }
  } catch {
    // ignore
  }
  return response.statusText || "Request failed";
};

const refreshAccessToken = async (): Promise<string | null> => {
  const refresh = await getRefreshToken();
  if (!refresh) {
    return null;
  }
  const response = await fetchWithTimeout(
    `${API_BASE_URL}${API_PREFIX}/auth/refresh`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refresh }),
    },
    DEFAULT_TIMEOUT_MS,
  );
  if (!response.ok) {
    await clearTokens();
    return null;
  }
  const data = (await response.json()) as {
    access_token: string;
    refresh_token: string;
  };
  await saveTokens(data.access_token, data.refresh_token);
  return data.access_token;
};

export const apiRequest = async <T>(path: string, options: RequestOptions = {}): Promise<T> => {
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (options.auth !== false) {
    const token = await getAccessToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const { timeoutMs = DEFAULT_TIMEOUT_MS, ...init } = options;
  const response = await fetchWithTimeout(
    `${API_BASE_URL}${API_PREFIX}${path}`,
    { ...init, headers },
    timeoutMs,
  );

  if (response.status === 401 && options.auth !== false && options.retry !== false) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return apiRequest<T>(path, { ...options, retry: false });
    }
  }

  if (!response.ok) {
    throw new ApiError(await parseError(response), response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
};
