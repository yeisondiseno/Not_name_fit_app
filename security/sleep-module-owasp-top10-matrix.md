# OWASP Top 10 Matrix — Sleep Module Frontend

**Date:** 2026-08-11  
**Scope:** Sleep module uncommitted changes

| ID | Risk | Result | Notes |
| -- | ---- | ------ | ----- |
| A01 | Broken Access Control | Pass | No new authz UI; sleep data scoped by `userId` in repos |
| A02 | Cryptographic Failures | Fail (Medium) | Lock-screen notification exposes schedule (SEC-FE-015) |
| A03 | Injection | Pass* | No DOM XSS; alarm label i18n-only today (SEC-FE-017 Low hardening) |
| A04 | Insecure Design | Fail (Medium) | Detailed health hints pushed to OS notification surface (SEC-FE-015) |
| A05 | Security Misconfiguration | Pass | No new debug flags |
| A06 | Vulnerable Components | Pass* | `expo-intent-launcher`, `expo-notifications` pinned; no new High CVEs verified (pnpm unavailable in audit env) |
| A07 | Auth Failures | N/A | Unchanged |
| A08 | Integrity Failures | Fail (Medium) | Client pull lacks LWW for `saw_sunlight` (SEC-FE-016) |
| A09 | Logging & Monitoring | Pass | No new sensitive logging |
| A10 | SSRF | Pass | No user-controlled fetch URLs |

\*Pass with Low hardening notes in audit-report.
