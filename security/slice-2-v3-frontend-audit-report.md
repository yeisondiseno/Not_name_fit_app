# Frontend Security Audit — Slice 2 v3 (Training setup)

**Date:** 2026-11-16  
**Auditor:** Agent 16 (Frontend Security)  
**Scope:** Client training setup stack, shared `HealthCheck`, setup/outbox, analytics v3 allow-list, `TodaySetupSection`, gates  
**Conformance:** OWASP ASVS 4.0 L2 · TRD §9.8, §10.5 · `implementation-plan.md` step 122  
**Gate:** **CONDITIONAL PASS** after remediations SEC-FE-S2-001, SEC-FE-S2-002 in this commit; Medium items tracked in backlog  

---

## Engagement

| Field | Value |
| ----- | ----- |
| Stack | Expo / React Native, SQLite outbox, SecureStore screening |
| Data classes | Health screening (special category), equipment inventory |
| Flags | `v3_onboarding_minimal`, `v3_training_setup` |

---

## Remediated in review pass (was High)

### SEC-FE-S2-001 — PAR-Q bypass when `training_setup_step > 0` without screening cache

**OWASP:** A04:2021 Insecure Design · **ASVS:** V1.4.4  
**Location:** `front/src/setup/gates.ts` (`resolvedTrainingSetupRoute`)  
**Fix:** Route to `TrainingSetupHealth` whenever `healthCheckAnswered` is false, regardless of step pointer.

### SEC-FE-S2-002 — `active_limited` could complete as full `active` without screening cache

**OWASP:** A01:2021 Broken Access Control · **ASVS:** V4.1.3  
**Location:** `front/app/training/setup/TrainingSetupRevealScreen.tsx`  
**Fix:** Treat user as limited when screening **or** `accountState === 'active_limited'`; never emit full plan persist for limited path.

---

## Open Medium (tracked)

| ID | Summary | Owner |
| --- | ------- | ----- |
| SEC-FE-S2-003 | `setup_step.values` still `z.record(z.unknown())` — prefer per-step allowlist | 12 |
| SEC-FE-S2-004 | `FORBIDDEN_KEYS` substring check — prefer recursive key walk | 12 |
| SEC-FE-S2-005 | `TrainingSetupStack` `initialRouteName` from step only — mitigated by home/today gates | 12 |
| SEC-FE-S2-006 | `goalSet` heuristics differed Home vs Today — aligned via `useBlockGate` | 12 |

---

## Positive controls

- Health answers in SecureStore; durable outbox carries only `client_id` + `answered_in`.
- Analytics allow-list: no screening status, no inventory weights (`events.ts`, tests).
- `strengthLocked` + tab redirect until `training_setup_completed_at`.

---

## Verdict

**No open Critical/High** after fixes above. Slice 2 client may proceed to staging with flags on; complete SEC-FE-S2-003/004 before GA.