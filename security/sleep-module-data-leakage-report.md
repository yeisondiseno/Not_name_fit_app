# Data Leakage Report — Sleep Module

**Date:** 2026-08-11

## Checklist (sleep module diff)

| Check | Result |
| ----- | ------ |
| New secrets / `EXPO_PUBLIC_*` | None |
| Tokens in notification code | None |
| Alarm intent label source | Static i18n (not user identifier) |
| Notification lock-screen content | **Fail (Medium)** — SEC-FE-015: bedtime time + target hours in body |
| SQLite sleep logs at rest | Local device store (expected offline-first); unchanged risk profile |
| Sync push over-fetch | `saw_sunlight` boolean only; proportional to sleep log |
| Analytics/Sentry changes | None in this diff |

## Notification content matrix

| Field | Bedtime fallback | Wake fallback | Visible when locked? |
| ----- | ---------------- | ------------- | -------------------- |
| title | i18n `setBedtimeAlarm` | i18n `setWakeAlarm` | Typically yes |
| body | `Suggested bedtime: HH:MM` | `Target: N h` | Typically yes |

## Verdict

One **Medium** leakage finding (SEC-FE-015). No Critical/High data exfiltration paths introduced.
