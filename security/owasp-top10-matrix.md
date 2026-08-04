# OWASP Top 10 Matrix — Frontend

**Date:** 2026-08-04  
**App:** Expo React Native (Not_name_fit_app)

| ID | Category | Result | Notes |
| -- | -------- | ------ | ----- |
| A01 | Broken Access Control | **Partial Pass** | Client route guards via session store; logout clears local data but not server tokens (SEC-FE-003); Query cache persists (SEC-FE-004) |
| A02 | Cryptographic Failures | **Fail** | HTTP default/fallback for API (SEC-FE-001); SecureStore used correctly for tokens |
| A03 | Injection (XSS) | **Pass** | No `dangerouslySetInnerHTML`/WebView; RN Text auto-escapes coach content |
| A04 | Insecure Design | **Partial Pass** | Client-side validation only for forms; profiling prompt incomplete (SEC-FE-009) |
| A05 | Security Misconfiguration | **Partial Pass** | Verbose sync errors to UI (SEC-FE-002); OTA placeholder (SEC-FE-006); no CSP (N/A native) |
| A06 | Vulnerable Components | **Partial Pass** | Dev-time brace-expansion CVE (SEC-FE-007); runtime deps current Expo 57 |
| A07 | Auth Failures | **Partial Pass** | SecureStore ✓; no server logout (SEC-FE-003); push token catch silent (SEC-FE-010) |
| A08 | Integrity Failures | **Partial Pass** | expo-updates not configured (SEC-FE-006); no external CDN scripts |
| A09 | Logging & Monitoring | **Partial Pass** | Analytics avoids health PII ✓; Sentry scrubbing incomplete (SEC-FE-005); sync errors leak (SEC-FE-002) |
| A10 | SSRF | **Pass** | No user-controlled fetch URLs; API base from env only |

**Overall:** 3 Pass · 7 Partial Pass · 1 Fail

**Blocking category:** A02 (High finding SEC-FE-001)
