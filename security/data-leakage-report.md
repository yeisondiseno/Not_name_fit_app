# Data Leakage Report — Frontend

**Date:** 2026-08-04

## Storage Inspection

| Location | Data | Tokens/PII? | Verdict |
| -------- | ---- | ----------- | ------- |
| SecureStore `auth.access_token` | JWT | Yes | ✓ Appropriate store |
| SecureStore `auth.refresh_token` | JWT | Yes | ✓ Appropriate store |
| SQLite `users` | identifier, profile | PII | Cleared on logout |
| SQLite `daily_checkins` | energy, mood, soreness | Health | Cleared on logout |
| SQLite `sync_metadata` | dismiss flags, feedback rating | Low sensitivity | Not cleared on logout* |
| Zustand session | userId, identifier | PII | Cleared via `clearSession()` |
| Zustand sync | `lastError` | May leak API text | ⚠ SEC-FE-002 |
| TanStack Query | API responses | Profile, coach | ⚠ SEC-FE-004 |

\*Beta feedback and profiling dismiss keys remain after logout — low risk (no health metrics).

## Network / Transit

| Channel | Protection | Finding |
| ------- | ---------- | ------- |
| REST API | TLS expected | **Fail** if HTTP — SEC-FE-001 |
| Push token PUT | Same as API | Inherits SEC-FE-001 |
| PostHog | Not active | Stub only |
| Sentry | Not active | Syntax error in uncommitted diff |

## Analytics Payload Review

| Event | Fields sent | Health/PII |
| ----- | ----------- | ---------- |
| `checkin_completed` | none | ✓ None |
| `index_viewed` | `screen: string` | ✓ Hardcoded route names |
| `beta_feedback_submitted` | `rating: enum` | ✓ None |
| `profile_prompt_shown` | none | ✓ None |
| `coach_message_sent` | (defined, not traced in diff) | Verify when wired |

**Comment in code:** `analytics/index.ts:13` — "no PII or health values" — **currently honored**.

## Environment / Bundle

| Variable | In bundle? | Secret? |
| -------- | ---------- | ------- |
| `EXPO_PUBLIC_API_URL` | Yes | Public config |
| `EXPO_PUBLIC_POSTHOG_KEY` | Yes | Public project key |
| `EXPO_PUBLIC_SENTRY_DSN` | Yes | Public DSN |

No `NEXT_PUBLIC_*` secrets or misnamed secret vars found.

## UI Error Surfaces

| Component | Source | Leakage risk |
| --------- | ------ | ------------ |
| SyncLifecycle Banner | `error.message` from sync | Medium |
| CoachChat | Generic i18n only | Low ✓ |
| Profile save catch | Swallowed | Low ✓ |

## Clipboard / Share / Deep Links

No clipboard or share API usage found in changed files. No tokens in URL params observed.

## Recommendations (priority)

1. **HTTPS-only API** in production builds (SEC-FE-001)
2. Generic sync error messages (SEC-FE-002)
3. Clear React Query on logout (SEC-FE-004)
4. Sentry `beforeSend` scrubber before enabling SDK (SEC-FE-005)
