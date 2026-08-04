# Remediation Backlog — Frontend Security

**Date:** 2026-08-04

| ID | Severity | OWASP | Owner | Action | Status |
| -- | -------- | ----- | ----- | ------ | ------ |
| SEC-FE-001 | **High** | A02 | 12 | Enforce HTTPS for `API_BASE_URL` in production; fail fast on `http://` when `!__DEV__`; set EAS secret | **open** |
| SEC-FE-002 | Medium | A05/A09 | 12 | Map sync errors to generic i18n strings in `SyncLifecycle` | open |
| SEC-FE-003 | Medium | A07 | 12 + 14 | Implement server logout + call from `handleLogout` | open |
| SEC-FE-004 | Medium | A01/A02 | 12 | `queryClient.clear()` on logout | open |
| SEC-FE-005 | Medium | A09 | 12 | Fix `try:` syntax in sentry.ts; add `beforeSend` scrubbing; add `@sentry/react-native` dep | open |
| SEC-FE-006 | Medium | A08 | User/ops | Replace `YOUR_EAS_PROJECT_ID` in app.json before OTA release | open |
| SEC-FE-007 | Medium | A06 | 12 | Run `npm audit fix` in front/ | open |
| SEC-FE-008 | Low | A09 | 12 | PostHog: `sendDefaultPii: false` when wiring SDK | open |
| SEC-FE-009 | Low | A04 | 12 | Add validated submit path for profiling name | open |
| SEC-FE-010 | Low | A07 | 12 | Structured logging for push token sync failures (dev only) | open |

## Release Gate

- **Critical/High open:** SEC-FE-001 → **BLOCK production**
- **Dev/internal builds:** Proceed with documented HTTP risk on emulators only

## Risk Acceptance Template (if deferring SEC-FE-001)

| Field | Value |
| ----- | ----- |
| Finding | SEC-FE-001 |
| Owner | _name_ |
| Expiry | _date_ |
| Compensating control | VPN-only internal testing; no real user credentials |
