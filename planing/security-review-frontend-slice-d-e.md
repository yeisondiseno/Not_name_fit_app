# Frontend Security Review — Slice D + E (Expo React Native)

**Agent:** 16 (Frontend Security)  
**Date:** 2026-10-29  
**Spec:** `planing/TRD.md` §13.3–§13.4, §10.3, §14.1, §14.3; `.claude/references/owasp-frontend-security.md`  
**Method:** Static review of the Slice D + E delta under `front/` (no device DAST, no PostHog Live events, no `npm audit`). Fixes were **not** implemented.  
**Prior:** `planing/security-review-frontend-slice-c.md` **SHIP**. Residual Mediums from A/B/C remain open unless this slice reopens them.  
**Stack:** Expo SDK 57, React Native 0.86, React Navigation 7, expo-secure-store, expo-sqlite (**schema v6**), posthog-react-native ^4.84  
**Conformance:** OWASP ASVS 4.0 Level 2 (mobile-adapted) · Top 10 2021 client-relevant · TRD §14.3  

This is **not** Next.js. Next-only issues (CSP headers, `NEXT_PUBLIC_*` RSC leakage, HttpOnly cookies) are out of scope.

---

## Gate

| | |
| --- | --- |
| **Decision** | **SHIP** |
| **Critical open** | **0** |
| **High open** | **0** |
| **Medium (new, Slice D+E)** | 4 |
| **Low (new, Slice D+E)** | 2 |
| **Slice A/B/C residuals (unchanged)** | Prior backlog counts unchanged unless noted below |
| **Info / accepted residual / ops** | 3 new + prior OPS-1/2, R-5–R-11 |

No Critical or High code findings. **No kcal fields** exist in anchors ruleset, UI, sync payloads, or analytics schema. **Weight** and **protein grams** appear only in on-device UI and SQLite/sync (TRD-classified personal data), never in PostHog. Proposal request/decision ops reuse the §9.4 outbox; health **answers** are not involved. JWT remains in SecureStore.

**Do not treat this as a PostHog project-settings sign-off.** OPS-1 / OPS-2 from Slice A still apply before a production `EXPO_PUBLIC_POSTHOG_KEY`.

---

## Engagement

| Field | Value |
| ----- | ----- |
| Target | **Slice D:** `front/app/nutrition/FoodScreen.tsx`, `NutritionScreen.tsx`, `front/src/nutrition/*` (`computeAnchors.ts`, `foodProfile.ts`, `weightTrend.ts`, `types.ts`, `anchorsRuleset.ts`), `front/src/repositories/bodyWeightRepository.ts`, `front/src/today/TodayAccumulatedSection.tsx` (weight trend), `front/src/sync/engine.ts` (`body_weight_logs` push/pull), `front/src/db/schema.ts` v5, `front/src/flags/defaults.ts` (`slice_d_food_anchors`). **Slice E:** `front/src/plan/proposalService.ts`, `weeklyReviewFlow.ts`, `weeklyReview.ts`, `applyDiff.ts`, `front/src/repositories/proposalRepository.ts`, `front/src/hooks/usePendingProposal.ts`, `front/src/training/ProposalCard.tsx`, `front/app/training/TrainingHomeScreen.tsx`, `front/src/onboarding/outbox.ts` + `onboardingRepository.ts` (`proposal_request` / `proposal_decision`), `front/src/api/proposalsApi.ts`, `front/src/db/schema.ts` v6, `front/src/flags/defaults.ts` (`slice_e_coach_proposals`). |
| Data classes | **Personal:** body weight logs, height/weight in profile JSON, computed protein g/meal (UI), weight-trend percentages; **Personal training:** plan proposal `diff_json`, reason params (counts from user logs); **Health-derived:** screening status, obstetric flag, disordered-eating guardrail blob flag; **Credentials:** JWT (unchanged) |
| Auth | Unchanged from Slice A (OTP → JWT + refresh in SecureStore) |
| Assumptions | Static only. Parity tests read, not re-executed. Backend proposal validator and owner-only `/proposals*` enforcement reviewed via TRD + Agent 17 scope. |

```
[Device RAM]
    |-- SecureStore: tokens, screening.* (incl. obstetric flag cache), pain.active
    |-- SQLite v6 (unencrypted):
    |     body_weight_logs (weight_kg 30–250, measured_on)
    |     users.weight_tracking_locked_at, guardrail_reason_ciphertext (blob)
    |     plan_proposals (diff_json, reason_key, reason_params_json)
    |     onboarding_outbox (proposal_request | proposal_decision payloads)
    |     prior Slice A–C tables
    |-- PostHog file persistence: distinct_id after identify
    `-- TanStack Query memory cache (cleared on wipe)
         |
         | TLS
         v
[FastAPI] -- weight logs + proposals owner-scoped
         +--> /sync/push|pull (body_weight_logs)
         +--> POST /proposals/requests, GET /proposals, POST /proposals/{id}/decision
         +--> PostHog Cloud US (unchanged allow-list — no Slice D/E events)
```

---

## Attack surface (Slice D + E delta)

| Surface | Notes |
| --- | --- |
| Food tab | `NutritionScreen` gates `FoodScreen` vs `NutritionScreenV1` on `useFlag("slice_d_food_anchors")` (default **true**, `FLAGS_VERSION` `2026-10-29.4`). Anchors from local `computeAnchors` twin; optional weight opt-in via `PATCH /profile`. |
| Today accumulated | Weight **trend copy** (weekly % + target band) when `slice_d_food_anchors` && enough logs; empty-state copy otherwise. No raw weight in analytics. |
| Body weight | Client validation 30–250 kg on save; SQLite `CHECK`; sync push sends all rows for user; pull merges by `client_id` / `measured_on`. |
| Guardrails | Obstetric flag hides weight-rate band; `weight_tracking_locked_at` / guardrail ciphertext suppress weight UI; referral banners via i18n keys only. |
| Coach proposals | Weekly review → `requestProposalWithOutbox` → online POST or outbox `proposal_request`. Accept/dismiss → POST or outbox `proposal_decision`; offline optimistic `plan_proposals.status` update. |
| Training UI | `ProposalCard` shows **reason text only** (mapped i18n keys + numeric `reason_params`); **does not render `diffJson`**. Card gated on `slice_e_coach_proposals`. |
| Outbox flush | `useSyncLifecycle` calls `flushOutbox()` before `runFullSync` for active accounts — proposal ops replay with onboarding ops. |
| Sync | `runFullSync` always includes `body_weight_logs` in push/pull (not gated on `slice_d_food_anchors`). Proposals sync via dedicated GET `/proposals`, not pull payload keys. |
| Analytics | **No new events** in Slice D+E; `EVENT_SCHEMA` unchanged. `FoodScreen` / proposal flow emit **zero** `trackEvent` calls. |
| Navigation | `MainTabs` → `Nutrition: undefined`. No weight, anchors, or proposal ids in route params. |
| Wipe | `wipeLocalData` → `deleteAllUsers()` — **does not delete** `body_weight_logs` or `plan_proposals` (see FSEC-DE-001). |

### Slice D+E SQLite inventory (classification)

| Store | Content | Class | Allowed? |
| --- | --- | --- | --- |
| `body_weight_logs.weight_kg` | Daily scale entries | Personal (TRD §14.1) | **Yes** locally + sync; not analytics |
| `users.profile_json` | Includes `weight_kg`, `height_cm`, `weight_tracking_enabled` | Personal | **Yes** (existing profile pattern) |
| `users.guardrail_reason_ciphertext` | Encrypted envelope (server); client uses **presence** for disordered-eating banner | Health-adjacent | **Yes** — UI never decrypts in Slice D code |
| `plan_proposals.diff_json` | Server-validated plan diff | Personal training | **Yes** — offline cache; not shown in card UI |
| `plan_proposals.reason_params_json` | Numeric counts (e.g. `stalled_weeks`) | Personal training (derived) | **Yes** — i18n interpolation only |
| `onboarding_outbox` proposal payloads | `plan_id`, `reason_key`, `reason_params`, `proposal_id`, `decision` | Personal / sync metadata | **Yes** for offline replay; **Medium** enqueue trust (FSEC-DE-002) |

---

## TRD §14.3 control checklist

| # | Control | Result |
| --- | --- | --- |
| 1 | Health answers only in SecureStore; never SQLite / AsyncStorage / nav params / Sentry / release `console` | **PASS for PAR-Q answers.** Slice D+E does not touch answer storage. Weight logs are **personal**, not special-category answers. Nav: no new params. |
| 2 | Analytics allow-list, opt-out, reset, no autocapture/replay/lifecycle; live default-property inspect | **PASS (code)** / **UNVERIFIED (live event)**. No Slice D/E events added; **no kcal/calorie** keys anywhere in `front/src/analytics`. TRD §10.3 “Never sent: weight, height…” still holds — weight appears in UI/SQLite only. |
| 3 | `__DEV__`-only bypasses unreachable in release | **PASS**. No new bypass in D/E. |
| 4 | `EXPO_PUBLIC_*` = PostHog key + public URLs only | **PASS**. No new client env vars. |
| 5 | Export: cache dir → share → delete | **PASS** (unchanged). Export body may include server-side weight logs (Agent 17). |
| 6 | Wipe on sign-out/delete covers SQLite, SecureStore, query cache, PostHog | **FAIL (partial)** — FSEC-DE-001: `deleteAllUsers` omits `body_weight_logs` and `plan_proposals`. |

---

## Focused hunts (this task)

| Hunt | Result | Evidence |
| --- | --- | --- |
| 1. **FoodScreen anchors + weight** | **PASS (product)** / **Medium (ops)** | Anchors from `computeAnchors` + bundled `anchors.v1.json`; no kcal/macros in schema (TRD §13.3). Weight section: opt-in, 30–250 validation, obstetric/lock guardrails. Protein `display_grams_per_meal` in **UI strings only** (`FoodScreen.tsx` i18n). Sync pushes `weight_kg` (expected). Flag gate FSEC-DE-003. |
| 2. **Proposals outbox** | **PASS (pattern)** / **Medium** | Ops `proposal_request` / `proposal_decision` in `outbox.ts` with typed POST bodies. Offline enqueue on retryable errors (`proposalService.ts`). No health answers in payloads. **No enqueue-time schema lock** (FSEC-DE-002, extends FSEC-A-001). Outbox still has **no** `outbox.test.ts`. |
| 3. **No kcal in analytics** | **PASS** | `grep` `kcal` / `calorie` under `front/`: **zero**. `EVENT_SCHEMA` unchanged; D/E modules call no `trackEvent`. TRD §13.3: ruleset has protein g/kg only, not energy targets. |
| 4. Weight in navigation / PostHog | **PASS** | `Nutrition: undefined`. No `trackEvent` in `front/app/nutrition/**` or proposal files. |
| 5. Proposal diff XSS / injection | **PASS** | `ProposalCard` uses `t(reasonKey, reasonParams)` with numeric params filtered in `parseReasonParams`; no `dangerouslySetInnerHTML`. `reason_key` from server mapped to fixed i18n keys. |
| 6. Flag dark launch | **Medium** | UI hidden when flags false, but `usePendingProposal` still calls `syncProposalsFromServer` (FSEC-DE-004). Sync always pushes body weight (same class as Slice C sync vs flag). |
| 7. Pull integrity body weight | **Low** | `applyPullPayload` uses `num(record.weight_kg)` without pre-check; SQLite `CHECK (30–250)` may reject bad server values and fail sync (FSEC-DE-005). |
| 8. Wipe completeness | **Medium** | `userRepository.deleteAllUsers` SQL list ends at `pain_areas`, `sleep_logs`, `outbox`, `users` — **missing** v5/v6 tables (FSEC-DE-001). FK enforcement not enabled in `database.ts`; orphan PII likely remains on disk after logout. |

---

## Findings

### Critical

None.

### High

None.

### Medium

### FSEC-DE-001 — Wipe omits `body_weight_logs` and `plan_proposals` (Medium)

**OWASP:** A02:2021 Cryptographic Failures (data at rest) · **ASVS:** V8.2.2  
**Location:** `front/src/repositories/userRepository.ts` (`deleteAllUsers`, ~213–227)  
**Evidence:** Migration v5/v6 add `body_weight_logs` and `plan_proposals`. Wipe SQL does not `DELETE` either table before `DELETE FROM users`. `wipeLocalData` relies solely on this helper (TRD §14.3 #6).  
**Impact:** After sign-out, delete, or identity change, personal weight history and cached proposal diffs can remain in the unencrypted SQLite file (amplifies FSEC-A-002 backup/extraction risk). New session uses a new `users.id`, so UI may not show stale rows, but **data is not destroyed** as required.  
**PoC:** 1) Log weight on Food tab 2) Profile → Log out 3) Inspect DB file / query `body_weight_logs` — rows persist.  
**Fix (Agent 12):** Add `DELETE FROM body_weight_logs;` and `DELETE FROM plan_proposals;` (order before `users`) in `deleteAllUsers`; add regression test.  
**Retest:** After wipe, both tables empty.

---

### FSEC-DE-002 — Proposal outbox enqueue has no payload schema lock (Medium)

**OWASP:** A04:2021 Insecure Design · **ASVS:** V5.1.1, V13.2.3  
**Location:** `front/src/plan/proposalService.ts` (`enqueueOutbox("proposal_request" | "proposal_decision", …)`), `front/src/onboarding/onboardingRepository.ts` (`enqueueOutbox`)  
**Evidence:** Bodies are stored as arbitrary JSON. `sendOutboxEntry` coerces fields with `String()` / `Number()` but does not allow-list `reason_key`, bound `reason_params`, or `decision`. Same structural gap as FSEC-A-001 for health screening.  
**Impact:** A compromised or buggy caller could queue exfil-sized or malformed payloads; replay sends them to authenticated proposal endpoints (server must reject — client should not trust itself).  
**Fix (Agent 12):** Zod (or hand-rolled) lock at enqueue matching `ProposalRequestBody` / `ProposalDecisionBody`; strip unknown keys; unit tests for proposal ops.  
**Retest:** Enqueue with extra keys → rejected at enqueue, never stored.

---

### FSEC-DE-003 — `slice_d_food_anchors` / `slice_e_coach_proposals` kill-switch does not remount gated UI (Medium)

**OWASP:** A01:2021 Broken Access Control · **ASVS:** V4.1.1 (client UX only)  
**Location:** `front/src/flags/useFlag.ts` (unchanged pattern), `NutritionScreen.tsx`, `TrainingHomeScreen.tsx`, `TodayAccumulatedSection.tsx`  
**Evidence:** Same mechanism as FSEC-B-002 / FSEC-C-003: `useFlag` hydrates once; `refreshFlags` on sync does not force Food v1 / hide proposal card without relaunch. Defaults **true** in `defaults.ts` (`FLAGS_VERSION` `2026-10-29.4`, aligned with backend).  
**Impact:** Product kill-switch via backend flag may not reflect in an already-mounted tab until restart; **not** an auth bypass (server owns proposals and profile).  
**Fix (Agent 12):** Subscribe mounted screens to flag store updates.  
**Retest:** Toggle flag server-side → UI switches without app kill.

---

### FSEC-DE-004 — Proposal fetch runs when coach flag is off (Medium)

**OWASP:** A01 (feature exposure) · **ASVS:** V4.1.1  
**Location:** `front/src/hooks/usePendingProposal.ts` (`reload`, lines 23–24)  
**Evidence:** `runWeeklyReviewIfReady` respects `slice_e_coach_proposals`, but `syncProposalsFromServer` always runs on reload when `userId` is set — including when `TrainingHomeScreen` hides the card (`coachProposals === false`).  
**Impact:** Dark-launch off still hits `GET /proposals` and upserts into `plan_proposals` SQLite (training metadata at rest). Server should gate generation; client should avoid fetch/cache when flag false.  
**Fix (Agent 12):** Guard `syncProposalsFromServer` / hook reload with `getFlag("slice_e_coach_proposals")`.  
**Retest:** Flag off → no `/proposals` call; table not populated from network.

---

### Low

### FSEC-DE-005 — Body-weight pull merge relies on DB CHECK only (Low)

**OWASP:** A04 · **ASVS:** V5.1.1  
**Location:** `front/src/sync/engine.ts` (`applyPullPayload`, weight loop)  
**Evidence:** No client-side clamp before INSERT; out-of-range `weight_kg` from a malformed pull record fails the statement.  
**Fix:** Skip or clamp invalid records; log sync metadata error without crashing full sync.

### FSEC-DE-006 — No Jest coverage for proposal outbox send path (Low)

**OWASP:** A09 · **ASVS:** V8.3.4  
**Location:** `front/src/onboarding/outbox.ts` (proposal branches); no `outbox.test.ts`  
**Fix:** Add tests mirroring health_screening pattern for proposal_request/decision serialization.

---

## Slice A/B/C residuals (not reopened)

Slice D+E does **not** write PAR-Q answers to new tables. Prior findings remain **open** at original severity unless amplified:

| ID | Note vs D+E |
| --- | --- |
| FSEC-A-001 | Still open; proposal ops add enqueue surface (FSEC-DE-002). |
| FSEC-A-002 | **Amplified** — `body_weight_logs` adds personal scale data to the same unencrypted DB (FSEC-DE-001 wipe gap). |
| FSEC-A-003 – A-007, A-008–012 | Unchanged. |
| FSEC-B-001 – B-004 | Still open (plan pull). Accept path triggers `runFullSync` after decision — plan pull behavior unchanged. |
| FSEC-B-002 | Same class as FSEC-DE-003. |
| FSEC-C-001 – C-005 | Unchanged. |

---

## Info / accepted residual / operational

| ID | Item | Notes |
| --- | --- | --- |
| OPS-1 / OPS-2 | PostHog IP discard + live-event inspect | Unchanged. D/E add no events to verify. |
| R-12 | Protein grams in Food UI | TRD allows anchor copy; **not** analytics. Distinct from forbidden calorie budgets. |
| R-13 | Weight sync always on in `runFullSync` | Matches Slice B/C “sync not flag-gated”; server is source of truth. |
| R-14 | Flag defaults `slice_d_food_anchors` / `slice_e_coach_proposals` **true** | Matches backend `2026-10-29.4`; kill-switch = server + FSEC-DE-003/004. |
| R-5 / R-6 | CVE scan blocked; no cert pinning | Unchanged. |

---

## OWASP Top 10 (frontend, Expo RN — Slice D+E)

| ID | Result | Notes |
| --- | --- | --- |
| A01 Broken Access Control | **Pass with Medium** | Flag UI only (FSEC-DE-003/004). Proposals authorized server-side. |
| A02 Cryptographic Failures | **Pass with Medium** | Tokens SecureStore; weight/proposals in plaintext SQLite + incomplete wipe (FSEC-DE-001, A-002). |
| A03 Injection | **Pass** | No HTML/WebView in Food or ProposalCard. |
| A04 Insecure Design | **Pass with Medium** | Outbox trust (FSEC-DE-002); pull weight edge (FSEC-DE-005). |
| A05 Misconfiguration | **Pass** | No new secrets in env. |
| A06 Vulnerable Components | **Blocked** | Audit not executed (R-5). |
| A07 Auth Failures | **Pass** | Unchanged token handling. |
| A08 Integrity | **N/A / Pass** | Proposal diffs trusted from server over TLS; client `validateDiffDocument` for local apply path. |
| A09 Logging & Monitoring | **Pass with Low** | No new analytics; test gap FSEC-DE-006. |
| A10 SSRF | **N/A** | Unchanged. |

---

## ASVS Level 2 sample

| ID | Topic | Result |
| --- | --- | --- |
| V2.7.1 | No secrets in client except public keys | **Pass** |
| V3.2.3 | Session token not in URL | **Pass** |
| V3.3 | Logout clears client session | **Partial** — tokens cleared; SQLite weight/proposals may remain (FSEC-DE-001) |
| V4.1.1 | Access control enforced server-side | **N/A client** — flags are product gates (FSEC-DE-003/004) |
| V5.1.1 | Input validation | **Partial** — weight save validated; outbox enqueue not (FSEC-DE-002) |
| V7.4 | Error messages no sensitive data | **Pass** |
| V8.2.2 | Sensitive data stored securely | **Pass with Medium** — weight at rest + wipe gap |
| V8.3.4 | No sensitive data in logs/analytics | **Pass** — **no kcal**; no weight in PostHog schema |
| V13.2.3 | Excess / untrusted payload | **Fail (outbox enqueue)** — FSEC-DE-002 |
| V14.1 | Build config | **Pass** — `FLAGS_VERSION` `2026-10-29.4` aligned with backend |

---

## Remediation backlog (Slice D+E additions)

| ID | Severity | OWASP | Owner | Action | Status |
| --- | --- | --- | --- | --- | --- |
| FSEC-DE-001 | Medium | A02 | 12 | Delete `body_weight_logs` + `plan_proposals` on wipe | open |
| FSEC-DE-002 | Medium | A04 | 12 | Schema-lock proposal outbox payloads + tests | open |
| FSEC-DE-003 | Medium | A01 | 12 | Live flag subscription for Food / proposals / Today trend | open |
| FSEC-DE-004 | Medium | A01 | 12 | Skip `GET /proposals` when `slice_e_coach_proposals` false | open |
| FSEC-DE-005 | Low | A04 | 12 | Validate/clamp weight on pull merge | open |
| FSEC-DE-006 | Low | A09 | 12 | Jest for proposal outbox branches | open |

Medium items are **not** ship-blockers under the Agent 16 gate. Schedule before public track; **fix FSEC-DE-001 before marketing “delete my data” claims.**

---

## What was not found (negative results)

- No `kcal`, calorie budgets, or macro tracking fields in ruleset, `computeAnchors`, Food UI, sync, or analytics.
- No new PostHog events or properties in Slice D+E; `trackEvent` not called from Food or proposal modules.
- No body weight, height, anchor percentages, or proposal ids in React Navigation params.
- No PAR-Q `answers` in outbox proposal payloads, `body_weight_logs`, or `plan_proposals`.
- No JWT / refresh token in nutrition or proposal code paths (grep on `front/app/nutrition/**`, `front/src/plan/proposal*`, `front/src/nutrition/**`).
- `ProposalCard` does not surface raw `diffJson` (reduces accidental shoulder-surfing of full prescription delta in UI).
- Weight logging validates 30–250 kg before persist; matches server CHECK.
- Obstetric and disordered-eating guardrails suppress weight-rate UI and can block tracking opt-in.
- Outbox replay for proposals shares the same flush path as onboarding (TLS + bearer token via existing client).

---

## Verdict

**SHIP.** **0 Critical**, **0 High.**

**Report path:** `planing/security-review-frontend-slice-d-e.md`

Top follow-ups for Agent 12 (non-blocking but prioritize DE-001): extend wipe SQL for v5/v6 tables, lock proposal outbox payloads, and gate proposal sync on `slice_e_coach_proposals`. Agent 17 remains responsible for owner-only proposal APIs, server-side diff validation, and export contents including body-weight logs.

---

## Security folder note

Canonical slice write-up lives in `planing/` (consistent with Slice A–C frontend reviews). Update `security/remediation-backlog.md` when the team consolidates frontend backlog entries.
