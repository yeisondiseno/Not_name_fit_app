# Remediation Backlog — Frontend Security

**Date:** 2026-08-11  
**Update:** Lineicons review findings appended; SEC-FE-001 marked remediated based on current `config.ts`.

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

## Release Gate

- **Critical/High open from Lineicons review:** none → **do not block** on this change
- **SEC-FE-001:** remediated in tree — re-verify in production EAS env
- Medium items (011, 013): fix before production preferred; not Critical/High blockers

### Slice 1 v3 client (2026-11-16)

| ID | Severity | OWASP | Owner | Action | Status |
| -- | -------- | ----- | ----- | ------ | ------ |
| SEC-FE-V3-001 | **Critical** | A02/A04 | 12 | Strip `birth_date` from outbox SQLite; in-memory-only API transmit | **remediated** (`outboxPayload.ts`, `pendingBirthDate.ts` in-memory only) |
| SEC-FE-V3-002 | **High** | A04/A02 | 12 | Wipe outbox (or block enqueue) on age-gate `blocked` | **remediated** (`wipeOnBlock.ts`, `persistOnboardingWrite` blocked guard) |
| SEC-FE-V3-003 | **High** | A02 | 12 | (Merged fix with -001) No DOB in outbox while offline/pending | **remediated** (same as -001) |
| SEC-FE-V3-M01 | Medium | A09 | 12 | Emit `consent_accepted` per analytics v3 spec | **remediated** (`ConsentScreen.tsx`) |
| SEC-FE-V3-M02 | Medium | A09 | 12 | PostHog `flow_version` from server onboarding state | **remediated** (`posthog.ts`, `reconcile.ts`) |
| SEC-FE-V3-M03 | Medium | A04 | 12 | Consent under-18 syncs `age_confirmed: false` to server | **remediated** (`ConsentScreen.tsx` direct `postConsent`) |
| SEC-FE-V3-L01 | Low | — | 12 | Blocked-path regression test for `persistOnboardingWrite` | **remediated** (`useOnboardingState.test.ts`) |

**Slice 1 v3 gate:** Agent 16 re-audit **PASS** (2026-11-16); residual Medium/Low from re-audit closed in tree.

### Slice 2 v3 client (2026-11-16)

| ID | Severity | OWASP | Owner | Action | Status |
| -- | -------- | ----- | ----- | ------ | ------ |
| SEC-FE-S2-001 | **High** | A04 | 12 | PAR-Q gate regardless of `training_setup_step` | **remediated** (`gates.ts`) |
| SEC-FE-S2-002 | **High** | A01 | 12 | Limited users cannot complete as full `active` without screening | **remediated** (`TrainingSetupRevealScreen.tsx`) |
| SEC-FE-S2-003 | Medium | A04 | 12 | Per-step Zod allowlist for `setup_step.values` | open |
| SEC-FE-S2-004 | Medium | A04 | 12 | Recursive forbidden-key scan on outbox payloads | open |

**Slice 2 v3 gate:** Agent 16 **CONDITIONAL PASS** — no open Critical/High (`security/slice-2-v3-frontend-audit-report.md`).
