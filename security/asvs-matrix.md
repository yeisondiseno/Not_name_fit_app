# ASVS Level 2 Spot-Check — Frontend

**Date:** 2026-08-04  
**Standard:** OWASP ASVS 4.0 Level 2 (sample)

| ID | Requirement | Result | Evidence |
| -- | ----------- | ------ | -------- |
| V2.1.1 | Password/credential entry over protected channel | **Fail** | HTTP fallback in `config.ts` (SEC-FE-001) |
| V2.2.1 | Anti-automation (OTP) | **N/A** | Backend-controlled; client sends identifier + code |
| V3.2.1 | Session tokens not in localStorage | **Pass** | `expo-secure-store` in `tokenStore.ts` |
| V3.3.1 | Logout terminates session | **Fail** | Server revocation stub (SEC-FE-003) |
| V4.1.1 | Access control enforced server-side | **N/A** | Client-only review; API uses Bearer auth |
| V4.1.3 | UI does not expose unauthorized actions | **Pass** | No admin UI; screens gated by onboarding flag |
| V5.1.1 | Input validation on client | **Partial** | react-hook-form/zod elsewhere; profiling name unvalidated (incomplete) |
| V5.2.1 | Output encoding | **Pass** | RN Text components |
| V7.4.1 | Error messages generic to user | **Fail** | Sync banner shows raw `error.message` (SEC-FE-002) |
| V8.2.1 | Sensitive data cleared on session end | **Partial** | SQLite + SecureStore cleared; Query cache not (SEC-FE-004) |
| V8.3.4 | Sensitive data excluded from logs/analytics | **Partial** | Analytics typed safe; Sentry scrubbing incomplete (SEC-FE-005) |
| V13.2.1 | No secrets in client env | **Pass** | Only public URLs/DSN/PostHog key |
| V14.2.1 | Dependency vulnerability management | **Partial** | npm audit findings open (SEC-FE-007) |
| V14.4.1 | HTTP security headers | **N/A** | Native mobile app (no browser document) |

**Summary:** 4 Pass · 4 Partial · 3 Fail · 2 N/A
