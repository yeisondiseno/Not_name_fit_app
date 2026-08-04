# Frontend Security Audit Report

**Date:** 2026-08-04  
**Auditor:** Agent 16 (Frontend Security)  
**Diff reviewed:** Uncommitted changes + referenced feature files  
**Gate:** **BLOCK production release** — 1 High finding open (SEC-FE-001)

---

## Executive Summary

The new observability, push notification, and analytics code follows several good practices: JWT storage in `expo-secure-store`, analytics events typed without health values, and React Native text rendering without HTML injection vectors. No Critical XSS or token-in-localStorage issues were found.

**Production is blocked** because the API client defaults to cleartext HTTP when `EXPO_PUBLIC_API_URL` is unset or uses `http://`, transmitting bearer tokens and Expo push tokens without TLS.

---

## Findings

### SEC-FE-001 — Cleartext HTTP default for API traffic (High)

**OWASP:** A02:2021 Cryptographic Failures  
**ASVS:** V9.1.1, V9.1.2  
**Location:** `front/src/api/config.ts:6-8`, `.env.example:7`  
**Evidence:**

```typescript
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ??
  (Platform.OS === "android" ? DEV_DEFAULT : "http://localhost:8000");
```

`.env.example` sets `EXPO_PUBLIC_API_URL=http://10.0.2.2:8000`.

**Impact:** On any network where HTTP is used (dev defaults, misconfigured EAS build), JWT access/refresh tokens and `expo_token` push registrations are sent in cleartext. A network attacker can capture credentials and impersonate the user or register rogue push endpoints.

**PoC:**
1. Build app without overriding `EXPO_PUBLIC_API_URL` or with `http://` scheme.
2. Log in on a shared Wi‑Fi network.
3. Capture traffic with mitmproxy — observe `Authorization: Bearer …` and push token PUT body.

**Fix:** Enforce HTTPS in production builds: validate `API_BASE_URL` starts with `https://` when `!__DEV__`; configure EAS secrets with production HTTPS URL; update `.env.example` with commented HTTPS template. Agent 12.

**Retest:** Production build → Network tab / proxy shows TLS only; app throws at startup if URL is HTTP in release.

---

### SEC-FE-002 — Raw API/sync errors shown in UI banner (Medium)

**OWASP:** A05:2021 Security Misconfiguration / A09:2021 Logging Failures  
**ASVS:** V7.4.1, V8.3.4  
**Location:** `front/src/hooks/useSyncLifecycle.ts:37`, `front/src/components/SyncLifecycle.tsx:31-32`  
**Evidence:** `setError(error instanceof Error ? error.message : "Sync failed")` → rendered in `<Banner message={lastError} />`.

**Impact:** If the backend returns verbose error bodies (SQL hints, stack fragments, internal paths), they may surface to end users and aid reconnaissance.

**PoC:** Trigger sync failure with backend returning detailed 500 message; observe banner text.

**Fix:** Map errors to generic i18n strings in UI layer; log details only in dev/Sentry with scrubbing. Agent 12.

**Retest:** Force sync error → user sees generic message only.

---

### SEC-FE-003 — Server-side session not revoked on logout (Medium)

**OWASP:** A07:2021 Identification and Authentication Failures  
**ASVS:** V3.3.1  
**Location:** `front/src/api/authApi.ts:35-37`, `front/app/profile/ProfileScreen.tsx:115-118`  
**Evidence:** `logoutRemote` is an empty stub; logout only clears local SecureStore and SQLite.

**Impact:** A stolen refresh token remains valid until natural expiry. Shared-device scenario: local data cleared but token replay still possible if exfiltrated beforehand.

**Fix:** Implement POST `/auth/logout` with refresh token revocation; call from `handleLogout`. Agent 12 + backend (Agent 14).

**Retest:** After logout, replay old refresh token → 401.

---

### SEC-FE-004 — TanStack Query cache not cleared on logout (Medium)

**OWASP:** A01:2021 Broken Access Control / A02:2021 Cryptographic Failures  
**ASVS:** V3.2.1, V8.2.1  
**Location:** `front/src/AppProviders.tsx:23`, `front/app/profile/ProfileScreen.tsx:115-118`  
**Evidence:** Module-level `QueryClient` persists; logout does not call `queryClient.clear()`.

**Impact:** In-memory cached API responses (profile, coach messages) may remain until app process killed, especially if another tab/session reuses the JS context (less common on mobile, still a gap).

**Fix:** Export query client ref; `queryClient.clear()` in logout handler. Agent 12.

**Retest:** Logout → inspect React Query devtools / memory — cache empty.

---

### SEC-FE-005 — Sentry PII scrubbing incomplete; init regression in diff (Medium)

**OWASP:** A09:2021 Security Logging and Monitoring Failures  
**ASVS:** V8.3.4  
**Location:** `front/src/observability/sentry.ts`  
**Evidence:**
- Uncommitted diff introduces syntax error `try:` (was `try {`) — Sentry never initializes.
- `beforeBreadcrumb` only drops `console` category; no `beforeSend` event scrubbing.
- `@sentry/react-native` not in `package.json` dependencies.

**Impact:** When SDK is added, default capture may include request URLs, user context, or breadcrumbs with sensitive data unless configured.

**Fix:** Revert `try:` → `try {`; add `beforeSend` to strip health fields, tokens, identifiers; set `sendDefaultPii: false`; add `@sentry/react-native` explicitly. Agent 12.

**Retest:** Trigger test error → Sentry event contains no tokens/health values.

---

### SEC-FE-006 — Expo OTA project ID placeholder (Medium)

**OWASP:** A08:2021 Software and Data Integrity Failures  
**ASVS:** V14.2.1  
**Location:** `front/app.json:22-24,45-47`  
**Evidence:** `"url": "https://u.expo.dev/YOUR_EAS_PROJECT_ID"` and `"projectId": "YOUR_EAS_PROJECT_ID"`.

**Impact:** OTA updates disabled or misbound; risk of deploying updates to wrong project if placeholder replaced incorrectly; code-signing chain not validated until real project configured.

**Fix:** Replace with real EAS project ID before any OTA-enabled release; verify code signing in EAS dashboard. User/ops.

**Retest:** `eas update` succeeds; manifest signature validates.

---

### SEC-FE-007 — Dev dependency CVE: brace-expansion DoS (Medium)

**OWASP:** A06:2021 Vulnerable and Outdated Components  
**ASVS:** V14.2.1  
**Location:** `front/package-lock.json` — `@expo/fingerprint`, `glob`, `@typescript-eslint/*`  
**Evidence:** `npm audit` reports GHSA-mh99-v99m-4gvg (High severity in audit tool; dev-time only).

**Impact:** DoS in CI/dev tooling during glob expansion; not shipped in mobile runtime bundle.

**Fix:** Run `npm audit fix` in `front/`; monitor Expo SDK updates. Agent 12.

**Retest:** `npm audit --audit-level=high` clean or documented exception.

---

### SEC-FE-008 — PostHog integration stub lacks enforcement guardrails (Low)

**OWASP:** A09:2021  
**ASVS:** V8.3.4  
**Location:** `front/src/analytics/index.ts:22-24`  
**Evidence:** Comment says wire PostHog when ready; no `sendDefaultPii: false` or identify() scrubbing yet.

**Impact:** Future misconfiguration could send PII when SDK is connected.

**Fix:** When wiring PostHog, use typed events only, disable default PII, never pass health metrics. Agent 12.

---

### SEC-FE-009 — Progressive profiling name collected without submit path (Low)

**OWASP:** A04:2021 Insecure Design  
**Location:** `front/src/components/ProgressiveProfilingPrompt.tsx:27,66-67`  
**Evidence:** `name` state bound to TextField; no save/submit handler; only skip dismisses.

**Impact:** No immediate leak (name never sent). Incomplete flow may lead to ad-hoc API wiring without validation later.

**Fix:** When implementing save, validate length/charset client-side; server must authorize and sanitize. Agent 12.

---

### SEC-FE-010 — Push token sync swallows auth errors silently (Low)

**OWASP:** A07:2021  
**Location:** `front/src/notifications/push.ts:32-36`  
**Evidence:** Empty `catch` after `updateNotificationPrefs({ expo_token: token })`.

**Impact:** Token may not reach server until next profile save; not a direct security flaw but reduces visibility of auth failures.

**Fix:** Log structured error in dev; retry on authenticated sync only (already gated in `useSyncLifecycle`). Agent 12.

---

## Positive Observations

| Control | Location |
| ------- | -------- |
| JWT in SecureStore, not localStorage | `tokenStore.ts` |
| Analytics events exclude health values | `analytics/index.ts:13`, `CheckInScreen.tsx:42` |
| Coach chat uses generic error strings | `CoachChat.tsx:61,99` |
| RN Text rendering (no HTML XSS surface) | `CoachChat.tsx:154-156` |
| Logout clears local SQLite health tables | `userRepository.ts:138-147` |
| Push registration requires physical device + permission | `push.ts:17-28` |
| SyncLifecycle mount fix restores lifecycle hooks | `AppProviders.tsx:66-69` |

---

## Sign-Off

| Severity | Count | Release |
| -------- | ----- | ------- |
| Critical | 0 | — |
| High | 1 | **BLOCK** |
| Medium | 5 | Fix before production |
| Low | 3 | Track |

**Verdict:** Safe for continued **internal/dev** testing. **Do not ship production** until SEC-FE-001 is resolved or formally risk-accepted with owner and expiry date.
