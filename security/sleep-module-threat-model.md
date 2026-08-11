# Threat Model — Sleep Module Frontend Extension

**Date:** 2026-08-11  
**Agent:** 16 (Frontend Security)  
**Scope:** Uncommitted sleep-module changes under `front/` (alarms, reminders, sync, night mode)

## Engagement

| Field | Value |
| ----- | ----- |
| Target | `front/src/notifications/*`, `front/app/sleep/*`, `front/src/sync/engine.ts`, repositories, theme/hooks |
| Stack | Expo SDK 57, React Native 0.86, `expo-intent-launcher`, `expo-notifications`, SQLite offline store |
| Data classes | Sleep logs (hours, quality, `saw_sunlight`), wake/bedtime schedule, notification prefs |
| Conformance | OWASP ASVS 4.0 Level 2 + OWASP Top 10 2021 (mobile/client-relevant) |
| Assumptions | Static code review; no instrumented Android DAST; backend sync validation reviewed at reference level only |

## Trust Boundaries

```
User profile (SQLite) ──► SleepScreen / useNightModeActive
                       ──► openSetAlarmIntent (Android SET_ALARM extras)
                       ──► scheduleLocalSleepReminder (expo-notifications content)
                       ──► collectPushPayload / applyPullPayload (sync API)
Server pull payload ────► applyPullPayload (trusted after TLS + JWT; no client LWW)
Lock screen / Clock app ◄── notification title/body, alarm MESSAGE extra
```

## Threat Actors

| Actor | Capability | Goals relevant to this diff |
| ----- | ---------- | --------------------------- |
| Shoulder surfer | View lock-screen notification preview | Learn sleep schedule / targets |
| Malicious future caller | Pass user string into `openSetAlarmIntent(label)` | Inject misleading alarm label in Clock UI |
| Sync adversary (server compromise / stale pull) | Alter `sleep_logs` pull records | Overwrite local `saw_sunlight` and recovery inputs |
| Local user | Edit SQLite or patch app | Forge sleep data (expected offline-first; server must enforce) |

## In-Scope Changes

- `front/src/notifications/alarms.ts` — Android intents (SET_ALARM, DND settings)
- `front/src/notifications/sleepReminders.ts` — local scheduled notifications
- `front/app/sleep/SleepScreen.tsx` — alarm buttons, DND sheet, sleep log
- `front/src/sync/engine.ts` — `saw_sunlight` in push/pull
- `front/src/repositories/userRepository.ts`, `sleepRepository.ts`
- `front/src/hooks/useNightModeActive.ts`, `front/src/ui/theme/*`

## Out of Scope

- Backend Agent 17 full re-audit (reference: server LWW on `client_id` only)
- Push notification server content (backend scheduler)
- Pre-existing sync backlog (SEC-FE-002+)

## Residual Assumptions

- Production builds use HTTPS API (`SEC-FE-001` remediated)
- Alarm `label` call sites remain i18n-only until API is reused
- Lock-screen notification privacy follows OS defaults (no app-level redaction configured)
