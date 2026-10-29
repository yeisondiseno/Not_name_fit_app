# Frontend Security Review — Slice A (Expo React Native)

**Agent:** 16 (Frontend Security)
**Date:** 2026-10-29
**Spec:** `planing/TRD.md` §9, §10, §14.3; `.claude/references/owasp-frontend-security.md`
**Method:** Static review of the Slice A Expo RN client under `front/` (no device DAST, no PostHog Live events)
**Stack:** Expo SDK 57, React Native 0.86, React Navigation 7, expo-secure-store, expo-sqlite, posthog-react-native ^4.84
**Conformance:** OWASP ASVS 4.0 Level 2 (mobile-adapted) · Top 10 2021 client-relevant · MASVS storage (tokens / special-category health)

This is **not** Next.js. Next-only issues (CSP headers, `NEXT_PUBLIC_*` RSC leakage, HttpOnly cookies) are out of scope.

---

## Gate

| | |
| --- | --- |
| **Decision** | **SHIP** |
| **Critical open** | **0** |
| **High open** | **0** |
| **Medium** | 7 |
| **Low** | 5 |
| **Info / accepted residual / ops** | 6 |

No Critical or High code findings. Health answers are **not** written to SQLite on the current path; tokens live in SecureStore; PostHog is allow-listed and opted out until `GET /onboarding`; production API URL fail-closes on non-HTTPS. No one-line Critical leak was present, so nothing was patched in this review.

**Do not treat this as a PostHog project-settings sign-off.** TRD §10.1 / T3 still require a PO/Agent 16 Live-event inspection and “Discard client IP” before a production `EXPO_PUBLIC_POSTHOG_KEY` is turned on. That is an operational control, not an open High in this binary.

---

## Engagement

| Field | Value |
| ----- | ----- |
| Target | Slice A Expo app (`front/src`, `front/app`) |
| Data classes | Special-category health (PAR-Q answers); health-derived status / flagged ids; personal (identifier, birth year, sex, weight, height, schedule); credentials (JWT access + refresh); pseudonymous `analytics_id` |
| Auth | Passwordless OTP → JWT + refresh in SecureStore; routing from `accountState` |
| Assumptions | Static only. Jest files were read, not re-executed. `pnpm` was not on PATH; dependency CVE scan is **BLOCKED**. PostHog Live events were **not** inspected. |

```
[Device RAM]
    |-- SecureStore (Android Keystore / iOS Keychain): tokens, screening.pending.*, screening.current
    |-- SQLite (unencrypted expo-sqlite): profile_json, identifier, outbox payload_json, account_state
    |-- PostHog file persistence: distinct_id after identify
    `-- TanStack Query memory cache (cleared on wipe)
         |
         | TLS
         v
[FastAPI] -- health answers in POST /health-screenings body only
         +--> PostHog Cloud US (allow-listed events, analytics_id)
```

---

## Attack surface (Slice A)

| Surface | Notes |
| --- | --- |
| Auth | `Welcome` → `Identify` (`POST /auth/start`) → `Verify` (`POST /auth/verify`). No `purpose` param anywhere in `front/`. |
| Onboarding | Screens 0–7 from `accountState === "onboarding"`. HealthCheck params: `{ mode }` only. |
| Blocked | Isolated stack. Delete + sign-out only. |
| Main | Today / Sleep / Exercise / Nutrition + Profile sub-screens. |
| Storage | SecureStore keys below; SQLite `users` + `onboarding_outbox`; no AsyncStorage / localStorage. |
| Analytics | Direct `PostHog` client in `posthog.ts`. **No** `PostHogProvider`, no autocapture. |
| Errors | `@sentry/react-native` is **not** in `package.json`; `initSentry` no-ops if missing. |
| Export | `GET /account/export` → app cache file → share sheet → delete. |
| Env | `EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_POSTHOG_KEY`, `EXPO_PUBLIC_POSTHOG_HOST`, `EXPO_PUBLIC_SENTRY_DSN`. |

### SecureStore inventory

| Key | Content | Wiped? |
| --- | --- | --- |
| `auth.access_token` | JWT | `clearTokens` via `wipeLocalData` |
| `auth.refresh_token` | Opaque refresh | same |
| `screening.pending.<client_id>` | `{questionnaire_version, answers, answered_at}` | `deleteAllScreeningKeys` (via `screening.pending_ids` index) |
| `screening.current` | `{status, effective_status, flagged_questions, requires_obstetric_clearance}` — **no answers** | same |
| `screening.pending_ids` | UUID list (bookkeeping; not in TRD table) | same |

### SQLite health-adjacent columns

`users.profile_json` is ProfileV2 (personal fields, not answers). `users.account_state` may be `active_limited` (health-**derived** status, allowed by TRD §14.1). `onboarding_outbox.payload_json` for `health_screening` is `{client_id}` only on the current caller.

---

## TRD §14.3 control checklist

| # | Control | Result |
| --- | --- | --- |
| 1 | Health answers only in SecureStore; never SQLite / AsyncStorage / nav params / Sentry breadcrumbs / release `console` | **PASS** (current path). AsyncStorage unused. Nav params = `mode` only. No release `console` of answers. Sentry package absent. Outbox caller sends `{client_id}` only — **no enqueue-time stripper** (Medium FSEC-A-001). |
| 2 | Analytics allow-list, opt-out before identify, opt-out on Blocked, `reset()` on sign-out/delete, no autocapture/replay/lifecycle; live default-property inspect | **PASS (code)** / **UNVERIFIED (live event)**. See FSEC-A-003. |
| 3 | `__DEV__`-only mock verify + offline Identify | **PASS**. Both branches are `__DEV__ && …`. |
| 4 | `EXPO_PUBLIC_*` = PostHog project key + public URLs; no `phx_`, no API secrets | **PASS**. Tracked env files are examples only; `phx_` appears only as a comment in `front/.env.example`. Runtime does not reject a `phx_` paste (Medium). |
| 5 | Export to cache dir, share, delete; never shared storage | **PASS**. `cacheDirectory` + `deleteAsync` in `finally`. |
| 6 | Wipe on sign-out, delete, identity change: SQLite, SecureStore, query cache, PostHog | **PASS**. `VerifyScreen` wipes on identifier mismatch; Profile / Blocked / PrivacyData call `wipeLocalData`. |

### Focused hunts (this task)

| Hunt | Result | Evidence |
| --- | --- | --- |
| Tokens in SecureStore vs SQLite | **PASS** | `front/src/api/tokenStore.ts` — only SecureStore. Grep of `access_token` / `refresh_token` never writes SQLite. |
| Health answers never in SQLite | **PASS** (current path) | `HealthCheckScreen.tsx` writes answers via `savePendingScreening` then enqueues `{ client_id }`. Schema has no answers column. |
| `screening.current` has status (not answers) | **PASS** | `CurrentScreeningCache` = status, effective_status, flagged ids, obstetric flag — matches TRD §9.4 table. Flagged ids are special-category **derived** data, allowed in this key. Extra key `screening.pending_ids` holds UUIDs only. |
| Outbox `payload_json` must not contain health answers | **PASS** (current path) | Sole `health_screening` enqueue: `payload: { client_id: clientId }`. Sender reads SecureStore in `outboxHealth.ts`. |
| PostHog allow-list, no PII/health, identify `analytics_id` after `GET /onboarding`, optOut+reset on Blocked, no autocapture/replay, screens 0/1 completed buffered | **PASS** | `events.ts` schema + sanitize; `reconcile.ts` identifies only when not blocked; `markBlocked` drops buffer; `posthog.ts` `defaultOptIn: false`, no Provider. |
| `EXPO_PUBLIC_POSTHOG_KEY` is `phc_` public project key | **PASS** in repo | Empty in `.env.example`; comment forbids `phx_`. No `phx_` in tracked source. |
| Auth: no purpose leak; routing from `accountState`; wipe on sign-out/delete/identity change | **PASS** | `RootNavigator.branchFor`; grep `purpose` = zero matches in `front/`. |
| HTTPS in production | **PASS** | `front/src/api/config.ts` throws if `!__DEV__ && !https://`. |
| Secrets not in git | **PASS** | Root `.gitignore` ignores `.env`; `git ls-files` shows only `.env.example` files. |

---

## Findings

### Critical

None.

### High

None.

---

### FSEC-A-001 — Outbox enqueue trusts caller; TRD 12.2 outbox test missing (Medium)

**OWASP:** A04:2021 Insecure Design · **ASVS:** V8.3.4 / V13.2
**Location:** `front/src/onboarding/onboardingRepository.ts` (`enqueueOutbox`); `front/src/onboarding/useOnboardingState.ts` (`persistOnboardingWrite`); missing `front/src/onboarding/__tests__/outbox.test.ts`
**Evidence:** `enqueueOutbox(op, payload: unknown)` does `JSON.stringify(payload)` with no schema. The only production caller for `health_screening` currently passes `{ client_id }`:

```78:82:front/app/onboarding/HealthCheckScreen.tsx
    await persistOnboardingWrite({
      op: "health_screening",
      payload: { client_id: clientId },
      fromScreen: resolvedMode === "onboarding" ? SCREEN_HEALTH_CHECK : undefined,
    });
```

TRD §12.2 requires `outbox.test.ts` to assert the health payload is read from mocked SecureStore, deleted after 2xx, and **never present in `payload_json`**. That file does not exist (nor `limits.test.ts`, `ageGate.test.ts`, `screens.test.ts`, `reconcile.test.ts`).
**Impact:** A later screen change that puts `answers` into `payload` would persist special-category health in unencrypted SQLite. The current path does not.
**PoC:** Static: grep `op: "health_screening"` → single site, `{ client_id }` only. Runtime: open `onboarding_outbox` after Continue on HealthCheck — `payload_json` must be `{"client_id":"<uuid>"}`.
**Fix (Agent 12):**
1. Add `health_screening` payload Zod `{ client_id: z.string().uuid() }` (or `.min(1)`) inside `enqueueOutbox`; reject / drop any object that contains `answers` or extra keys.
2. Land `src/onboarding/__tests__/outbox.test.ts` per TRD §12.2.
**Retest:** Jest case that `enqueueOutbox("health_screening", { client_id, answers: { q1: true } })` throws or strips `answers`.

---

### FSEC-A-002 — Sensitive local stores use default backup accessibility (Medium)

**OWASP:** A02:2021 Cryptographic Failures · **ASVS:** V8.2.2 · MASVS STORAGE-2
**Location:** `front/src/api/tokenStore.ts`; `front/src/screening/screeningStore.ts`; `front/app.json` (no `allowBackup: false` / `expo-build-properties`)
**Evidence:** `SecureStore.setItemAsync` is called with no `keychainAccessible` option (iOS default `WHEN_UNLOCKED` is included in encrypted iTunes/iCloud backups). `app.json` android block does not disable Auto Backup. SQLite (`identifier`, `profile_json`, birth year, weight, height) is plaintext on disk.
**Impact:** Device backup / other-device restore can copy session tokens and PAR-Q answers (SecureStore) plus personal profile (SQLite) without an in-app export. Encrypted backups mitigate casual theft; they do not keep special-category data on-device-only.
**Fix (Agent 12):** Pass `{ keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY }` (or `AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY` if a background flush must run while locked) on **all** auth and `screening.*` keys. Disable Android Auto Backup via `expo-build-properties` `android.allowBackup: false`, or exclude the DB + SecureStore files.
**Retest:** iOS: confirm items use `ThisDeviceOnly`. Android: `adb backup` / Auto Backup dump does not contain `not_name_fit.db` or screening JSON.

---

### FSEC-A-003 — PostHog default properties and host not production-locked (Medium)

**OWASP:** A09:2021 Security Logging and Monitoring Failures · **ASVS:** V8.3.4
**Location:** `front/src/analytics/posthog.ts`; TRD §10.2, T3
**Evidence:** Client sets `defaultOptIn: false`, `captureAppLifecycleEvents: false`, `enableSessionReplay: false`, `disableGeoip: true`, `personProfiles: "identified_only"`, no `PostHogProvider`. `customAppProperties` / `before_send` blank `$device_name` only and still spread `...properties`. `POSTHOG_HOST` is not required to be `https://`. Key is not required to start with `phc_`. No Live event was inspected in this review (T3). Wrapper `captureRaw` no-ops until `identify`.
**Impact:** If an SDK option name is ignored (T3) or `$device_id` / `$ip` / `$locale` ride along, PostHog may link a device across `reset()` after delete, or see a client IP. Not a health-answer leak given the allow-list.
**Fix (Agent 12 + PO):**
1. Reject keys not matching `^phc_`; reject hosts not `https://`.
2. In `customAppProperties` / `before_send`, blank or drop `$device_name`, `$device_id` (if present), `$ip`, and any user-set name.
3. PO: PostHog project “Discard client IP”; person profiles = identified only; no destinations.
4. Capture one `onboarding_screen_viewed` in Live events and attach a redacted property list to this review before enabling the production key.
**Retest:** Live event properties ⊆ `{ screen_index, variant, app_locale, flow_version }` plus non-PII SDK technical fields. Distinct id = `analytics_id`.

---

### FSEC-A-004 — Sentry stub has no body/PII scrubber (Medium)

**OWASP:** A09:2021 · **ASVS:** V7.4 / V8.3
**Location:** `front/src/observability/sentry.ts`
**Evidence:** Init drops `console` breadcrumbs only. No `beforeSend`, no `sendDefaultPii: false`, no path filter for `/onboarding*`, `/health-screenings*`, `/profile*`, `/account*`. `@sentry/react-native` is **not** a dependency today, so this is latent.
**Impact:** Installing the SDK with `EXPO_PUBLIC_SENTRY_DSN` set would start shipping default HTTP breadcrumbs (URLs, possibly bodies depending on integration) for health POSTs.
**Fix (Agent 12):** Before adding the package: `sendDefaultPii: false`; `beforeSend` drops request bodies and query strings for those prefixes; never attach screening answers to extras. Until then, keep DSN unset.
**Retest:** Forced test error on HealthCheck Continue produces a Sentry event with no answers, identifier, or Authorization header.

---

### FSEC-A-005 — Zod schemas unused on the write path (Medium)

**OWASP:** A04:2021 · **ASVS:** V5.1.1
**Location:** `front/src/onboarding/validation.ts` vs `front/app/onboarding/*Screen.tsx`
**Evidence:** TRD §9.4: “validate with Zod → write optimistic `profile_json`…”. Grep of `front/app` shows **zero** `safeParse` / `parse` calls. Screens persist stepper/chip state directly.
**Impact:** Client cannot be the security boundary (server still validates). Local SQLite can hold out-of-range personal values until a 422 stops the outbox. Not a health-answer leak.
**Fix (Agent 12):** `schema.parse` (or `safeParse` + disable Continue) in each screen’s Continue handler before `persistOnboardingWrite`.
**Retest:** Existing intended `limits.test.ts` + invalid weight/year does not enqueue.

---

### FSEC-A-006 — Leftover account-enumeration copy on Identify (Medium)

**OWASP:** A07:2021 Identification and Authentication Failures · **ASVS:** V2.2.1
**Location:** `front/src/api/authErrors.ts`; `front/src/i18n/locales/{en,es}/onboarding.json`
**Evidence:** `statusKey` maps `404 → errorAccountNotFound`, `409 → errorAccountExists`. Slice A `/auth/start` is uniform `202 { status: "code_sent" }`, so these strings should be dead. Identify still uses `t(authErrorKey(err))`.
**Impact:** A backend regression that returns 409/404 would display “An account with that already exists.” / “We couldn’t find an account with that.” — user enumeration in the UI.
**Fix (Agent 12):** Map every Identify failure except 429/timeout to a single generic invalid-identifier string. Delete the two keys or stop referencing them.
**Retest:** Mock 404 and 409 from `/auth/start` → same copy as 400.

---

### FSEC-A-007 — Under-18 AboutYou persists birth year and sex locally (Medium)

**OWASP:** A04:2021 · **ASVS:** V8.3.4 (minors / data minimization)
**Location:** `front/app/onboarding/AboutYouScreen.tsx` (blocked branch)
**Evidence:** On `isUnderAge`, the screen calls `markBlocked()` then `persistOnboardingWrite` with `profilePatch: { birth_year, sex }` and the same values in the outbox `patch_screen` payload. A minor’s birth year sits in unencrypted SQLite until they sign out/delete or a later reconcile nulls fields.
**Impact:** Special-category adjacent minor PII on disk if the user backgrounds Blocked without deleting. Consent “I’m under 18” does **not** write birth year (good).
**Fix (Agent 12):** On local under-age, enqueue only `{ birth_year }` if the server requires it to confirm the block, or a dedicated consent-style `{ age_confirmed: false }` if already sent; do not merge `sex` / full profile into `profile_json`. Consider wiping `profile_json` personal fields when transitioning to `blocked`.
**Retest:** After year = currentYear − 17, SQLite `profile_json` has no `sex` and server-reconciled birth year is null.

---

## Low

### FSEC-A-008 — `MOCK_CODE` constant ships in the JS bundle

**OWASP:** A05 · **ASVS:** V14.1
**Location:** `front/app/onboarding/VerifyScreen.tsx` (`const MOCK_CODE = "123456"`)
**Evidence:** Bypass is `__DEV__ && isUnreachable(err) && trimmed === MOCK_CODE`. Metro should DCE the `if (__DEV__)` branch in release; the string literal may remain.
**Fix:** Move mock bypass to a `if (__DEV__) { ... }` module that release builds do not import.
**Retest:** Release JS bundle grep `123456` near Verify is empty.

### FSEC-A-009 — PostHog `optOut()` then `reset()` order

**OWASP:** A09
**Location:** `front/src/analytics/posthog.ts` `optOutAndReset`
**Evidence:** Some SDKs re-apply default opt-in on `reset()`. In-app `identified` flag and `captureRaw` still block capture. Residual if SDK automatic events ignore that flag.
**Fix:** `reset()` then `optOut()`, and confirm `defaultOptIn: false` survives reset.

### FSEC-A-010 — Blocked accounts still run full sync and push registration

**OWASP:** A01
**Location:** `front/src/hooks/useSyncLifecycle.ts`
**Evidence:** After onboarding/blocked flush+reconcile, `runFullSync()` and `registerPushTokenIfPossible()` always run. Backend must 403 Blocked on `/sync/push`. Extra 401/403 noise; token still presented.
**Fix:** Skip `runFullSync` / push registration when `accountState === "blocked"`.

### FSEC-A-011 — `front/.gitignore` does not ignore `.env`

**OWASP:** A05
**Evidence:** `front/.gitignore` has `.env*.local` only. Root `.gitignore` has `.env` / `.env.*` and `git check-ignore` correctly ignores `front/.env`. Fine while the repo is used as a monorepo; a split of `front/` would track `.env`.
**Fix:** Add `.env` to `front/.gitignore`.

### FSEC-A-012 — Export URI if `cacheDirectory` is null

**OWASP:** A04
**Location:** `front/app/profile/PrivacyDataScreen.tsx`
**Evidence:** `` `${cacheDirectory ?? ""}not-name-fit-export-${date}.json` ``. On native Expo this is app-cache; a null directory would write a relative path. Slice A ship surface is Play Store, not web.
**Fix:** Abort export if `!cacheDirectory`.

---

## Info / accepted residual / operational

| ID | Item | Notes |
| --- | --- | --- |
| OPS-1 | PostHog “Discard client IP”; identified-only profiles; no destinations | TRD §10.1 one-time PO/Agent 16. **Do this before production key.** |
| OPS-2 | Inspect one Live event (T3) | Static review cannot complete this. Code-side allow-list + `$device_name` blanking is in place. |
| R-1 | PII in unencrypted SQLite (`identifier`, `profile_json`) | Explicit TRD §9.4 design. Health answers are the exception, not all personal data. |
| R-2 | `account_state = active_limited` and flagged ids in SecureStore | TRD §14.1 plaintext-for-gating / §9.4 `screening.current` table. |
| R-3 | `onboarding_screen_viewed` for screens 0/1 is **not** buffered | Spec buffers **completed** 0/1 only. A user who verifies, opens Consent, then blocks may appear in `viewed(0)`. Denominator for completion is `completed(0)`. |
| R-4 | GDPR export file contains decrypted answers | User-initiated; cache + delete. OS share sheet may keep a user copy — intended. |
| R-5 | Dependency CVE scan | `pnpm` not on PATH; `front/node_modules` not present in this environment. Run `pnpm audit --audit-level=high` in CI before store submit. |
| R-6 | No certificate pinning | Accepted for private-beta TLS to a single API host. |

---

## OWASP Top 10 (frontend, Expo RN)

| ID | Result | Notes |
| --- | --- | --- |
| A01 Broken Access Control | **Pass** (client) | Routing is `accountState` only; hidden UI is not authz. Server must enforce (Agent 17). Blocked still *calls* sync (Low). |
| A02 Cryptographic Failures | **Pass with Medium** | Tokens + answers in SecureStore; HTTPS fail-closed; backup flags missing (FSEC-A-002). |
| A03 Injection | **Pass** | No `WebView`, `eval`, `dangerouslySetInnerHTML`, or HTML string rendering. Coach input is a string POST body. |
| A04 Insecure Design | **Pass with Medium** | Health/outbox design matches TRD; enqueue has no lock (FSEC-A-001); Zod unused (FSEC-A-005). |
| A05 Misconfiguration | **Pass** | `__DEV__` bypasses; HTTPS throw; no secrets in git. |
| A06 Vulnerable Components | **Blocked** | Audit not executed here. |
| A07 Auth Failures | **Pass with Medium** | Tokens not in SQLite; logout wipes; leftover 404/409 copy (FSEC-A-006); no `purpose`. |
| A08 Integrity | **N/A / Pass** | No CDN script tags. `expo-updates` URL is a placeholder. |
| A09 Logging & Monitoring | **Pass with Medium** | Analytics allow-list is real; Sentry latent (FSEC-A-004); PostHog Live unverified (FSEC-A-003). |
| A10 SSRF | **N/A** | API base from env, not user-controlled fetch URLs. Policy URLs are hardcoded `https://`. |

---

## ASVS Level 2 sample

| ID | Topic | Result |
| --- | --- | --- |
| V2.2.1 | No user enumeration in UI | **Fail (latent)** — copy exists; backend currently uniform. FSEC-A-006 |
| V2.7.1 | No secrets in client except public keys | **Pass** |
| V3.2.3 | Session token not in URL | **Pass** |
| V3.3 | Logout clears client session | **Pass** (`wipeLocalData`) |
| V4.1.1 | Access control enforced server-side | **N/A client** — UI branches on `accountState` |
| V5.1.1 | Input validation | **Fail (client)** — Zod unused. FSEC-A-005 |
| V7.4 | Error messages no sensitive data | **Pass** — Identify/Verify use i18n keys; other screens `errorGeneric` |
| V8.2.2 | Sensitive data stored securely | **Pass with Medium** — SecureStore yes; backups default. FSEC-A-002 |
| V8.3.4 | No sensitive data in logs/analytics | **Pass (code)** / live event unverified |
| V13.2.3 | Mass assignment / excess payload | **Pass** — health POST body built from SecureStore at send time |
| V14.1 | Build config | **Pass** — HTTPS throw; `__DEV__` gates |

---

## Remediation backlog

| ID | Severity | OWASP | Owner | Action | Status |
| --- | --- | --- | --- | --- | --- |
| FSEC-A-001 | Medium | A04 | 12 | Schema-lock `health_screening` outbox payload; add `outbox.test.ts` | open |
| FSEC-A-002 | Medium | A02 | 12 | `THIS_DEVICE_ONLY` + disable Android Auto Backup | open |
| FSEC-A-003 | Medium | A09 | 12 + PO | HTTPS/`phc_` guards; live event; discard IP | open |
| FSEC-A-004 | Medium | A09 | 12 | Sentry `beforeSend` before adding the SDK | open |
| FSEC-A-005 | Medium | A04 | 12 | Zod on every Continue | open |
| FSEC-A-006 | Medium | A07 | 12 | Remove 404/409 Identify copy | open |
| FSEC-A-007 | Medium | A04 | 12 | Do not cache minor PII on local Blocked | open |
| FSEC-A-008 | Low | A05 | 12 | Drop mock code from release bundle | open |
| FSEC-A-009 | Low | A09 | 12 | `reset()` then `optOut()` | open |
| FSEC-A-010 | Low | A01 | 12 | Skip sync/push when blocked | open |
| FSEC-A-011 | Low | A05 | 12 | Ignore `.env` in `front/.gitignore` | open |
| FSEC-A-012 | Low | A04 | 12 | Abort export without `cacheDirectory` | open |

Medium items are **not** ship-blockers under the Agent 16 gate. They should be scheduled before a public track (they are “fix before release unless accepted risk” on the Agent 16 severity model). For this **closed-track Slice A beta**, residual Medium is accepted unless the PO says otherwise.

---

## What was not found (negative results)

- No health `answers` written to SQLite, AsyncStorage, or navigation params.
- No `purpose` on Identify/Verify/Consent.
- No `PostHogProvider`, autocapture, session replay, or lifecycle capture flags enabled in code.
- No `phx_` personal API key in tracked files.
- Production `EXPO_PUBLIC_API_URL` must be `https://` or the app throws at import.
- `wipeLocalData` clears users, outbox, sync_metadata, screening keys, tokens, React Query, PostHog, session store.
- Screens 0/1 `onboarding_screen_completed` are buffered; `markBlocked` drops the buffer and calls `optOut` + `reset`.
- `identify` uses `analytics_id` only, after `GET /onboarding`, and is skipped when `account_state === "blocked"`.

---

## Verdict

**SHIP.** 0 Critical, 0 High.

Top follow-ups for Agent 12 (non-blocking): lock the outbox health payload in code + tests (FSEC-A-001), Keychain/backup flags (FSEC-A-002), and PostHog live-event + project IP discard before a production key (FSEC-A-003 / OPS-1).
