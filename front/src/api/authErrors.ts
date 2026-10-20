// Utils
import { ApiError } from "@/api/client";

// Constants
const statusKey: Record<number, string> = {
  400: "errorIdentifierInvalid",
  404: "errorAccountNotFound",
  409: "errorAccountExists",
  422: "errorIdentifierInvalid",
  429: "errorTooManyAttempts",
};

/** True when the request never got a usable answer: no network, timeout, or server down. */
export const isUnreachable = (error: unknown): boolean =>
  !(error instanceof ApiError) || error.status >= 500;

/** Maps an auth failure to an onboarding i18n key, never to the raw server message. */
export const authErrorKey = (error: unknown, fallback = "errorGeneric"): string =>
  error instanceof ApiError ? (statusKey[error.status] ?? fallback) : "errorOffline";
