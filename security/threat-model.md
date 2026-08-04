# Threat Model — Frontend Security Audit

**Date:** 2026-08-04  
**Agent:** 16 (Frontend Security)  
**Scope:** Uncommitted + recently added frontend changes (observability, notifications, analytics, profiling UI)

## Engagement

| Field | Value |
| ----- | ----- |
| Target | `front/` — Expo SDK 57 / React Native 0.86 mobile app |
| Stack | React 19, React Navigation, TanStack Query, Zustand, expo-secure-store, expo-notifications, expo-updates |
| Data classes | Auth tokens (JWT), health metrics (check-in scores, recovery index), push tokens, profile PII (identifier, display name), coach chat content |
| Conformance | OWASP ASVS 4.0 Level 2 + OWASP Top 10 2021 (client-relevant) |
| Assumptions | Static code review only; no staging DAST; test accounts not provided |

## Trust Boundaries

```
┌─────────────────────────────────────────────────────────────┐
│  Mobile device (React Native)                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │ SecureStore  │  │ SQLite (local│  │ Expo push token  │  │
│  │ JWT tokens   │  │ health data) │  │ registration     │  │
│  └──────┬───────┘  └──────┬───────┘  └────────┬─────────┘  │
│         │                 │                    │            │
│         └─────────────────┼────────────────────┘            │
│                           │ HTTPS (expected) / HTTP (dev)   │
└───────────────────────────┼─────────────────────────────────┘
                            ▼
                   FastAPI backend (`/api/v1`)
                            │
                   PostHog / Sentry (optional, client-initiated)
```

## Threat Actors

| Actor | Capability | Primary goals |
| ----- | ---------- | ------------- |
| Network attacker | MITM on cleartext HTTP | Steal JWT, push token, health payloads |
| Malicious push sender | Compromised backend or Expo project | Display deceptive notification content |
| Local attacker | Physical/device access | Read SecureStore (harder) or SQLite |
| XSS injector | Stored/reflected content in coach chat | Limited in RN (no DOM); message display via `<Text>` |

## In-Scope Changes

- `front/src/notifications/push.ts` — Expo push token registration
- `front/src/analytics/index.ts` — event tracking stub
- `front/src/observability/sentry.ts` — optional Sentry init
- `front/src/components/ProgressiveProfilingPrompt.tsx`, `BetaFeedbackCard.tsx`
- `front/src/AppProviders.tsx` — SyncLifecycle mount fix
- `front/app/today/CheckInScreen.tsx` — analytics hook
- `front/eas.json`, `front/app.json` — EAS/OTA/notifications config
- `front/src/hooks/useSyncLifecycle.ts` — push registration on sync

## Out of Scope

- Backend notification scheduler, logging middleware (Agent 17)
- `scripts/security-smoke.sh`, k6 smoke tests
- Runtime penetration testing / OWASP ZAP

## Release Gate

**BLOCK production release** until SEC-FE-001 (HTTPS enforcement) is remediated or formally accepted with expiry.
