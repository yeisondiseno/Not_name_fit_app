# Frontend Security Review — Slice C (Expo React Native)

**Agent:** 16 (Frontend Security)
**Date:** 2026-10-29
**Spec:** `planing/TRD.md` §13.2, §14.1, §14.3; `.claude/references/owasp-frontend-security.md`
**Method:** Static review of the Slice C delta under `front/` (no device DAST, no PostHog Live events, no `npm audit`). Fixes were **not** implemented.
**Prior:** `planing/security-review-frontend-slice-b.md` **SHIP**. Residual Mediums from A/B remain open unless Slice C reopens them.
**Stack:** Expo SDK 57, React Native 0.86, React Navigation 7, expo-secure-store, expo-sqlite (schema v4), posthog-react-native ^4.84
**Conformance:** OWASP ASVS 4.0 Level 2 (mobile-adapted) · Top 10 2021 client-relevant · TRD §14.3

This is **not** Next.js. Next-only issues (CSP headers, `NEXT_PUBLIC_*` RSC leakage, HttpOnly cookies) are out of scope.

---

## Gate

| | |
| --- | --- |
| **Decision** | **SHIP** |
| **Critical open** | **0** |
| **High open** | **0** |
| **Medium (new, Slice C)** | 3 |
| **Low (new, Slice C)** | 2 |
| **Slice A/B residuals (unchanged)** | 7 Medium + 5 Low + 6 info/ops (A); 4 Medium + 3 Low (B) |
| **Info / accepted residual / ops** | 3 new + prior OPS-1/2, R-1–R-8 |

No Critical or High code findings. PAR-Q **answers** do not appear in `pain_areas`, check-in analytics, or navigation params. Pain **area enum ids** (special-category per TRD §14.1) are stored locally per TRD §13.2: SQLite sync skeleton (`local-v1` blob) plus SecureStore mirror `pain.active` for offline `adjustSession`. JWT stays in SecureStore. New analytics events are allow-listed (`next_action_shown` → `actionId` enum only; `checkin_completed` / `index_viewed` → empty schemas). Export still uses cache dir → share → delete (unchanged from Slice A).

**Do not treat this as a PostHog project-settings sign-off.** OPS-1 / OPS-2 from Slice A still apply before a production `EXPO_PUBLIC_POSTHOG_KEY`.

---

## Engagement

| Field | Value |
| ----- | ----- |
| Target | Slice C delta: `front/src/pain/*`, `front/src/today/nextAction*.ts`, `front/src/today/NextActionCard.tsx`, `front/src/today/CheckinPainFields.tsx`, `front/app/today/TodayScreen.tsx` (v1/v2 gate), `TodayScreenV2.tsx`, `CheckInScreen.tsx`, `front/src/hooks/useTodayNextAction.ts`, `front/src/sync/engine.ts` (pain + `pain_reported`), `front/src/db/schema.ts` v4, `front/src/analytics/events.ts`, `front/src/flags/defaults.ts` (`slice_c_today_v2`), `front/src/navigation/types.ts` / `TodayStack.tsx`, `front/src/session/wipeLocalData.ts`, `front/app/profile/PrivacyDataScreen.tsx` (export path unchanged) |
| Data classes | Special-category health (pain area ids — TRD §14.1); health-derived (`pain_reported` boolean, recovery band); personal (check-in scales, session names in UI only); credentials (JWT — unchanged) |
| Auth | Unchanged from Slice A (OTP → JWT + refresh in SecureStore) |
| Assumptions | Static only. Backend pain encrypt/decrypt and export body shape reviewed only via existing tests/docs (`back/tests/slice_c/test_pain_sync.py`). Agent 17 owns `/sync/pull` owner-only enforcement and export `no-store`. |

```
[Device RAM]
    |-- SecureStore: tokens, screening.*, pain.active (JSON array of active PainAreaId enums)
    |-- SQLite v4 (unencrypted file): pain_areas.area_ciphertext (local-v1 = UTF-8 enum id),
    |     daily_checkins.pain_reported (0/1), prior Slice A–B tables
    |-- PostHog file persistence: distinct_id after identify
    `-- TanStack Query memory cache (cleared on wipe)
         |
         | TLS
         v
[FastAPI] -- pain_areas AES-GCM at rest; export decrypts for owner JSON
         +--> /sync/push|pull (pain_areas keys + daily_checkins.pain_reported)
         +--> GET /account/export (includes decrypted pain_areas — Agent 17)
         +--> PostHog Cloud US (allow-listed events, analytics_id)
```

---

## Attack surface (Slice C delta)

| Surface | Notes |
| --- | --- |
| Today UI | `TodayScreen` gates `TodayScreenV2` vs `TodayScreenV1` on `useFlag("slice_c_today_v2")` (default **true**, `FLAGS_VERSION` `2026-10-29.3`). V2: next-action card, accumulated section, session card; V1: legacy layout + `index_viewed` only. |
| Check-in | Modal `CheckIn` — **no** route params. Pain UI in `CheckinPainFields`; persists scales + optional `reportPainArea`. |
| Navigation params | `TodayStackParamList.CheckIn: undefined`. Session deep links still `sessionClientId` only (Slice B). `Sleep` tab params unchanged (`openLog`, `openCheckInAfterSleep`). **No pain area in params.** |
| Pain storage | `reportPainArea` → SQLite insert + `syncPainSecureStore` → `pain.active`. `clearPainArea` / evaluation prompt update SQLite only (SecureStore refreshed on report/clear/pull). |
| Sync | `collectPainAreasPush` sends `client_id`, optional plaintext `area` (for server encrypt), dates, tombstones. `applyPainAreasPull` merges server blobs or fallback `record.area`. `runFullSync` always collects/pushes/applies pain (not gated by `slice_c_today_v2`). |
| Analytics | New: `next_action_shown { actionId }`, existing `index_viewed`, `checkin_completed` unchanged. No pain keys in `EVENT_SCHEMA`. |
| Export | `PrivacyDataScreen`: server JSON (includes pain after C — backend) → `cacheDirectory` file → `Sharing.shareAsync` → `deleteAsync` (Slice A pattern). |
| Offline | Full active pain list recoverable from SQLite + SecureStore without network; drives `adjustSession` on Today and Training. |
| Flags | `slice_c_today_v2` default **true**; matches `back/app/modules/config/flags.py`. |
| Sentry | `initSentry()` unchanged; `@sentry/react-native` still optional; no Slice C breadcrumb hooks. |

### Slice C SQLite / SecureStore inventory (classification)

| Store | Content | Class | Allowed? |
| --- | --- | --- | --- |
| `pain_areas.area_ciphertext` + `encryption_key_id = local-v1` | UTF-8 bytes of enum id (`lower_back`, …) | Special-category health | **Yes (TRD §13.2 local sync skeleton)** — not AES on device; server ciphertext on pull when `encryption_key_id` ≠ `local-v1` |
| `pain.active` (SecureStore) | JSON array of active enum ids | Special-category health | **Yes (TRD §13.2)** — offline gating for `adjustSession` |
| `daily_checkins.pain_reported` | Boolean | Health-adjacent (yes/no only) | **Yes (TRD §13.2 plaintext flag)** |
| `screening.pending.*` / answers | PAR-Q answers | Special-category | SecureStore only — **not** in `pain_areas` (verified) |

---

## TRD §14.3 control checklist

| # | Control | Result |
| --- | --- | --- |
| 1 | Health **answers** only in SecureStore; never SQLite / AsyncStorage / nav params / Sentry breadcrumbs / release `console` | **PASS for PAR-Q answers.** Pain **area ids** intentionally in SQLite + `pain.active` per §13.2 (not PAR-Q). Nav: no area param. No `answers` / `parq` under `front/src/pain/`. Sentry unchanged. |
| 2 | Analytics allow-list, opt-out before identify, opt-out on Blocked, `reset()` on sign-out/delete, no autocapture/replay/lifecycle; live default-property inspect | **PASS (code)** / **UNVERIFIED (live event)**. `next_action_shown` is enum-only; session name keys stay in UI i18n, not analytics. OPS-2 unchanged. |
| 3 | `__DEV__`-only mock verify + offline Identify | **PASS**. Slice C added no new bypass. |
| 4 | `EXPO_PUBLIC_*` = PostHog key + public URLs (+ optional Sentry DSN); no API secrets | **PASS**. No new client env vars in Slice C. |
| 5 | Export to cache dir, share, delete; never shared storage | **PASS**. Export body now includes server-decrypted pain (expected); file lifecycle unchanged. |
| 6 | Wipe on sign-out, delete, identity change: SQLite, SecureStore, query cache, PostHog | **PASS**. `deleteAllUsers` deletes `pain_areas`; `wipePainAreas()` clears `pain.active`. |

### Focused hunts (this task)

| Hunt | Result | Evidence |
| --- | --- | --- |
| 1. Pain **area** in navigation params | **PASS** | `TodayStackParamList.CheckIn: undefined`. `navigateForAction` only opens `CheckIn` or `TrainingSession { sessionClientId }`. |
| 2. Analytics / Sentry / JWT leakage | **PASS** | `EVENT_SCHEMA`: `next_action_shown.actionId` enumerated; `checkin_completed` / `index_viewed` `{}`. No token keys in sanitizer paths. `front/src/pain/**` has no `trackEvent`, `console`, or Sentry. JWT grep on `today/**` and `pain/**`: zero. |
| 3. PAR-Q not in SQLite `pain_areas` | **PASS** | `grep` `answers` / `parq` / `flagged` under `front/src/pain/`: zero. Rows hold enum ids only via `encodeAreaLocal(areaId)`. |
| 4. Export path | **PASS** | `PrivacyDataScreen`: `cacheDirectory` → write → share → `deleteAsync` in `finally`. Event: `account_export_requested` only (no payload). Decrypted pain in JSON is server-owned content (Agent 17 export controls). |
| 5. Offline pain list | **PASS (by design)** / **Medium FSEC-C-001** | `getActivePainAreaIds` / `getActivePainAreas` read SQLite; mirror in SecureStore. Unencrypted DB + backup residual (A-002) now includes special-category enum ids. |
| 6. `pain.active` SecureStore sync | **PASS** | `syncPainSecureStore` after report, clear, pull; `wipePainAreas` on wipe. Values are enum ids, not free text. |
| 7. `slice_c_today_v2` gate | **PASS (complete)** / **Medium FSEC-C-003** | Default true aligned with backend. `useFlag` still does not subscribe to `refreshFlags` (same class as FSEC-B-002). Sync runs regardless of flag. |
| 8. Pull integrity for pain rows | **Medium FSEC-C-002** | `applyPainAreasPull` accepts plaintext `record.area` without `isPainAreaId` when ciphertext absent. |

---

## Findings

### Critical

None.

### High

None.

---

### FSEC-C-001 — Special-category pain enums in unencrypted SQLite (Medium)

**OWASP:** A02:2021 Cryptographic Failures · **ASVS:** V8.2.2
**Location:** `front/src/pain/painStore.ts` (`encodeAreaLocal`, `LOCAL_KEY_ID`, `reportPainArea`); `front/src/db/schema.ts` (`pain_areas.area_ciphertext BLOB`)
**Evidence:** Local writes store the enum id as raw UTF-8 in `area_ciphertext` with `encryption_key_id = "local-v1"` — not AES-GCM on device:

```29:37:front/src/pain/painStore.ts
const encodeAreaLocal = (areaId: PainAreaId): Uint8Array => new TextEncoder().encode(areaId);

const decodeAreaLocal = (bytes: Uint8Array, keyId: string): PainAreaId | null => {
  if (keyId !== LOCAL_KEY_ID) {
    return null;
  }
  const text = new TextDecoder().decode(bytes);
  return isPainAreaId(text) ? text : null;
};
```

TRD §13.2 requires server-side AES-GCM and documents SecureStore `pain.active` for offline adjustment; it does **not** require local SQLCipher. This **extends** residual FSEC-A-002 (Android Auto Backup may copy the DB file) with **special-category** enum ids, not merely training loads.
**Impact:** Device backup / filesystem access reveals which body areas hurt (coarse health signal). Not PAR-Q answers; not sent to analytics in current code.
**PoC:** Static: after check-in pain Yes + area pick, `SELECT hex(area_ciphertext) FROM pain_areas` decodes to ASCII enum. After backup restore without SecureStore, SQLite still holds rows; `pain.active` may be empty until sync (adjustSession may under-apply swaps until `syncPainSecureStore`).
**Fix (Agent 12 / product):** Accept risk with backup exclusion (A-002), or encrypt local blobs with a device-bound key before SQLite insert while keeping SecureStore mirror; document in privacy copy.
**Retest:** Backup/restore matrix documents pain visibility; or local blob is not plaintext enum.

---

### FSEC-C-002 — Pain pull merge accepts unvalidated plaintext `area` (Medium)

**OWASP:** A04:2021 Insecure Design · **ASVS:** V13.2.3
**Location:** `front/src/pain/painStore.ts` (`applyPainAreasPull`)
**Evidence:** When `area_ciphertext` is missing, pull encodes arbitrary string as local blob:

```212:217:front/src/pain/painStore.ts
    const ciphertextRaw = record.area_ciphertext;
    const keyId = String(record.encryption_key_id ?? LOCAL_KEY_ID);
    const blob =
      typeof ciphertextRaw === "string"
        ? base64ToBytes(ciphertextRaw)
        : encodeAreaLocal(String(record.area ?? "other") as PainAreaId);
```

No `isPainAreaId` guard on insert/update. Invalid values are filtered from **active** lists on read (`decodeAreaLocal` + `isPainAreaId`) but remain in SQLite and may affect push shape (`area` omitted if undecodable).
**Impact:** Authenticated but confused `/sync/pull` (or future IDOR on server — Agent 17 must prevent) could plant garbage rows. Not an analytics/token leak; integrity / sync noise. Server encrypt path expects valid enums.
**PoC:** Static: `applyPainAreasPull(userId, [{ client_id: "x", area: "not_an_enum", reported_on: "2026-01-01", updated_at: "…" }])` → BLOB contains `not_an_enum`; active list excludes it.
**Fix (Agent 12):** Require server ciphertext on pull for non-tombstone rows, or allow-list `record.area` with `isPainAreaId` before `encodeAreaLocal`; skip/reject otherwise. Mirror FSEC-B-001 pattern.
**Retest:** Pull fixture with invalid `area` does not insert a row (or row is rejected).

---

### FSEC-C-003 — `slice_c_today_v2` kill-switch does not update mounted Today UI (Medium)

**OWASP:** A01:2021 Broken Access Control · **ASVS:** V4.1.1
**Location:** `front/src/flags/useFlag.ts`; `front/app/today/TodayScreen.tsx`; `front/src/sync/engine.ts`
**Evidence:** Same mechanism as FSEC-B-002: `useFlag` hydrates once from disk cache and does not subscribe to `refreshFlags()`. `TodayScreen` chooses V1 vs V2 from that snapshot. `collectPushPayload` / `applyPullPayload` always include pain and check-in fields regardless of flag.
**Impact:** Server flag `false` leaves V2 visible until process restart if cache says `true`. Hidden UI is not authorization; pain data still syncs. Not a health-answer leak.
**PoC:** Cache `{ slice_c_today_v2: true }`, start app, serve flags with `false` → V2 remains until kill.
**Fix (Agent 12):** Flag subscriber after `refreshFlags`; optionally skip pain push/pull when product intends dark launch (server must still enforce).
**Retest:** Flip flag on running session → V1 without relaunch.

---

## Low

### FSEC-C-004 — New analytics events not covered by `events.test.ts`

**OWASP:** A09 · **ASVS:** V8.3.4
**Location:** `front/src/analytics/__tests__/events.test.ts`
**Evidence:** Schema adds `next_action_shown` and uses `index_viewed` on V2 focus; tests still only cover onboarding + `checkin_completed`. Sanitizer would drop extras; regression net only.
**Fix:** Assert `trackEvent("next_action_shown", { actionId: "start_session", sessionNameKey: "x" })` captures nothing in production; valid enum captures `{ actionId }` only.

### FSEC-C-005 — Check-in reload does not restore selected pain area from SQLite

**OWASP:** A04 (UX integrity, not exfiltration)
**Location:** `front/app/today/CheckInScreen.tsx` (`useEffect` on `getDailyCheckin` / `getActivePainAreas`)
**Evidence:** When `painReported` is true, UI sets `painToday` true but not `selectedArea` from active pain rows. User must re-pick area to submit; does not leak data; may cause duplicate-report attempts (deduped in `reportPainArea`).
**Fix:** Pre-select when a single active area exists and check-in already reported pain.

---

## Slice A/B residuals (not reopened)

Slice C does **not** write PAR-Q answers to SQLite, outbox, or nav params. A/B items stay **open** at original severity.

| ID | Severity | Status vs Slice C |
| --- | --- | --- |
| FSEC-A-001 | Medium | Still open (outbox caller trust). Independent of pain pull (FSEC-C-002). |
| FSEC-A-002 | Medium | **Amplified** — `pain_areas` adds special-category enums to the same unencrypted DB (FSEC-C-001). Not upgraded to High: TRD §13.2 explicitly local table + SecureStore mirror. |
| FSEC-A-003 – A-007 | Medium | Still open. |
| FSEC-A-008–012 | Low | Unchanged. |
| FSEC-B-001 – B-004 | Medium | Still open (plan pull/persist). |
| FSEC-B-005 – B-007 | Low | Unchanged. |

---

## Info / accepted residual / operational

| ID | Item | Notes |
| --- | --- | --- |
| OPS-1 / OPS-2 | PostHog discard IP + live-event inspect | Unchanged. Include `next_action_shown` in live capture. |
| R-9 | Plaintext `area` on `/sync/push` from client | Required for server AES-GCM envelope; TLS in transit; not analytics. Agent 17 must not log bodies. |
| R-10 | `pain_reported` boolean in SQLite/sync | TRD §13.2 explicit plaintext yes/no. |
| R-11 | Flag default `slice_c_today_v2: true` | Matches backend; kill-switch = server + FSEC-C-003. |
| R-5 / R-6 | CVE scan blocked; no cert pinning | Unchanged. |

---

## OWASP Top 10 (frontend, Expo RN — Slice C)

| ID | Result | Notes |
| --- | --- | --- |
| A01 Broken Access Control | **Pass with Medium** | Flag UI only (FSEC-C-003). Pain drives client `adjustSession` only; server owns screening. |
| A02 Cryptographic Failures | **Pass with Medium** | Tokens SecureStore; local pain enums plaintext in SQLite by TRD design (FSEC-C-001). |
| A03 Injection | **Pass** | Pain UI uses enum picker + i18n keys; no WebView/HTML. |
| A04 Insecure Design | **Pass with Medium** | Pull pain merge (FSEC-C-002). |
| A05 Misconfiguration | **Pass** | No new `__DEV__` bypass or secrets in env. |
| A06 Vulnerable Components | **Blocked** | Audit not executed (R-5). |
| A07 Auth Failures | **Pass** | Unchanged token handling; wipe clears pain + `pain.active`. |
| A08 Integrity | **N/A / Pass** | Pull body unsigned (TLS residual R-6). |
| A09 Logging & Monitoring | **Pass with Low** | Allow-listed events; test gap FSEC-C-004. |
| A10 SSRF | **N/A** | Unchanged. |

---

## ASVS Level 2 sample

| ID | Topic | Result |
| --- | --- | --- |
| V2.7.1 | No secrets in client except public keys | **Pass** |
| V3.2.3 | Session token not in URL | **Pass** |
| V3.3 | Logout clears client session | **Pass** — pain tables + SecureStore key |
| V4.1.1 | Access control enforced server-side | **N/A client** — flag is not authz (FSEC-C-003) |
| V5.1.1 | Input validation | **Partial** — report path uses `PainAreaId`; pull path fails (FSEC-C-002) |
| V7.4 | Error messages no sensitive data | **Pass** |
| V8.2.2 | Sensitive data stored securely | **Pass with Medium** — pain enums in SQLite + backup residual (FSEC-C-001) |
| V8.3.4 | No sensitive data in logs/analytics | **Pass (code)** — no pain in PostHog schema |
| V13.2.3 | Excess / untrusted payload | **Fail (pull)** — FSEC-C-002 |
| V14.1 | Build config | **Pass** — `FLAGS_VERSION` `2026-10-29.3` aligned with backend |

---

## Remediation backlog (Slice C additions)

| ID | Severity | OWASP | Owner | Action | Status |
| --- | --- | --- | --- | --- | --- |
| FSEC-C-001 | Medium | A02 | 12 | Document backup risk or encrypt local pain blobs | open |
| FSEC-C-002 | Medium | A04 | 12 | Validate/strip pull `area`; prefer server ciphertext | open |
| FSEC-C-003 | Medium | A01 | 12 | Flag subscribers for Today v1/v2 swap | open |
| FSEC-C-004 | Low | A09 | 12 | Jest for `next_action_shown` / extras | open |
| FSEC-C-005 | Low | A04 | 12 | Restore selected area when reopening check-in | open |

Medium items are **not** ship-blockers under the Agent 16 gate. Schedule before public track.

---

## What was not found (negative results)

- No PAR-Q `answers` / `flagged_questions` in `pain_areas`, check-in repository, or pain push beyond enum ids.
- No JWT / refresh token in pain sync, Today analytics, or Slice C `console` usage.
- No pain area id (or free-text pain) in React Navigation params; `CheckIn` is param-less.
- `next_action_shown` cannot carry session names, pain, or health fields — schema is `actionId` enum only; UI params stay on `NextActionCard`.
- `checkin_completed` remains `{}`; pain yes/no is not mirrored into PostHog.
- `collectPainAreasPush` does not include energy/mood/soreness — only pain row metadata + optional `area` for server crypto.
- Wipe path: `DELETE FROM pain_areas` in `deleteAllUsers` + `wipePainAreas()` for SecureStore.
- Sentry init unchanged; Slice C does not attach health metrics to breadcrumbs.
- Export file lifecycle unchanged (cache → share → delete); no write to shared external storage API without user share sheet.

---

## Verdict

**SHIP.** **0 Critical**, **0 High.**

**Report path:** `planing/security-review-frontend-slice-c.md`

Top follow-ups for Agent 12 (non-blocking): validate pain on pull (FSEC-C-002), live flag subscription for Today v2 (FSEC-C-003), and backup/SQLite classification for pain enums (FSEC-C-001). Agent 17 remains responsible for server-side encryption, export content, and owner-only pull.
