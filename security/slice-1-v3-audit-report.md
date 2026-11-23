# Frontend Security Audit — Slice 1 v3 Client

**Date:** 2026-11-16  
**Auditor:** Agent 16 (Frontend Security)  
**Scope:** `AboutYouScreen.tsx`, `ageGate.ts`, `front/src/units/*`, `TodaySetupSection.tsx`, SQLite migration v7, analytics (`consent_accepted`, `about_you_saved`, `unit_system_chosen`, age-gate buffer)  
**Conformance:** OWASP ASVS 4.0 L2 · Slice 1 exit gate (`implementation-plan.md` §Slice 1) · TRD §6.9.1 Option B  
**Gate:** **BLOCK RELEASE** — open Critical + High findings below

---

## Engagement

| Field | Value |
| ----- | ----- |
| Stack | Expo / React Native, SQLite (`expo-sqlite`), PostHog |
| Data classes | Full DOB (input-only), sex, weight/height, device region |
| Flag | `v3_onboarding_minimal` |

---

## Explicit non-findings (reviewed)

| Area | Result |
| ---- | ------ |
| `birth_date` in `profile_json` | **By design (Option B).** V3 `completeScreen` patches `birth_year`, sex, units, typed weight/height only — not full DOB. |
| Analytics event payloads | `about_you_saved`, `unit_system_chosen`, `consent_accepted` schemas are property-less allow-lists — no DOB/health fields. Age-gate buffer + `markBlocked` behavior covered in `events.test.ts`. |
| `TodaySetupSection` | Placeholder rows only; no user data, no navigation to untrusted URLs. |
| `units/*`, `ageGate.ts` | Static ruleset JSON; no injection surface; `isMinorOnBirthDate` fails closed on malformed input. |
| Migration v7 | Marker `slice_meta` only; no new PII columns. |
| XSS / WebView in scope | None in reviewed paths. |

---

## Findings (Critical / High)

### SEC-FE-V3-001 — Full `birth_date` persisted in SQLite `onboarding_outbox` (Critical)

**OWASP:** A02:2021 Cryptographic Failures · A04:2021 Insecure Design  
**ASVS:** V8.3.2 (minimize sensitive data in client stores) · V3.4.2  
**Location:** `front/app/onboarding/AboutYouScreen.tsx` (`handleContinueV3`, ~169–187, ~191–204) → `persistOnboardingWrite` → `enqueueOutbox` in `front/src/onboarding/onboardingRepository.ts:60`  
**Evidence:**

```typescript
const values = { /* … */ birth_date: isoDate, /* … */ };
await persistOnboardingWrite({ op: "patch_screen", payload: { screen, values, client_updated_at }, /* … */ });
// payload_json = JSON.stringify(payload) INSERT INTO onboarding_outbox
```

**Policy conflict:** TRD §6.9 / Slice 1 exit gate — full date must not appear in **SQLite** (only transient API input; discarded after server gate). `implementation-plan.md` step **109**: DOB is component state only, **never** SQLite; outbox wiped on ack or Blocked.

**Impact:** Full DOB at rest in unencrypted app SQLite (device backup, rooted device, forensic export). Violates G1 / V3-001 minimization bar; blocks Slice 1 exit checklist.

**PoC:**

1. Enable `v3_onboarding_minimal`, complete About You as an adult.
2. Open app SQLite → `SELECT payload_json FROM onboarding_outbox WHERE op = 'patch_screen';`
3. Observe `"birth_date":"YYYY-MM-DD"` until row deleted after successful sync (or indefinitely if offline / failed flush).

**Fix (Agent 12):** Never serialize `birth_date` into `onboarding_outbox.payload_json`. Hold DOB in memory for the in-flight HTTP body only; persist outbox payload with allow-listed fields minus date; align with backend one-shot gate contract.

**Retest:** Grep device DB / outbox after onboarding — no `birth_date` substring in any table; Maestro + QA-O-09 pass.

---

### SEC-FE-V3-002 — Blocked (minor) path does not wipe outbox; health payload retained locally (High)

**OWASP:** A04:2021 Insecure Design · A02:2021  
**ASVS:** V8.3.2  
**Location:** `AboutYouScreen.tsx` ~181–188 (`isMinorOnBirthDate` → `persistOnboardingWrite` without `profilePatch`); `ConsentScreen.tsx` under-18 path (~82–96)  
**Evidence:** `markBlocked()` runs (analytics opt-out) but **`deleteAllOutbox()` is never called** on blocked transitions (`deleteAllOutbox` only used from `deleteAllUsers`). Minor path still `enqueueOutbox` with `values` containing `birth_date`, weight, height, sex, `device_region`.

**Impact:** Minors’ quasi-identifiers and body metrics remain in SQLite outbox despite blocked account state; contradicts “outbox wiped on Blocked” (step 109) and TRD §6.9.1 (minor data must not linger on device).

**PoC:**

1. Enter DOB one day before 18th birthday (UTC gate).
2. Inspect `onboarding_outbox` — row present with full `values` JSON.
3. `users.profile_json` may lack patch (good) but outbox still holds PII.

**Fix:** On `accountState: "blocked"` after age gate failure: `deleteAllOutbox()` (or delete pending `patch_screen` entries) **before or instead of** enqueueing DOB-bearing payloads; if server must be notified, use a minimal op with no DOB/body fields.

**Retest:** Under-18 Maestro flow → empty `onboarding_outbox`; no `birth_date` in SQLite.

---

### SEC-FE-V3-003 — Adult success path leaves DOB in outbox until network ack (High — subsumed by SEC-FE-V3-001)

**OWASP:** A02 / A04  
**ASVS:** V8.3.2  
**Location:** Same enqueue path; entry removed only via `deleteOutboxEntry` after successful `flushOutbox` (`front/src/onboarding/outboxFlush.ts`).  
**Impact:** Window of arbitrary length where DOB exists on disk (offline user, retry backlog). Policy text requires no SQLite copy even transiently.  
**Fix:** Same as SEC-FE-V3-001 — outbox schema must not include `birth_date`; optional immediate purge after successful PATCH.  
**Retest:** Offline complete → inspect DB → no `birth_date` in any column.

---

## Medium (not gate-blocking; noted)

| ID | Topic | Note |
| -- | ----- | ---- |
| SEC-FE-V3-M01 | `consent_accepted` never emitted | `ConsentScreen` tracks `onboarding_screen_completed` only; step 112 contract incomplete — monitoring gap, not a PII leak. |
| SEC-FE-V3-M02 | PostHog `flow_version: "v2"` | `posthog.ts` register — product analytics drift, not leakage. |

---

## Release gate (Slice 1 v3 client)

| Severity | Open count | Decision |
| -------- | ---------- | -------- |
| Critical | 1 | **BLOCK** |
| High | 2 (1 distinct fix with -001) | **BLOCK** |

Agent 12 must close SEC-FE-V3-001 / -002 before Agent 16 sign-off on Slice 1.

---

## Re-audit (post-remediation) — 2026-11-16

**Auditor:** Agent 16  
**Trigger:** Close SEC-FE-V3-001 / -002 / -003 and SEC-FE-V3-M01  
**Gate:** **PASS** — no open Critical/High findings in Slice 1 v3 client scope

### Verification matrix

| Control | Evidence | Result |
| ------- | -------- | ------ |
| `birth_date` absent from `onboarding_outbox.payload_json` | `preparePatchScreenOutbox` deletes DOB before `enqueueOutbox`; durable JSON uses `uses_pending_birth_date` only (`outboxPayload.ts`, `onboardingRepository.ts:50-65`, `useOnboardingState.ts:83-94`). Test: `outboxPayload.test.ts` asserts no ISO date in `JSON.stringify(prepared)`. | **Pass** |
| DOB held in-process only (TRD §6.9.1 / G1; not SecureStore) | `pendingBirthDate.ts` module-scoped variable; `clearSensitiveOnboardingDraft` on block + `wipeLocalData`. No `expo-secure-store` import on onboarding DOB path. | **Pass** |
| DOB merged only at HTTP send | `sendOutboxEntry` → `takePendingBirthDate` → `patchOnboarding` → `clearPendingBirthDate` (`outbox.ts:40-55`). | **Pass** |
| Blocked paths wipe outbox and skip enqueue | `wipeOnboardingBlock`: `markBlocked` + `clearSensitiveOnboardingDraft` + `deleteAllOutbox` (`wipeOnBlock.ts`). `persistOnboardingWrite` when `accountState === "blocked"`: duplicate wipe + `skipOutbox: true` (`useOnboardingState.ts:47-50`). V3 minor: `AboutYouScreen.tsx:181-188` (`skipOutbox`, empty payload). V2 minor + Consent under-18: same pattern (`AboutYouScreen.tsx:125-131`, `ConsentScreen.tsx:84-105` with direct `postConsent` when online). | **Pass** |
| `consent_accepted` emitted | `ConsentScreen.tsx:78` after successful consent persist. Schema allow-list: `events.ts:19`. | **Pass** |
| `profile_json` still no full DOB (Option B) | V3 `completeScreen` profile patch: `birth_year` only (`AboutYouScreen.tsx:206-211`). | **Pass** (unchanged) |

### Closed findings (retest)

| ID | Prior severity | Retest |
| -- | -------------- | ------ |
| SEC-FE-V3-001 | Critical | **Closed** — grep `birth_date` in client: only runtime HTTP merge, tests, and in-memory module; not in SQLite serialization path. |
| SEC-FE-V3-002 | High | **Closed** — blocked flows do not call `enqueueOutbox`; outbox cleared. |
| SEC-FE-V3-003 | High | **Closed** — merged with -001; no durable DOB while flush pending. |
| SEC-FE-V3-M01 | Medium | **Closed** — `consent_accepted` tracked. |
| SEC-FE-V3-M02 | Medium | **Closed** — `flow_version` registered from `state.onboarding.flow_version` on identify. |
| SEC-FE-V3-M03 | Medium | **Closed** — Consent under-18 calls `postConsent` after local wipe (parity with About You v3 minor). |
| SEC-FE-V3-L01 | Low | **Closed** — `useOnboardingState.test.ts` blocked guard. |

### Residual notes (non-blocking)

- V3 minor **blocked** path still issues a **direct** `patchOnboarding` with full `values` (in-flight TLS only); no SQLite copy — consistent with one-shot server gate.
- Process kill after enqueue clears in-memory DOB: outbox row may retry with `pending_birth_date_missing` (sync reliability, not a DOB-at-rest regression).

### Release gate (re-audit)

| Severity | Open count (Slice 1 v3 scope) | Decision |
| -------- | ----------------------------- | -------- |
| Critical | 0 | **PASS** |
| High | 0 | **PASS** |