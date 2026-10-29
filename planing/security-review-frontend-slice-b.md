# Frontend Security Review — Slice B (Expo React Native)

**Agent:** 16 (Frontend Security)
**Date:** 2026-10-29
**Spec:** `planing/TRD.md` §9, §10, §14.3, §6 Slice B plan tables; `.claude/references/owasp-frontend-security.md`
**Method:** Static review of the Slice B delta under `front/` (no device DAST, no PostHog Live events). Fixes were **not** implemented.
**Prior:** `planing/security-review-frontend-slice-a.md` **SHIP**. Residual Mediums from A remain residual unless Slice B reopens them.
**Stack:** Expo SDK 57, React Native 0.86, React Navigation 7, expo-secure-store, expo-sqlite (schema v3), posthog-react-native ^4.84
**Conformance:** OWASP ASVS 4.0 Level 2 (mobile-adapted) · Top 10 2021 client-relevant · MASVS storage (tokens / special-category health vs personal training data)

This is **not** Next.js. Next-only issues (CSP headers, `NEXT_PUBLIC_*` RSC leakage, HttpOnly cookies) are out of scope.

---

## Gate

| | |
| --- | --- |
| **Decision** | **SHIP** |
| **Critical open** | **0** |
| **High open** | **0** |
| **Medium (new, Slice B)** | 4 |
| **Low (new, Slice B)** | 3 |
| **Slice A residuals (unchanged)** | 7 Medium + 5 Low + 6 info/ops |
| **Info / accepted residual / ops** | 4 new + prior OPS-1/2, R-1–R-6 |

No Critical or High code findings. PAR-Q **answers** are not written into plan snapshots, session rows, analytics, navigation params, or release `console`. Tokens stay in SecureStore. New PostHog events are allow-listed (`plan_generated` has no properties; `session_logged` is `{ outcome, band }` enums only). Training deep-link surface is an in-memory `sessionClientId`. SQLite v3 plan tables hold personal training data plus **effective screening status** (TRD-allowed), not questionnaire answers.

**Do not treat this as a PostHog project-settings sign-off.** OPS-1 / OPS-2 from Slice A still apply before a production `EXPO_PUBLIC_POSTHOG_KEY`.

---

## Engagement

| Field | Value |
| ----- | ----- |
| Target | Slice B delta: `front/src/plan/*`, `front/src/sync/planSync.ts`, `front/src/sync/engine.ts`, `front/app/training/*`, `front/src/navigation/TrainingStack.tsx`, `front/src/navigation/MainTabs.tsx`, `front/src/analytics/events.ts`, `front/src/db/schema.ts` v3, `front/src/flags/defaults.ts` |
| Data classes | Special-category health (PAR-Q answers — SecureStore only); health-**derived** status (`effective_screening_status`, `account_state = active_limited`); personal training data (plan inputs, session prescriptions, loads/reps/RIR); credentials (JWT — unchanged) |
| Auth | Unchanged from Slice A (OTP → JWT + refresh in SecureStore) |
| Assumptions | Static only. Jest files were read, not re-executed. Dependency CVE scan remains **BLOCKED**. PostHog Live events were **not** inspected. Agent 17 owns owner-only `/sync/pull` and `/sync/push` authorization. |

```
[Device RAM]
    |-- SecureStore: tokens, screening.pending.*, screening.current (status, flagged ids — no answers in current)
    |-- SQLite v3 (unencrypted): users, outbox, logs,
    |     training_plans.inputs_snapshot (profile fields + recurring + effective_screening_status),
    |     plan_sessions.exercises (prescription JSON), exercise_logs (load/reps/rir)
    |-- PostHog file persistence: distinct_id after identify
    `-- TanStack Query memory cache (cleared on wipe)
         |
         | TLS
         v
[FastAPI] -- health answers in POST /health-screenings only
         +--> POST /onboarding/complete (server generates plan if flag ∧ cleared)
         +--> /sync/push|/sync/pull (plans, sessions, workout extra columns, exercise_logs)
         +--> PostHog Cloud US (allow-listed events, analytics_id)
```

---

## Attack surface (Slice B delta)

| Surface | Notes |
| --- | --- |
| Training UI | `TrainingStack`: Home, Session `{ sessionClientId }`, Week, Plan, History, LogAnother. Mounted as the Exercise tab iff `useFlag("slice_b_guided_plan")`. |
| Plan engine | Client `generatePlan` / `adjustSession` / canonical SHA-256; persist to SQLite; no dedicated generate HTTP API. |
| Sync | `collectPlanPush` / `applyPlanPull`. Workout unique-per-day index **dropped**. Multiple sessions per day allowed. |
| Analytics | New events `plan_generated` (empty schema) and `session_logged` `{ outcome, band }`. Same allow-list sanitizer. |
| Flags | `slice_b_guided_plan` default **true**; `FLAGS_VERSION` `2026-10-29.2` (matches `back/app/modules/config/flags.py`). |
| Deep links | `NavigationContainer` has **no** `linking` prop. `app.json` has no custom URL scheme. Session payload is not a route param. |
| Storage | New tables `training_plans`, `plan_sessions`, `exercise_logs`; `workout_logs` extra columns. Screening still SecureStore. |
| Wipe | `deleteAllUsers` now `DELETE`s `exercise_logs`, `plan_sessions`, `training_plans` before `users`. |

### Slice B SQLite inventory (classification)

| Store | Content | Class | Allowed? |
| --- | --- | --- | --- |
| `training_plans.inputs_snapshot` | Canonical JSON of goal, experience, days, minutes, equipment, weekdays, recurring activities, `effective_screening_status`. **No answers key on the write path.** | Personal + health-**derived** status | Yes (TRD §6 Slice B / §14.1 plaintext-for-gating) |
| `training_plans.inputs_hash` / `output_hash` | SHA-256 hex | Non-sensitive | Yes |
| `plan_sessions.exercises` | Prescription catalog ids, `name_key`, sets/reps/RIR | Personal training | Yes |
| `exercise_logs` | `exercise_id`, load_kg, reps, rir | Personal training | Yes |
| `workout_logs.outcome` / `band_applied` / `source` / `plan_session_client_id` | Session log metadata | Personal / recovery-derived band | Yes |
| `screening.pending.*` | PAR-Q answers | Special-category | SecureStore only (unchanged) |
| `screening.current` | Status, flagged ids, obstetric flag | Health-derived | SecureStore (unchanged) |

---

## TRD §14.3 control checklist

| # | Control | Result |
| --- | --- | --- |
| 1 | Health answers only in SecureStore; never SQLite / AsyncStorage / nav params / Sentry breadcrumbs / release `console` | **PASS** (current path). Plan write path allow-lists snapshot fields (`persist.ts` `inputsForHash`). `generatePlan` embeds `screening: { status }` only and that object is **hashed**, not stored as a full-plan JSON blob. Nav param = `sessionClientId`. AsyncStorage unused. Sentry package still absent. Pull path has **no** snapshot stripper (Medium FSEC-B-001). |
| 2 | Analytics allow-list, opt-out before identify, opt-out on Blocked, `reset()` on sign-out/delete, no autocapture/replay/lifecycle; live default-property inspect | **PASS (code)** / **UNVERIFIED (live event)**. New events are in `EVENT_SCHEMA`; extras drop the event in production. Live inspect still OPS-2. |
| 3 | `__DEV__`-only mock verify + offline Identify | **PASS**. Unchanged; Slice B added no new `__DEV__` bypass. |
| 4 | `EXPO_PUBLIC_*` = PostHog project key + public URLs; no `phx_`, no API secrets | **PASS**. No new client env vars in Slice B. |
| 5 | Export to cache dir, share, delete; never shared storage | **PASS**. Unchanged. Export body is server-shaped (Agent 17). |
| 6 | Wipe on sign-out, delete, identity change: SQLite, SecureStore, query cache, PostHog | **PASS**. New plan tables are included in `deleteAllUsers`. |

### Focused hunts (this task)

| Hunt | Result | Evidence |
| --- | --- | --- |
| 1. Tokens / JWT in logs, analytics, Sentry | **PASS** | No Slice B `console.*` of tokens. `trackEvent` cannot accept token keys (unknown props drop the event). `@sentry/react-native` still not in `package.json`. `apiRequest` does not log `Authorization`. |
| 2. PAR-Q answers not in plan snapshots, analytics, or logs | **PASS** (write path) | `front/src/plan/` grep `answers` / `flagged_questions` / `parq` = **zero**. `inputsForHash` copies eight typed fields. Analytics schemas have no answer keys. Screening answers still go SecureStore → `outboxHealth` at POST time. |
| 3. PostHog `plan_generated` / `session_logged` allow-list | **PASS** | `plan_generated: {}` — any property fails closed. `session_logged: { outcome: done\|adjusted\|skipped\|replaced, band: green\|yellow\|red }`. Call sites: `trackEvent("plan_generated")`; `trackEvent("session_logged", { outcome, band })`. No exercise names, loads, or health answers. |
| 4. Deep links / nav params leaking session payloads | **PASS** | `TrainingSession: { sessionClientId: string }` only. Row + exercises loaded from SQLite by `(userId, clientId)`. No `linking` config. |
| 5. SQLite vs SecureStore classification | **PASS** | Plan rows are personal training data + `effective_screening_status`. Special-category answers remain SecureStore. Unencrypted SQLite for plans is the TRD design (extends residual R-1). |
| 6. Client trusting pulled plans from another user | **PASS (client boundary)** / **Agent 17** | `applyPlanPull(userId, payload)` always binds rows to the **local** signed-in `userId` and ignores any payload `user_id`. Ownership is the authenticated pull. Blind merge + unvalidated snapshot → Medium FSEC-B-001 / FSEC-B-004. Not a client-side IDOR by itself. |
| 7. Flag bypass: UI hidden but APIs still called | **PASS for complete** / **note** | `POST /onboarding/complete` always runs via outbox (server is source of truth). Flag gates local `persistGeneratedPlan` and the Training tab. `runFullSync` **always** includes `training_plans` / `plan_sessions` / `exercise_logs` keys (empty if none). `useFlag` does not subscribe to `refreshFlags` (Medium FSEC-B-002). |
| 8. TRD §14.3 frontend notes | **PASS** with Mediums above | See checklist. |

---

## Findings

### Critical

None.

### High

None.

---

### FSEC-B-001 — Sync pull writes plan snapshots with no schema lock (Medium)

**OWASP:** A04:2021 Insecure Design · **ASVS:** V8.3.4 / V13.2.3
**Location:** `front/src/sync/planSync.ts` (`applyPlanPull`, `snapshotText`, `exercisesText`)
**Evidence:** The **local** persist path allow-lists snapshot keys:

```14:23:front/src/plan/persist.ts
const inputsForHash = (inputs: GeneratePlanInputs): Omit<GeneratePlanInputs, "starts_on"> => ({
  goal: inputs.goal,
  training_status: inputs.training_status,
  days_per_week: inputs.days_per_week,
  session_minutes: inputs.session_minutes,
  equipment: inputs.equipment,
  training_weekdays: inputs.training_weekdays,
  recurring_activities: inputs.recurring_activities,
  effective_screening_status: inputs.effective_screening_status,
});
```

Pull does not. `snapshotText` JSON-stringifies whatever `inputs_snapshot` the server (or a tampered response) sent, including extra keys such as `answers`:

```26:31:front/src/sync/planSync.ts
const snapshotText = (value: unknown): string => {
  if (typeof value === "string") {
    return value;
  }
  return canonicalJson(value ?? {});
};
```

**Impact:** Special-category PAR-Q answers would land in unencrypted SQLite `training_plans.inputs_snapshot` and be re-pushed on the next `/sync/push` if they ever appeared on a pull record. The current generator and `POST /onboarding/complete` Python twin (`effective_screening_status` only) do **not** emit answers. Same class of defect as FSEC-A-001 (outbox trusts caller).
**PoC:** Static: `applyPlanPull` with `inputs_snapshot: { effective_screening_status: "cleared", answers: { q1: true } }` → SQLite contains `answers`. Runtime: after pull, `SELECT inputs_snapshot FROM training_plans` must not contain `"answers"`.
**Fix (Agent 12):** Parse pull snapshots with the same allow-list as `inputsForHash`; drop unknown keys; reject / skip records that contain `answers` or `flagged_questions`. Add a Jest case.
**Retest:** Pull fixture with extra `answers` key is stored without that key (or the row is skipped).

---

### FSEC-B-002 — `slice_b_guided_plan` kill-switch does not update a mounted UI (Medium)

**OWASP:** A01:2021 Broken Access Control · **ASVS:** V4.1.1
**Location:** `front/src/flags/useFlag.ts`; `front/src/navigation/MainTabs.tsx`; `front/src/hooks/useSyncLifecycle.ts`; `front/src/sync/engine.ts`
**Evidence:** `useFlag` reads `getFlag()` once, then `hydrateFlagsFromCache` in `useEffect`. It never subscribes to `refreshFlags()` (which mutates the module-level `cached` map). Bootstrap paints Main **before** `refreshFlags` returns:

```18:42:front/src/hooks/useBootstrapSession.ts
      await hydrateFlagsFromCache();
      // ...
      setReady(true);
      const token = await getAccessToken();
      if (token) {
        await refreshFlags().catch(() => undefined);
```

`runFullSync` always collects and pushes plan collections, including when the Exercise tab is the v1 `ExerciseScreen`. Outbox `complete` still calls `completeOnboarding` regardless of the flag (correct — server is source of truth).
**Impact:** Hidden UI is not authorization (TRD). A server kill-switch to `false` leaves the Training tab visible until remount if the disk cache still says `true`. Plan rows still sync. Not a health-answer leak; not an auth bypass. Server must ignore / 403 plan entities when the flag is off (Agent 17).
**PoC:** Cache `{ slice_b_guided_plan: true }`, start the app, then serve flags with the flag `false`. Training tab remains until process restart.
**Fix (Agent 12):** Notify flag subscribers after `refreshFlags`; `useFlag` must re-render. Optionally skip `training_plans` / `plan_sessions` / `exercise_logs` in `collectPushPayload` when the flag is off **and** document that the server still enforces.
**Retest:** Flip the flag on a running session without killing the process → Exercise tab swaps without relaunch.

---

### FSEC-B-003 — Plan persist fail-opens to `cleared` when screening cache is missing (Medium)

**OWASP:** A04:2021 Insecure Design · **ASVS:** V4.1.1 / V8.3.4
**Location:** `front/app/onboarding/PlanRevealScreen.tsx`; `front/src/plan/persist.ts`
**Evidence:** Reveal treats anything other than `effective_status === "limited"` as cleared, including `getCurrentScreening() === null`:

```41:47:front/app/onboarding/PlanRevealScreen.tsx
      const screening = await getCurrentScreening();
      // ...
      setLimited(screening?.effective_status === "limited");
```

```112:115:front/app/onboarding/PlanRevealScreen.tsx
          effective_screening_status: (limited ? "limited" : "cleared") as "limited" | "cleared",
          starts_on: todayIsoDate(),
        };
        await persistGeneratedPlan(user.id, inputs, generatePlan(inputs));
```

`persistGeneratedPlan` trusts the caller’s `effective_screening_status`; it does not re-read SecureStore. It **does** refuse persist when status is not `"cleared"` (limited users get no local plan — good). HealthCheck (screen 2, both variants) writes `screening.current` before navigation, so the happy path is covered.
**Impact:** A missing `screening.current` at Reveal (failed SecureStore read, future `THIS_DEVICE_ONLY` + Android backup restore of SQLite only — FSEC-A-002) generates and stores a **full** strength plan and fires `plan_generated`. Safety-adjacent; not an answers leak.
**PoC:** Delete `screening.current`, open PlanReveal, tap Start, inspect `training_plans` — a full mesocycle is stored with `effective_screening_status: "cleared"`.
**Fix (Agent 12):** Fail **closed**: persist only when `getCurrentScreening()?.effective_status === "cleared"`; otherwise light plan / no persist. Re-read SecureStore inside `persistGeneratedPlan`.
**Retest:** Null screening cache → no `training_plans` row (or light-only) and no `plan_generated`.

---

### FSEC-B-004 — Pull merge coerces unknown plan status to `active` (Medium)

**OWASP:** A01:2021 · **ASVS:** V13.2.3
**Location:** `front/src/sync/planSync.ts` (`applyPlanPull`)
**Evidence:**

```123:140:front/src/sync/planSync.ts
  const incomingActive = plans.find(
    (record) => record.status === "active" && !record.deleted_at,
  );
  if (incomingActive) {
    const local = await getActivePlan(userId);
    if (local && local.clientId !== str(incomingActive.client_id)) {
      await supersedeActivePlans(userId);
    }
  }
  // ...
      status: record.status === "superseded" ? "superseded" : "active",
```

Any non-`superseded` value becomes `active`. Payload `user_id` is ignored; rows are stamped with the local user. Combined with FSEC-B-001, a confused pull (backend IDOR or unsigned body) becomes “this user’s active plan”.
**Impact:** Client is not the ownership boundary — **Agent 17 must keep `/sync/pull` owner-only**. Frontend defect is integrity: a malformed status or foreign client_id is adopted as the active mesocycle (exercise prescriptions, later loads). Not a token/health-answer leak.
**PoC:** Pull `{ training_plans: [{ client_id: "<other>", status: "draft", inputs_snapshot: {…} }] }` → stored as `status = active` for the current user (unique index may throw if another active exists).
**Fix (Agent 12):** Allow-list `status ∈ { active, superseded }`; skip unknown. Optionally skip records whose `user_id` (if present) ≠ local user. Prefer last-write-wins on `updated_at` rather than mapping everything to active.
**Retest:** `status: "draft"` is skipped; two actives do not violate `uq_training_plans_active` via silent coercion.

---

## Low

### FSEC-B-005 — New analytics events are not covered by `events.test.ts`

**OWASP:** A09 · **ASVS:** V8.3.4
**Location:** `front/src/analytics/__tests__/events.test.ts`
**Evidence:** Schema includes `plan_generated` and `session_logged`, but tests still only exercise onboarding + `checkin_completed`. The shared sanitizer would drop extras; this is a regression net, not a current leak.
**Fix:** Assert `trackEvent("session_logged", { outcome: "done", band: "green", exercise: "squat" })` captures nothing in production mode; `trackEvent("plan_generated", { template: "x" })` captures nothing; happy path captures `{ outcome, band }` only.

### FSEC-B-006 — `active_limited` hides today’s card only

**OWASP:** A01 / A04
**Location:** `front/app/training/TrainingHomeScreen.tsx`; `TrainingWeekScreen.tsx`; `SessionScreen.tsx`
**Evidence:** Home switches the hero to light copy when `accountState === "active_limited"`, but Week / Plan / History / missed-session actions stay enabled. A user who was cleared (plan persisted) then redoes PAR-Q to limited can still open and log strength sessions from Week. `persistGeneratedPlan` does not supersede on limited. Server screening status must remain the enforcement point.
**Fix:** If `accountState === "active_limited"` (or SecureStore `effective_status !== "cleared"`), disable session logging and/or supersede the active plan (server twin should already stop generating). Treat Week/Plan as read-only history.

### FSEC-B-007 — `session_logged` is skipped when `bandApplied` is null

**OWASP:** A09 (coverage, not leakage)
**Location:** `front/src/plan/sessionLog.ts`
**Evidence:** `if (input.bandApplied) { trackEvent("session_logged", …) }`. Recurring / skip paths always pass a band today (`recovery?.band ?? "green"`). A future caller omitting band silently drops the funnel event. Not a PII issue.
**Fix:** Require `band` in the type; or emit `session_logged` with a schema that allows omitting band only if product wants that.

---

## Slice A residuals (not reopened)

Slice B does **not** write health answers to the outbox, SQLite, or nav params. A-items stay **open** at their original severity.

| ID | Severity | Status vs Slice B |
| --- | --- | --- |
| FSEC-A-001 | Medium | Still open (`outbox.test.ts` still missing). Plan persist is a **separate** snapshot lock (see FSEC-B-001). |
| FSEC-A-002 | Medium | Still open. Slice B **adds** plan PII (loads, prescriptions) to the unencrypted DB that Auto Backup may copy. |
| FSEC-A-003 | Medium | Still open. New events inherit the same default-property / host / `phc_` gaps. |
| FSEC-A-004 | Medium | Still open. Sentry stub unchanged; package still absent. |
| FSEC-A-005 | Medium | Still open. Zod still unused on onboarding Continue. |
| FSEC-A-006 | Medium | Still open. Identify 404/409 copy unchanged. |
| FSEC-A-007 | Medium | Still open. Under-18 local persist unchanged. |
| FSEC-A-008–012 | Low | Unchanged. |

A-002 is **amplified** (more personal training data in the same unencrypted file) but not upgraded to High: loads/prescriptions are not special-category under TRD §14.1.

---

## Info / accepted residual / operational

| ID | Item | Notes |
| --- | --- | --- |
| OPS-1 / OPS-2 | PostHog discard IP + live-event inspect | Unchanged. Do this before a production key. New events must appear in that live capture. |
| R-1b | Plan + exercise logs in unencrypted SQLite | Explicit TRD Slice B design. Answers remain the SecureStore exception. |
| R-7 | Client sync merge trusts authenticated pull | Standard. Agent 17: owner-only pull/push; no cross-user client_ids. |
| R-8 | Flag default `true` | Matches backend `FLAGS_VERSION` `2026-10-29.2`. Kill-switch is server + FSEC-B-002. |
| R-5 / R-6 | CVE scan blocked; no cert pinning | Unchanged. |

---

## OWASP Top 10 (frontend, Expo RN — Slice B)

| ID | Result | Notes |
| --- | --- | --- |
| A01 Broken Access Control | **Pass with Medium** | Complete is server-gated. Training tab is flag UI only (FSEC-B-002). Limited hero is not a hard gate (FSEC-B-006). Pull ownership is server-side (FSEC-B-004). |
| A02 Cryptographic Failures | **Pass with residual A-002** | Tokens still SecureStore; plan data plaintext SQLite by design. |
| A03 Injection | **Pass** | No WebView / `eval` / HTML. Session ids are parameterized SQLite lookups. |
| A04 Insecure Design | **Pass with Medium** | Answers not in snapshots on the write path; pull/persist fail-open (FSEC-B-001, FSEC-B-003). |
| A05 Misconfiguration | **Pass** | No new `__DEV__` bypass; no new `EXPO_PUBLIC_*` secrets. |
| A06 Vulnerable Components | **Blocked** | Audit not executed here (R-5). |
| A07 Auth Failures | **Pass** | Unchanged token handling; wipe includes new tables. |
| A08 Integrity | **N/A / Pass** | No CDN scripts. Pull body is unsigned (accepted with TLS residual R-6). |
| A09 Logging & Monitoring | **Pass with Medium** | New events allow-listed; live event still unverified (A-003); tests lag (FSEC-B-005). |
| A10 SSRF | **N/A** | Unchanged. |

---

## ASVS Level 2 sample

| ID | Topic | Result |
| --- | --- | --- |
| V2.7.1 | No secrets in client except public keys | **Pass** |
| V3.2.3 | Session token not in URL | **Pass** — `sessionClientId` is a local UUID, not a JWT |
| V3.3 | Logout clears client session | **Pass** — wipe deletes plan tables |
| V4.1.1 | Access control enforced server-side | **N/A client** — flag/limited UI is not authz (FSEC-B-002/006) |
| V5.1.1 | Input validation | **Fail (client, residual A-005)**; plan persist allow-lists keys |
| V7.4 | Error messages no sensitive data | **Pass** — training uses i18n / generic snackbars |
| V8.2.2 | Sensitive data stored securely | **Pass with Medium** — answers SecureStore; plans SQLite; backups residual A-002 |
| V8.3.4 | No sensitive data in logs/analytics | **Pass (code)** for answers/tokens; live event unverified |
| V13.2.3 | Mass assignment / excess payload | **Fail (pull)** — FSEC-B-001/004. **Pass (persist write path)** |
| V14.1 | Build config | **Pass** — flag version aligned with backend |

---

## Remediation backlog

| ID | Severity | OWASP | Owner | Action | Status |
| --- | --- | --- | --- | --- | --- |
| FSEC-B-001 | Medium | A04 | 12 | Allow-list / strip pull `inputs_snapshot`; reject `answers` | open |
| FSEC-B-002 | Medium | A01 | 12 | Flag subscribers so kill-switch remounts UI | open |
| FSEC-B-003 | Medium | A04 | 12 | Fail-closed persist unless SecureStore status is `cleared` | open |
| FSEC-B-004 | Medium | A01 | 12 | Allow-list plan `status`; skip unknown / foreign ids | open |
| FSEC-B-005 | Low | A09 | 12 | Jest for `plan_generated` / `session_logged` extras | open |
| FSEC-B-006 | Low | A01 | 12 | Limited accounts: read-only plan / supersede | open |
| FSEC-B-007 | Low | A09 | 12 | Don’t silently skip `session_logged` when band is null | open |
| FSEC-A-001–007 | Medium | (see Slice A) | 12 | Unchanged residuals | open |
| FSEC-A-008–012 | Low | (see Slice A) | 12 | Unchanged residuals | open |

Medium items are **not** ship-blockers under the Agent 16 gate. They should be scheduled before a public track.

---

## What was not found (negative results)

- No PAR-Q `answers` in `front/src/plan/**`, plan fixtures, or `inputs_snapshot` construction.
- No JWT / refresh token in analytics schemas, plan sync payloads, or Slice B logs.
- No session object, exercise list, or load in navigation params — `sessionClientId` only.
- No React Navigation `linking` config and no custom URL scheme in `app.json`.
- `plan_generated` has an empty property schema (fail-closed on extras). `session_logged` properties are enumerated enums; call sites pass only those keys.
- `persistGeneratedPlan` no-ops when status ≠ `cleared` (limited users do not store a strength plan at Reveal).
- Workout unique-per-day index is dropped; pull/upsert of workouts is by `client_id`, not `(user_id, date)`.
- `wipeLocalData` → `deleteAllUsers` deletes `exercise_logs`, `plan_sessions`, `training_plans`.
- Flag default `true` and `FLAGS_VERSION` `2026-10-29.2` match the backend module.
- Complete onboarding still goes through the outbox to the server whether or not the flag is on.

---

## Verdict

**SHIP.** 0 Critical, 0 High.

Top follow-ups for Agent 12 (non-blocking): lock pull snapshots the same way persist already locks writes (FSEC-B-001), make the guided-plan flag a live subscriber (FSEC-B-002), and fail-closed when `screening.current` is missing (FSEC-B-003). Agent 17 remains the ownership boundary for `/sync/pull` plan rows.
