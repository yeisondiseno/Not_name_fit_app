# Attack Surface — Sleep Module Frontend

**Date:** 2026-08-11  
**Agent:** 16

## New integrations

| Integration | Package | User/data input | OS surface |
| ----------- | ------- | --------------- | ---------- |
| Android alarm intent | `expo-intent-launcher@57.0.1` | `hour`, `minute`, `label` extras | Clock app (`SET_ALARM`, `SKIP_UI: false`) |
| DND settings intent | `expo-intent-launcher` | None (hardcoded action) | System notification policy settings |
| Local sleep reminders | `expo-notifications@57.0.10` | `title`, `body`, daily trigger | Lock screen, notification shade |

## UI / data flows

| Surface | File | Inputs | Sink |
| ------- | ---- | ------ | ---- |
| Set bedtime/wake alarm | `SleepScreen.tsx` | Profile wake time, computed bedtime | `openSetAlarmIntent` / `syncSleepReminderFallback` |
| DND sheet | `SleepScreen.tsx` | Button tap | `openDndSettingsIntent` |
| Sleep log form | `SleepLogForm.tsx` | hours, quality, sawSunlight | SQLite → sync push |
| Night mode palette | `ThemeProvider.tsx` | Schedule from SQLite | UI colors only |
| Sync pull | `engine.ts` | Server JSON `sleep_logs[].saw_sunlight` | SQLite overwrite |

## Dangerous sinks reviewed

| Sink | Present? | Notes |
| ---- | -------- | ----- |
| `openSetAlarmIntent` MESSAGE extra | Yes | Currently i18n static label; API accepts arbitrary string |
| Notification `content.title/body` | Yes | Body includes schedule (`recommendedBedtimeHint`, `baselineHint`) |
| `applyPullPayload` sleep upsert | Yes | No client `updated_at` comparison before overwrite |
| `dangerouslySetInnerHTML` / WebView | No | — |
| New client secrets / `EXPO_PUBLIC_*` | No | — |

## Intent actions (allowlist)

| Action | Source | User-controlled? |
| ------ | ------ | ---------------- |
| `android.intent.action.SET_ALARM` | `alarms.ts:19` | Extras partially derived from profile time strings |
| `android.settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS` | `alarms.ts:36` | No |
