# Frontend Security Audit Report — Sleep Module Extension

**Date:** 2026-08-11  
**Auditor:** Agent 16 (Frontend Security)  
**Diff reviewed:** Uncommitted sleep-module frontend changes  
**Gate:** **RELEASE NOT BLOCKED** (no open Critical/High from this scope)

---

## Executive Summary

The sleep module extension is **acceptable to ship from a frontend security gate** (no Critical/High). Android alarm intents use `SKIP_UI: false` and static i18n labels today — no active intent-injection exploit path. Main gaps are **Medium**: sleep-schedule data in local notification bodies (lock-screen leakage) and client pull sync overwriting local sleep fields (including `saw_sunlight`) without `updated_at` last-write-wins. Defense-in-depth items (alarm extra validation, notification redaction) are **Low**.

---

## Findings

### SEC-FE-015 — Sleep schedule exposed in local notification body (Medium)

**OWASP:** A04:2021 Insecure Design / A02:2021 Sensitive Data Exposure  
**ASVS:** V8.3.4  
**Location:** `front/app/sleep/SleepScreen.tsx:120-122` → `front/src/notifications/sleepReminders.ts:23-25`  
**Evidence:**

```typescript
const body = kind === "bedtime" ? bedtimeHint : t("baselineHint", { hours: targetSleepHours });
await syncSleepReminderFallback(kind, time, title, body);
```

- `bedtimeHint` resolves to `"Suggested bedtime: {{time}}"` (en) with computed bedtime
- Wake fallback body: `"Target: {{hours}} h"`
- `expo-notifications` schedules with no `privacy` / sensitive flag; `push.ts` handler shows banner + list

**Impact:** Anyone with physical access to a locked device can read sleep targets and bedtime from notification previews (health-adjacent PII on lock screen).

**PoC:**
1. Set bedtime alarm on Android dev client (non–Expo Go)
2. Trigger fallback path or wait for scheduled notification
3. Lock device → observe notification shade preview with bedtime/target hours

**Fix (Agent 12):** Use generic copy on lock screen (e.g. `"Time to wind down"` / `"Wake-up reminder"`) or platform-sensitive notification options; keep detailed hints in-app only.

**Retest:** Notification preview on locked device shows no specific times/hours.

---

### SEC-FE-016 — Client pull sync overwrites sleep fields without `updated_at` LWW (Medium)

**OWASP:** A08:2021 Software and Data Integrity Failures  
**ASVS:** V8.1.1  
**Location:** `front/src/sync/engine.ts:108-131` (`applyPullPayload` sleep upsert)  
**Evidence:**

- Server upsert uses `where=SleepLog.updated_at <= stmt.excluded.updated_at` (`back/app/modules/logs/sync_service.py:51`)
- Client `ON CONFLICT(user_id, date) DO UPDATE` always applies pulled `hours`, `quality`, `saw_sunlight` with no timestamp guard
- New field `saw_sunlight` follows same pattern

**Impact:** Stale or tampered pull payload can silently revert newer local `saw_sunlight` (and other sleep fields), affecting recovery index inputs and user-visible history until next local edit/sync.

**PoC:**
1. Device A logs `saw_sunlight=true`, `updated_at=T2`
2. Pull returns same date with `saw_sunlight=false`, `updated_at=T1` (stale)
3. Client overwrites local row to `false`

**Fix (Agent 12):** Mirror server LWW in `applyPullPayload` (compare `updated_at` before update); optionally validate boolean type for `saw_sunlight`. Backend type validation → Agent 14.

**Retest:** Stale pull record does not overwrite newer local sleep log.

---

### SEC-FE-017 — Alarm intent extras lack validation (Low)

**OWASP:** A03:2021 Injection (defense in depth)  
**ASVS:** V5.1.1  
**Location:** `front/src/notifications/alarms.ts:9-27`  
**Evidence:**

- `openSetAlarmIntent(hour, minute, label)` passes values directly to `android.intent.extra.alarm.*`
- No range checks on hour/minute; `parseTimeParts` can yield `NaN` from malformed profile `desired_wake_time`
- `label` has no max-length or character filter (API is public; current caller uses i18n only)

**Impact:** No active injection today (label is static i18n; `SKIP_UI: false` requires user confirmation in Clock). Future reuse with user/remote strings could display attacker-controlled alarm labels; malformed times may confuse Clock app.

**PoC:** Set profile wake time to `"99:99"`, tap Set wake alarm → intent extras include invalid hour/minute.

**Fix:** Clamp/validate hour (0–23), minute (0–59); truncate/sanitize `label` (e.g. max 64 chars, strip control chars); reject invalid times before intent.

**Retest:** Invalid profile times block intent launch with user-facing error; fuzz label does not crash Clock.

---

### SEC-FE-018 — Pulled `saw_sunlight` coerced via truthiness (Low)

**OWASP:** A08:2021 Software and Data Integrity Failures  
**ASVS:** V5.1.1  
**Location:** `front/src/sync/engine.ts:124-128`  
**Evidence:** `record.saw_sunlight ? 1 : 0` treats non-boolean truthy strings as `true`.  
**Impact:** Low — requires compromised/trusted server payload; affects local boolean only.  
**Fix:** Strict boolean/null check (`typeof record.saw_sunlight === 'boolean'`).  
**Retest:** Pull with `"saw_sunlight": "yes"` stored as `null` or rejected.

---

## Explicit Non-Findings

| Area | Result |
| ---- | ------ |
| Intent injection (active) | Alarm `label` from i18n keys `setBedtimeAlarm` / `setWakeAlarm` only — not user free text |
| DND intent hijacking | Hardcoded system settings action; no user-controlled action URI |
| XSS / WebView | No HTML sinks in sleep module |
| Secrets in bundle | No new `EXPO_PUBLIC_*` or tokens |
| Night mode hook | Schedule-driven UI theming only; no auth bypass |
| `openDndSettingsIntent` | Standard settings deep link; user grants policy access explicitly |

---

## Severity Summary

| Severity | Count | Release block? |
| -------- | ----- | -------------- |
| Critical | 0 | — |
| High | 0 | — |
| Medium | 2 (SEC-FE-015, SEC-FE-016) | No (policy: block Critical/High only) |
| Low | 2 (SEC-FE-017, SEC-FE-018) | No |

**Decision: RELEASE NOT BLOCKED** for sleep-module frontend scope. Address Medium items before production if health-data minimization is a product requirement.
