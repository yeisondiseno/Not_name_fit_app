# Remediation Backlog — Frontend Security

**Date:** 2026-08-11  
**Update:** Sleep module review (SEC-FE-015–018) appended; Lineicons findings retained; SEC-FE-001 marked remediated based on current `config.ts`.

| ID | Severity | OWASP | Owner | Action | Status |
| -- | -------- | ----- | ----- | ------ | ------ |
| SEC-FE-001 | High | A02 | 12 | Enforce HTTPS for `API_BASE_URL` in production | **remediated** (guard in `front/src/api/config.ts`) |
| SEC-FE-002 | Medium | A05/A09 | 12 | Map sync errors to generic i18n strings | open (prior) |
| SEC-FE-003 | Medium | A07 | 12 + 14 | Implement server logout + call from `handleLogout` | open (prior) |
| SEC-FE-004 | Medium | A01/A02 | 12 | `queryClient.clear()` on logout | open (prior) |
| SEC-FE-005 | Medium | A09 | 12 | Sentry scrubbing / SDK | open (prior) |
| SEC-FE-006 | Medium | A08 | User/ops | Replace placeholder EAS project id before OTA | open (prior) |
| SEC-FE-007 | Medium | A06 | 12 | `pnpm audit fix` for tooling CVEs | open (prior) |
| SEC-FE-008 | Low | A09 | 12 | PostHog `sendDefaultPii: false` | open (prior) |
| SEC-FE-009 | Low | A04 | 12 | Validated submit path for profiling name | open (prior) |
| SEC-FE-010 | Low | A07 | 12 | Structured logging for push token sync failures | open (prior) |
| SEC-FE-011 | Medium | A06/A08 | 12 | Remove/override unused `meilisearch` from free-icons tree | **open** |
| SEC-FE-012 | Low | A06 | 12 | Deduplicate free-icons 0.0.1 vs 1.0.6 | **open** |
| SEC-FE-013 | Medium | a11y | 12 / 15 | `accessibilityState.checked` (or switch role) on profile toggles | **open** |
| SEC-FE-014 | Low | a11y | 12 | Remove duplicate profile Icon `accessibilityLabel` | **open** |
| SEC-FE-015 | Medium | A04/A02 | 12 | Generic local notification copy; avoid schedule on lock screen | **open** |
| SEC-FE-016 | Medium | A08 | 12 | Client pull LWW on `updated_at` for sleep logs incl. `saw_sunlight` | **open** |
| SEC-FE-017 | Low | A03 | 12 | Validate/clamp alarm intent hour, minute, label length | **open** |
| SEC-FE-018 | Low | A08 | 12 | Strict boolean parse for pulled `saw_sunlight` | **open** |

## Release Gate

- **Critical/High open from sleep module review:** none → **do not block** on sleep-module frontend
- **Critical/High open from Lineicons review:** none → **do not block** on this change
- **SEC-FE-001:** remediated in tree — re-verify in production EAS env
- Medium items (011, 013): fix before production preferred; not Critical/High blockers
