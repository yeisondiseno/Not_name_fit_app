# Attack Surface Map — Frontend

**Date:** 2026-08-04

## Routes / Screens (React Navigation)

| Screen | Sensitive data | User input |
| ------ | -------------- | ---------- |
| Onboarding (auth) | identifier, OTP | identifier, verification code |
| Today / CheckIn | energy, mood, soreness | slider values |
| Profile | goal, sleep, reminders, push prefs | TextField, toggles, sliders |
| Coach | chat thread | free-text messages |
| Progressive profiling prompt | display name (local state only) | name TextField |

## Auth Flows

| Flow | Storage | Notes |
| ---- | ------- | ----- |
| Register / Login / Verify | `expo-secure-store` (`auth.access_token`, `auth.refresh_token`) | ✓ Not localStorage |
| Token refresh | POST `/auth/refresh` with refresh body | Retries once on 401 |
| Logout | `clearTokens()` + `deleteAllUsers()` + `clearSession()` | Server revocation **not implemented** (`logoutRemote` stub) |

## Client Storage

| Store | Contents | Risk |
| ----- | -------- | ---- |
| SecureStore | JWT access + refresh | Appropriate for mobile |
| SQLite | users, check-ins, recovery scores, sync_metadata | Cleared on logout via `deleteAllUsers` |
| Zustand (memory) | session, sync status, theme, locale | Sync `lastError` may hold API messages |
| TanStack Query | API response cache | **Not cleared on logout** |

## Network Integrations

| Integration | Env var | Auth |
| ----------- | ------- | ---- |
| REST API | `EXPO_PUBLIC_API_URL` | Bearer JWT |
| PostHog (stub) | `EXPO_PUBLIC_POSTHOG_KEY` | Not wired |
| Sentry (optional) | `EXPO_PUBLIC_SENTRY_DSN` | DSN is public by design |
| Expo Push | Expo project credentials | Token sent to `/notifications/preferences` |
| Expo OTA | `app.json` updates.url | Placeholder `YOUR_EAS_PROJECT_ID` |

## Third-Party / Native Modules

- `expo-notifications` — permission prompt, token generation
- `expo-updates` — OTA channel per `eas.json` (dev/preview/production)
- `expo-device` — physical device check before push registration
- No WebView, no external script tags (native app)

## Forms & Rendering

- No `dangerouslySetInnerHTML`, `innerHTML`, `eval`, or `WebView` in codebase
- Coach chat renders `message.content` via React Native `<Text>` (auto-escaped)
- Banner displays sync error strings from caught exceptions

## Analytics / Observability Events

| Event | Props | PII/health |
| ----- | ----- | ---------- |
| `checkin_completed` | none | ✓ Safe |
| `index_viewed` | `{ screen }` | ✓ Safe (hardcoded) |
| `beta_feedback_submitted` | `{ rating: low\|mid\|high }` | ✓ Safe |
| `profile_prompt_shown` | none | ✓ Safe |

## Environment Variables (client-exposed)

| Variable | Purpose | Secret? |
| -------- | ------- | ------- |
| `EXPO_PUBLIC_API_URL` | API base | Public config — must be HTTPS in prod |
| `EXPO_PUBLIC_POSTHOG_KEY` | Analytics | Public project key (OK) |
| `EXPO_PUBLIC_SENTRY_DSN` | Error tracking | Public DSN (OK) |
