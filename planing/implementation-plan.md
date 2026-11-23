# Implementation Plan — Not_name_fit_app

**Exact build sequence — v3 (architect handoff)**

| Field             | Value                                                                                                      |
| ----------------- | ---------------------------------------------------------------------------------------------------------- |
| **Product**       | Not_name_fit_app — Recovery and body-composition coach (real-client test stays in Colombia (es-CO); US clients are descriptive only / design target — imperial, English; no iOS decision; Q-V3-02 **closed**, PO 2026-11-11, A-022 deferred/descriptive) |
| **Date**          | **November 11, 2026 (v3)** · July 28, 2026 (v1, now Appendix A, superseded)                                |
| **Author / role** | Agent 04 — Tech Architect                                                                                  |
| **Based on**      | `planing/TRD.md` v3 (authoritative), `planing/back-schema.md` v3, `planing/PRD.md` v3, `planing/app-flow.md` v3, `lean/learning-log.md` (2026-11-11 entry), `planing/qa-mvp-checklist.md` |
| **Roadmap phase** | Closed beta / user test. v1 and v2 are built; v3 is delivered as seven vertical slices below               |
| **Repo status**   | **v1/v2 built; v3 on `feat/re-desing`** — slices 1–6 code-complete; slice 7 in progress (`0013` ORM aligned, offline soak + QA gate open). See `planing/slice-7-exit-status.md`.        |

> **Document objective (v3):** dictate the **dependency-ordered build sequence for v3** on top of the built v2 app. Steps are numbered globally from **101** so they never collide with the v1 steps 1–88 (Appendix A). Do not start a step until its **Depends on** items are done. Every slice ships **dark behind its flag** (TRD §11.3), has an exit gate, and is not "done" until the named reviewers report no open Critical/High findings. This document contains no code, no migration scripts and no ruleset content; those are written by the owners named per step.

---

## Status (v3)

**Built (per the repository, Nov 2026).** The v1 plan (Phases 0–4, steps 1–88) and the v2 slices A–E are in the code:

| Area | What exists | Evidence |
| ---- | ----------- | -------- |
| Backend | FastAPI modular monolith: `auth`, `account`, `onboarding`, `profile`, `screening`, `plan`, `proposals`, `pain`, `nutrition`, `logs`, `recovery`, `coach`, `notifications`, `config`; Alembic **`0001`–`0006_slice_e_proposals`**; AES-256-GCM in `shared/crypto.py`; feature flags in `config/flags.py` | `back/app/modules/*`, `back/alembic` |
| Frontend | Expo / React Native app; SQLite with versioned migrations (`SCHEMA_VERSION = 6`); onboarding v2 (consent + 6 question screens + reveal) with offline outbox; Today v2 (next action), Training, Food (anchors, weight tracking), Sleep; coach; coach proposals; PostHog events | `front/src/*`, `front/app/*` |
| Rulesets | `recovery`, `screening` (`parq7.v1`), `plan_templates.v1`, `anchors.v1`, `diff.schema.v1` with TS and Python evaluators and shared parity fixtures | `rulesets/*` |
| Slices (v2) | **A** onboarding + screening + analytics + flags · **B** plan and Training · **C** Today v2, check-in, pain areas, Sleep · **D** Food anchors, weight tracking, guardrails · **E** coach proposals | `TRD.md` v2 §13, migrations `0002`–`0006` |
| Flags | All v2 flags default `true` in code; `FLAGS_VERSION = "2026-10-29.4"` (security finding BSEC-D-007, Info) | `config/flags.py`, `front/src/flags/defaults.ts` |
| Gates | Learning gate covered by the **2026-10-29 override** with six conditions (re-confirmed by Agent 24 on 2026-11-11: no new experiment ID, no A/B, events-only instrumentation). Agents 16 / 17 / 15 are **not** overridden | `lean/learning-log.md` |

**Not built (all of v3):** minimal onboarding (full date of birth asked but **not stored**: `birth_year` + `age_confirmed_at`, Option B) and units; per-block setup state; equipment inventory; shared health check with `answered_in`; per-set strength logs, `partial`, session types; Walk, Complementary and Rest items; `day_kinds`; mesocycle closing and place change; Food F1–F6 and Sleep setup; region safety copy; the v3 analytics list; migrations `0007`–`0013`.

**Known build-time constraints:** (1) v2 users exist and must keep working through the expand phase (TRD §6.8 dual-write); (2) the Food regression for v2 users is accepted only if the founder confirms (T17); (3) the cost ceiling of the pre-registered experiment is already breached and covered by the override (TRD T1), so each slice records its effort for Agent 26.

---

## v3 guiding constraints

| Constraint | Source | Implementation rule |
| ---------- | ------ | ------------------- |
| Offline-first | PRD NFR-01 | Every setup step and every session set is saved locally first; the plan is generated on the device; the server verifies on sync and **wins** |
| One ruleset, two evaluators | TRD §5.1 | Any change under `rulesets/` = semver bump + parity fixtures + matching Python change (and `proposals/domain/safety.py` when it touches proposals) |
| Safety is not behind a flag | TRD §11.3 | 18+ gate, shared health check, Food F3 / F4 branches, regional emergency copy, minimal-session shape, no-kcal copy |
| Events only | learning-log 2026-11-11 | No health, weight, birth date or load values in analytics; **no event, property or sequence differs between safety branches** (TRD §10.5); safety counts are backend aggregates |
| Date of birth is input only | PO decision 2026-11-11 (Option B), TRD §6.9.1 | The server evaluates the 18+ gate before any write, persists only `birth_year` + `age_confirmed_at`, and the date never reaches a column, log, 422 body, Sentry event, SQLite or SecureStore |
| Server builds system diffs | BSEC-V3-002, TRD §7.19 | The client sends only `{client_id, origin, plan_id, review_id}`; the server derives the diff, handoff is enforced server-side |
| Expand → backfill → contract | TRD §6.8 | No v2 column is dropped before `0013` (`birth_year` is **never** dropped); every revision is additive |
| Security gates G1–G8 | `security-review-backend-v3-plan.md` | Each slice exit gate below includes its gate items; High findings block the slice |
| Both locales | PRD NFR | `es` and `en` files for every new string, region copy keys in `safety.json` |
| Dual runtime | product-factory | Any agent/skill/rule change also updated in `.cursor/` |

---

## v3 dependency overview

```mermaid
graph TD
    PF[Pre-flight: decisions and flags]
    S1[Slice 1: Minimal onboarding + units]
    S2[Slice 2: Training mini-onboarding + inventory + shared health check]
    S3[Slice 3: Today routine + walk + complementary]
    S4[Slice 4: Guided session + catalog / ruleset v2]
    S5[Slice 5: Mesocycle closing + place change]
    S6[Slice 6: Food and Sleep mini-onboardings]
    S7[Slice 7: Hardening and contract]
    PF --> S1 --> S2
    S2 --> S3
    S2 --> S4
    S3 --> S4
    S4 --> S5
    S2 --> S6
    S3 --> S6
    S5 --> S7
    S6 --> S7
```

**Critical path:** Pre-flight → 1 → 2 → 3 → 4 → 5 → 7. **Slice 6** needs Slice 2 (shared health check, gates) and Slice 3 (walk level 3 reads Food flags) and can run **in parallel with Slices 4–5** if there is capacity; it must be done before Slice 7. **Slice 5 needs Slice 4** (the closing function reads per-set logs; its first decision row is "fewer than 4 sessions with per-set logs").

**Review matrix (applies to every slice):** after frontend changes, **Agent 16**; after database or backend changes, **Agent 17**; full-stack slices need **both**; **Agent 15** on every new screen or component; **Agent 24** before the slice's build starts (confirms the override still covers it and no A/B or vanity metric slipped in); **Agent 26** after the slice's cohort exposure, before opening the next cycle. Critical/High findings block merge and flag turn-on.

---

## v3 open decisions — resolve before the matching step

| # | Decision | Owner | Resolve by | Default if deferred |
| - | -------- | ----- | ---------- | ------------------- |
| D1 | ~~Full `birth_date` versus year + "is 18+"~~ | **Decided: Option B** (PO, 2026-11-11; V3-001; `back-schema.md` §12.1) | Closed | No `birth_date` column, mirror, backfill or "Complete your data" screen |
| D2 | Sex "prefer not to say" (Q-V3-12) | Founder | Step 101 | Binary; flag reserved |
| D3 | C1 / C2 of the walk levels (level 3) | Founder | Step 101 (needed by Step 123) | Conservative option |
| D4 | Food regression for v2 users and the independent safety gate (T17) | Founder | Step 101 (needed by Step 148) | Gate independent of the flag |
| D5 | F4 versus F6 as Food completion (T18) | Nutrition Coach | Step 146 | F4 |
| D6 | Physio review (T19) + nutrition handoff (T20). **T20 CLOSED** (nutrition-coach 2026-11-11): deterministic `nutrition_handoff_check` on `POST /proposals/system` when `handoff_required`; re-eval `walk_levels.v1` + `anchors.v2` flags (no LLM, no user-visible kcal); Allow → create proposal + `handoff_resolved_at`; Deny → 409 `handoff_unresolved` (fail-closed); trigger set stays FR-B29 (days, minutes, steps/cardio, sport); equipment-only is NOT a nutrition handoff. **Physio half (T19) still Training Coach** | Nutrition Coach (T20 closed); Training Coach (T19) | Wire check at **Step 141**; T19 by Step 122 | Until Step 141 ships: keep refuse-all (409, never listed). After 141: run the check. T19: deterministic gates / design-time only until Training Coach confirms |
| D7 | lb bounds and US increments (T24) | Training Coach | Step 105 | Inward bounds 66.2–551.1 lb and 48–90 in, flagged in `units.v1` |
| D8 | Dual-write versus freeze rollback | Founder | Step 106 | Dual-write |
| D9 | Whether a system card and a coach proposal can show together | UI/UX + PO | Step 142 | One at a time (system first) |
| D10 | Timing of contract migration `0013` | Agent 17 + founder | Step 154 | After one stable beta cycle |

---

## Pre-flight (before Slice 1)

| Step | Task | Deliverable | Depends on | Owner |
| ---- | ---- | ----------- | ---------- | ----- |
| **101** | Founder decisions D2, D3, D4 recorded | Notes in the hand-off report / PRD open-questions | — | Founder |
| **102** | ~~Agent 17 rules on D1~~ **Done:** Option B decided by the PO; rulings D2–D5 and D10 recorded in `TRD.md` §14.4–§14.5. Remaining for this step: Agent 17 re-reviews the v3.1 TRD against §14.5 | Re-review note | — | Agent 17 |
| **103** | Agent 24 confirms the 2026-10-29 override covers the v3 build and that the six conditions are recorded | One-line confirmation in `lean/learning-log.md` (already present for 2026-11-11) | — | Agent 24 |
| **104** | Add the v3 flags (default `false`) and `FLAGS_VERSION = 2026-11-11.1` to backend and client defaults + parity test of the two lists | `config/flags.py`, `front/src/flags/defaults.ts`, one test | — | Agents 14, 12 |

---

## Slice 1 — Minimal onboarding and units (flag `v3_onboarding_minimal`)

**Goal:** consent + one data screen (sex, **full date of birth asked but never stored**, weight, height, units) and the user is in Today. Units stored as typed. Security gate **G1** applies (Option B, analytics reshape, Sentry deny-by-default, validation ranges, nullable region, gate before write).

| Step | Task | Deliverable | Depends on | Owner |
| ---- | ---- | ----------- | ---------- | ----- |
| **105** | `units.v1`, `region_config.v1` and `age_bounds.v1` | Ruleset files, TS + Python evaluators, fixtures (factors, rounding half-up at output, inward ranges 66.2–551.1 lb and 48–90 in, regions `US` / `CO` / `default`, unverified US fallback, age bounds at 17/18, 44/45/46, 49/50/51 and year-start edges: P1 when `age_min ≤ 50`, ≥ 45 prompt when `age_max ≥ 45`) | 102, 104 | Agent 04 (schema), Training Coach (increments, D7), Nutrition Coach (age thresholds), Agents 12 / 14 |
| **106** | Migration `0007` + profile backfills | Revision per `TRD.md` §6.8–§6.9: **no `birth_date` column and no `birth_year` mirror or backfill**; `country` nullable with no default + `region_source` (`legacy_default` for existing rows); mirrors for weight / height / equipment only, clamped into the v2 CHECKs; migration tests incl. edge values | 102, 105 | Agent 13 (Agent 17 reviews before merge) |
| **107** | Backend onboarding v3 | `PATCH /onboarding` data screen: the **age gate runs before any write** on the server UTC date (under 18 → only `blocked_at` is persisted); adult → `birth_year` + `age_confirmed_at`, date discarded; `device_region` validated against the ISO list; dual-write mirrors (weight / height / equipment); `GET /setup` skeleton; deprecated `POST /onboarding/complete`; flag-gated legacy path; **422 body allow-list and Sentry deny-by-default with the date key stripped (V3-007)** | 106 | Agent 14 |
| **108** | Backend tests | `tests/migrations`, `tests/units`, `tests/onboarding/test_v3.py` (date boundaries, row diff for a minor, lb / in edges, region), logging and Sentry-fixture hygiene (no date in any log, 422 or event) | 107 | Agent 14 |
| **109** | Client foundation | SQLite v7 (`birth_year` only), `front/src/units/*`, `age_bounds` twin, one region resolver (`expo-localization`, null-safe, a stored `legacy_default` country is unknown), strict outbox op schemas; **the typed date is component state only**, never SecureStore / SQLite / nav params, and the outbox entry is wiped on ack or Blocked | 105, 106 | Agent 12 |
| **110** | Client screens | `Consent`, `AboutYou` (full date picker, unit toggle, validation; editing the date in Profile asks the full date again), onboarding → Today, es / en strings. **No "Complete your data" screen** | 109, 107 | Agents 11 / 12 (Agent 09 for primitives) |
| **111** | Today entry to blocks | Today shows Training / Food / Sleep entries that route to setup (screens come in later slices; the entry shows "Set up" and is hidden by flag) | 110 | Agent 12 |
| **112** | Analytics v3 base | `consent_accepted`, `about_you_saved`, `unit_system_chosen`, super properties `app_locale`, `flow_version`, `region_bucket`; retire `variant`; typed allow-list built **without** health-derived properties or branch-dependent sequences (TRD §10.5), the `analytics_us_enabled` kill switch, and the branch-sequence negative test | 109 | Agent 12 |
| **113** | Tests and Maestro | Jest rows of `TRD.md` §12.4 for Slice 1; flows `onboarding-v3` and date-based `04-under-18-blocked`; rename `e2e:onboarding` → `e2e:onboarding-v3` | 108, 110 | Agents 12, 22 |
| **114** | Reviews | Agent 16 (client), Agent 17 (migration, endpoints, minimization), Agent 15 (date picker, unit toggle) | 113 | Agents 15, 16, 17 |

**Exit gate (Slice 1):** [ ] A new account reaches Today after two screens. [ ] A 17-year-old on the exact birthday boundary (server UTC date) is blocked and **only `blocked_at` is written** (row diff). [ ] An 18-year-old on the boundary passes and only `birth_year` + `age_confirmed_at` are stored. [ ] The date is asked but never stored: `0007` has no `birth_date`, and it never appears in logs, 422 bodies, Sentry fixtures, analytics, SQLite or SecureStore. [ ] Approximate-age fixtures pass on both evaluators (P1 at `age_min ≤ 50`, ≥ 45 prompt at `age_max ≥ 45`). [ ] Units: a value typed in lb or in is stored in that unit and the toggle never rewrites it; 66.2 / 551.1 lb and 48 / 90 in save without a mirror failure. [ ] `country` has no default and a legacy row is treated as an unknown region. [ ] Analytics fixtures show identical event sequences on every branch. [ ] Flag off → the legacy 8-screen onboarding still works for new consents. [ ] **G1 items closed** (V3-001, 003, 007, 016, 018, 020). [ ] Agents 16, 17, 15 report no open Critical/High. [ ] Flag turned on in staging by the founder.

---

## Slice 2 — Training mini-onboarding, inventory and shared health check (flag `v3_training_setup`)

**Goal:** Strength stays locked until a short per-block setup is done; place and equipment decide which days are offered; the PAR-Q is asked once for both blocks.

| Step | Task | Deliverable | Depends on | Owner |
| ---- | ---- | ----------- | ---------- | ----- |
| **115** | Rulesets for Training setup | `equipment_inventory.schema.json`, catalog v2 fields and fixes (`pull_up`, `dip`, `inverted_row`), `plan_templates.v2` subset (2–4 days, gym / home, low-stimulus case), `inventoryFeasibility` fixtures, generator 2.0.0 TS + Python | 105 | Training Coach (content), Agent 04 (schema), Agents 12 / 14 |
| **116** | Migration `0008` | `equipment_inventories`, `health_screenings.answered_in`, inventory backfill with `weights_known = false`, setup-timestamp backfills | 106, 115 | Agent 13 (Agent 17 reviews) |
| **117** | Backend setup and inventory | `PATCH /setup/{block}` (training), `POST /setup/training/complete` (plan v1), `GET/PUT /equipment-inventory`, `answered_in` on screening, shared goal writer, days ≤ 4 enforcement, 409 `setup_required` on Strength endpoints | 116, 107 | Agent 14 |
| **118** | Client Training setup | SQLite v8, `TrainingSetupStack` (health check · goal · experience · days + minutes · pain · other activity · place · inventory · reveal), `gates.ts`, outbox ops `setup_step`, `setup_complete_training`, `inventory_put`, `recurring_put`, SecureStore pending answers | 109, 115, 117 | Agent 12 |
| **119** | Shared health check | One `HealthCheck` component used by Training now and Food later; ActiveLimited summary; "None of these apply" one-tap | 118 | Agent 12 |
| **120** | Analytics | `setup_*`, `health_check_completed`, `inventory_*`, `plan_days_offered`, `plan_revealed` (emitted for **every** user incl. ActiveLimited; `plan_generated` removed; Food steps use coarse stages only) | 118 | Agent 12 |
| **121** | Tests and Maestro | `TRD.md` §12.4 rows for Slice 2; flows `training-setup-to-reveal`, `strength-locked-until-setup`, `health-check-once`, `setup-resume` | 117, 118 | Agents 12, 14, 22 |
| **122** | Reviews and open items | Agents 16, 17, 15; **D6 physio interpretation** confirmed by the Training Coach before the flag is turned on | 121 | Agents 15, 16, 17, Training Coach |

**Exit gate (Slice 2):** [ ] Strength cannot be opened until `training_setup_completed_at` is set (server and client). [ ] Killing the app in every step resumes at the same step, offline. [ ] The health check is never asked twice across blocks. [ ] A home user with no equipment gets 2 or 3 days and a low-stimulus note, never a plan the inventory cannot run. [ ] Python and TS generators agree on every fixture. [ ] v2 users with an active plan are not forced through the setup. [ ] **G2 items:** limits table live (V3-008), inventory `base_revision` / CHECKs / canonical hash and F1 without free text (V3-009), row locks and uniques on completion (V3-012), RLS mechanism in place (V3-004, owner Agent 13). [ ] Reviewers clean; flag on in staging.

---

## Slice 3 — Today as a daily routine, walk and complementary (flag `v3_today_routine`)

**Goal:** Today lists what the day holds (Strength, Complementary, Walk or Rest), each item opening its own component, with exactly one primary action.

| Step | Task | Deliverable | Depends on | Owner |
| ---- | ---- | ----------- | ---------- | ----- |
| **123** | Week structure and walk rules | `walk_levels.v1` (conservative C1 / C2 until D3), generator output `day_kinds` from the fixed 7-day formula of app-flow §5.1, fixtures **S (2, 3, 4) × band × flag (none, `low_ea_signals`, `ed_signals`)**, planned-minutes invariant | 115, 101 | Training Coach, Agents 12 / 14. **Re-read app-flow §5.1 first: this plan does not restate the rule** |
| **124** | Migration `0009` | `walk_logs`, `complementary_logs`, `rest_logs`, `session_kind + complementary`, `training_plans.walk_level` and `day_kinds` | 116 | Agent 13 (Agent 17 reviews) |
| **125** | Backend | Log endpoints through sync (new table keys, caps, **write guards of `TRD.md` §7.18**: clock clamp, quotas, date window, orphans rejected, composite FKs), `walk_logs.level_applied` never NULL for `done` rows, `day_kinds` shape validation, `walk_level` plan-row allow-list validated against offered levels, `move_session` never to `rest` | 124, 123 | Agent 14 |
| **126** | Client routine | SQLite v9, `routineForDay`, Today list and primary CTA, `WalkForm` (minutes **or** steps, other value shown as estimate in the form only), Complementary checklist, Rest confirmation, count-up weekly walk row, rest by band, ActiveLimited light-activity item, fallback for plans with NULL `day_kinds` | 118, 125 | Agent 12 |
| **127** | Food flags stub | Level 3 hidden unless `food.flags` says it is allowed (default hidden), so Slice 3 does not depend on Slice 6 | 126 | Agent 12 |
| **128** | Copy and analytics | es / en review for kcal, "burn", "earn", "make up"; `routine_item_*`, `walk_logged`, `complementary_completed`; light activity reported as `walk` | 126 | Agent 12, Training Coach |
| **129** | Tests and Maestro | `TRD.md` §12.4 rows for Slice 3; flow `walk-minutes-and-steps` | 125, 126 | Agents 12, 14, 22 |
| **130** | Reviews | Agents 16, 17, 15 (routine list, two-field selector) | 129 | Agents 15, 16, 17 |

**Exit gate (Slice 3):** [ ] One primary CTA on Today on every day kind and band. [ ] A walk logged in minutes and one in steps both count as a walk day; the estimate never feeds "steps of the day". [ ] Rest by band does not consume the rest day. [ ] A weekly week of `S` = 2, 3, 4 matches the formula and the one-rest rule on both evaluators. [ ] With `ed_signals` no goal, count or compensation framing appears. [ ] No kcal, "burned" or "earned" anywhere. [ ] Reviewers clean; flag on in staging.

---

## Slice 4 — Guided per-set session, session types, catalog and ruleset v2 (flag `v3_guided_session`)

**Goal:** a strength session is a guided flow (approach, probe and working sets, "can't", pain, substitution, rest timer) that writes one row per set, resumes offline, and can end as `partial`.

| Step | Task | Deliverable | Depends on | Owner |
| ---- | ---- | ----------- | ---------- | ----- |
| **131** | Catalog and plan templates v2 complete | Catalog fields (`equipment_required`, `load_type`, `unit`, `unilateral`, ladders, ordered `substitutes[]`, `rest_class`, `rep_range`, `tempo`, `cue_keys`, `media_ref`), 2-day blueprints, session types (normal, deload, yellow, red, minimal, limited), load rules (§6.7: probe sets, double progression, available loads, fixed dumbbells), semver + parity fixtures, matching `proposals/domain/safety.py` for session shapes | 115 | Training Coach, Agents 12 / 14 |
| **132** | Migrations `0010a` then `0010` | `partial`; per-set columns; `workout_logs` session columns | 124 | Agent 13 (Agent 17 reviews) |
| **133** | Backend | Per-set validation, outcome recompute (60 % rule), `sets_incomplete`, `workout_log_missing` (rejected, never parked), caps and quotas, tombstone cascade, recovery ruleset check that `partial` counts as load | 132, 131 | Agent 14 |
| **134** | Client session | SQLite v10, `session_drafts`, `sessionReducer`, `nextStep`, rest timer (timestamp-based), substitution, `SetLog`, Finish, place per session, "second exercise with pain" stop, `weeklyReview.liftsDown` and `swapForPain` fixes | 118, 131, 133 | Agent 12 |
| **135** | Regional safety copy | `safety.json` keys, `region_config` resolution in session stops and the Blocked / ActiveLimited screens; coach tokens `[[emergency_number]]` and server substitution; coach eval cases | 105, 134 | Agents 12 / 14, Training Coach |
| **136** | Analytics | `session_started` (`session_type` normal / deload only, **no `band`**), `session_sets_logged` (bucketed), `exercise_substituted` (**no `reason`**), `session_finished` (**no `band`**) | 134 | Agent 12 |
| **137** | Tests and Maestro | `TRD.md` §12.4 rows for Slice 4; flows `guided-session-cant-pain-sub`, `session-partial`, `emergency-copy-by-region` | 133, 134 | Agents 12, 14, 22 |
| **138** | Reviews | Agents 16, 17, 15 (set logger, rest timer with non-visual cue, action list) | 137 | Agents 15, 16, 17 |

**Exit gate (Slice 4):** [ ] A full session works with airplane mode on and resumes after a kill. [ ] "Can't", pain, equipment-unavailable and substitution each end in a defined state; skip-for-now never deletes an exercise. [ ] Below 60 % of effective sets the outcome is `partial` and still counts as load. [ ] Python and TS agree on every plan and session fixture. [ ] A set row never exists without its parent on the server. [ ] No emergency number is written outside `safety.json`. [ ] Agents 16, 17, 15 clean; flag on in staging.

---

## Slice 5 — Mesocycle closing and place or equipment change (flag `v3_mesocycle_closing`)

**Goal:** at the end of the mesocycle (and at week 2 in the test) the user gets a proposal built from their own numbers; a persistent change of place or equipment becomes a one-tap proposal.

| Step | Task | Deliverable | Depends on | Owner |
| ---- | ---- | ----------- | ---------- | ----- |
| **139** | Rulesets | `closing.v1` + fixtures (every outcome), `diff.schema.v1` 1.1.0 (`change_days`, `change_equipment`, `new_mesocycle`, reserved `set_walk_level`), validator 2.0.0 in `proposals/domain/safety.py` (**all of rules 1–14 of `TRD.md` §13.6 implemented, BSEC-E-002 and E-004 closed first**; `set_walk_level` rejected) and TS `applyDiff` with the same fixtures | 131 | Training Coach, Agent 04, Agents 12 / 14 |
| **140** | Migration `0011` | `plan_reviews`, enums, `plan_proposals.origin` and `review_id`, rebuilt pending indexes, plan columns; uniques `(user_id, client_id)` and `(user_id, plan_id, kind)`, `(user_id, version)` on plans, composite FKs for `plan_id` / `review_id` | 132 | Agent 13 (Agent 17 reviews) |
| **141** | Backend | `POST /plan-reviews` (server recompute, server wins, `review_not_due` eligibility, retry-first lookup), `POST /proposals/system` (**client sends only `{client_id, origin, plan_id, review_id}`; the server builds the diff; any client `diff` / `reason_*` → 422; `plan_writes_allowed` on create and accept; row locks**), `GET /proposals` with `origin`, decision handlers, `test_mode`, **wire `nutrition_handoff_check` (D6 / T20 CLOSED)**: when `handoff_required`, re-eval `walk_levels.v1` + `anchors.v2` flags; Allow → create proposal + `handoff_resolved_at`; Deny → 409 `handoff_unresolved` (fail-closed); until this step ships, refuse-all | 140, 139 | Agent 14 |
| **142** | Client | SQLite v11, week-2 and closing cards as their own series, place-change detector, inventory change flow, mesocycle chain, RIR +1 after a persistent change, replaced exercises excluded from stall metrics for 2 weeks | 134, 141 | Agent 12 |
| **143** | Analytics | `review_card_*` (`review_kind` only, **no `decision`**), `place_change_card_*` | 142 | Agent 12 |
| **144** | Tests and Maestro | `TRD.md` §12.4 rows for Slice 5; flows `closing-card`, `place-change` | 141, 142 | Agents 12, 14, 22 |
| **145** | Reviews and learning | Agents 16, 17, 15; Agent 26 records how the closing series will be read (own series, not EXP-005) | 144 | Agents 15, 16, 17, 26 |

**Exit gate (Slice 5):** [ ] A user with < 4 sessions with per-set logs gets "keep and repeat, not enough data". [ ] Accept builds the next mesocycle; Not now repeats the previous one unchanged. [ ] A system proposal never contains an exercise the inventory cannot run, more than 4 days, or a move onto the rest day. [ ] The server decision overrides a client mismatch. [ ] Two-user suite: another user's `plan_id` / `review_id` → 404; a client `diff` → 422; `system_closing` without a review → 422; a handoff diff → 409 and never listed; `closing` on day 1 → 409; two-device accept → one plan. [ ] The accepted proposal's `output_hash` equals the server-built one. [ ] **G4 closed** (V3-002 redesign live, V3-010 rules implemented, V3-012). [ ] Closing cards never appear in the coach proposal metric. [ ] Reviewers clean; flag on in staging.

---

## Slice 6 — Food and Sleep mini-onboardings (flags `v3_food_setup`, `v3_sleep_setup`)

**Goal:** Food asks only what it needs, with the eating-disorder and low-energy-availability branches, and tells Training through flags; Sleep gets its baseline.

| Step | Task | Deliverable | Depends on | Owner |
| ---- | ---- | ----------- | ---------- | ----- |
| **146** | Rulesets | `food_branches.v1`, `anchors.v2` (branch flags in, hidden grams), F3 / F4 content, region food example sets, D5 confirmation | 105, 119 | Nutrition Coach, Agents 12 / 14 |
| **147** | Migration `0012` | `food_setups` | 140 | Agent 13 (Agent 17 reviews) |
| **148** | Backend | Food steps via `/setup/food`, encrypted `food_setups`, `GET /food-setup/status`, **server gate for anchors, weight target and tracking independent of the flag (T17)**, `weight_tracking_locked_at` driven by `lock_sources` in the envelope (BSEC-D-001 closed first), `revision` in the AAD, F1 without free text, `FoodStatusPublic` vs `FoodFlagsOwner` types, coach grounding omissions, export, retention | 147, 146, 117 | Agent 14 |
| **149** | Client | SQLite v12, `FoodSetupStack` (F1–F6), `food.pending.*` and `food.flags` in SecureStore, Food gate, Sleep baseline step, walk level 3 wired to Food flags, "Redo these questions", referral card, one-tap "Finish Food setup" for v2 users | 119, 126, 148 | Agent 12 |
| **150** | Analytics and copy | `setup_*` for Food and Sleep; ED-branch wording review (no targets, no compensation framing) | 149 | Agent 12, Nutrition Coach |
| **151** | Tests and Maestro | `TRD.md` §12.4 rows for Slice 6 | 148, 149 | Agents 12, 14, 22 |
| **152** | Reviews | Agents 16, 17 (special-category handling), 15 | 151 | Agents 15, 16, 17 |

**Exit gate (Slice 6):** [ ] F3 / F4 answers exist only in SecureStore on the device and in the encrypted envelope on the server (trigger codes only). [ ] No anchors, weight target or tracking without `food_setup_completed_at`, with the flag on **and** off. [ ] ED or low-EA branches change Training (walk targets, short walks) on both evaluators. [ ] The coach never receives Food reasons. [ ] Reviewers clean; flags on in staging.

---

## Slice 7 — Hardening and contract (no new flag)

| Step | Task | Deliverable | Depends on | Owner |
| ---- | ---- | ----------- | ---------- | ----- |
| **153** | Retire legacy flags and screens | Cleanup commit per `TRD.md` §11.3 (`onboarding_body_sleep`, `slice_b_guided_plan`, `slice_c_today_v2`, `slice_d_food_anchors`, `slice_e_coach_proposals`), remove `nextAction`, the 8-screen onboarding and the `e2e:onboarding*` scripts; `FLAGS_VERSION` bump | All v3 flags on for one stable cycle | Agents 12, 14 |
| **154** | Contract migration `0013` | Drops mirrors and frozen v2 columns (`weight_kg`, `height_cm`, `equipment`, …); **`birth_year` is kept** (it is the age field); guard test; **no downgrade** | 153, D10 | Agent 13 (Agent 17 sign-off) |
| **155** | Retention, export, delete | Retention jobs (superseded screening ciphertext purged after 30 days, Blocked purge), export `format_version = 2` (year of birth, no date), cascade tests | 154 | Agent 14 |
| **156** | Offline soak and load | Airplane-mode run through every setup and a full session; sync payload caps; k6 smoke on sync and system proposals | 153 | Agents 12, 14 |
| **157** | Full security and accessibility pass | Agents 16, 17 whole-app review; Agent 15 AA pass over every new component in es and en | 153–156 | Agents 15, 16, 17 |
| **158** | QA release gate | Every case of `qa-mvp-checklist.md` run; docs synchronized (TRD, back-schema, app-flow pointers) | 157 | Agent 22 (`qa-release`) |
| **159** | Learning loop | Agent 26 records pivot-or-persevere for the cohort before any next cycle | 158 | Agent 26 |

**Exit gate (Slice 7):** [ ] No legacy flag or screen remains. [ ] `0013` applied in staging with the guard green. [ ] QA checklist passes on a mid-range Android device against staging. [ ] No open Critical/High from Agents 15, 16, 17. [ ] A recorded pivot-or-persevere decision exists.

---

## v3 — what not to build in this cycle

Mixed gym-and-home mode per session; 5–6 day plans (blueprints stay for built v2 plans only); sensor or watch steps (manual only); steps of the day; the "return" session type; kcal or macro counting; photo or voice logging; payments; any A/B test; any analytics property that carries a health, weight, birth-date or load value.

---

# Appendix A — v1 implementation plan (superseded, kept as history)

> **Superseded by the v3 plan above (2026-11-11).** The text below is the July 2026 plan (steps 1–88, "Greenfield (no code)", Android / Colombia, onboarding of three skippable steps). It is **built** and is kept unchanged for traceability; where it disagrees with `TRD.md` v3, the TRD wins. Do not use it to schedule new work.

---

## 1. Guiding constraints (non-negotiable)

| Constraint | Source | Implementation rule |
| ---------- | ------ | --------------------- |
| Offline-first core value | PRD §5, TRD §8 | Logging + index work without network; only Coach requires connectivity |
| Single ruleset, two interpreters | TRD §6 | One versioned JSON in `rulesets/`; thin TS (client) + Python (server); parity tests in CI |
| Hexagonal backend | TRD §5, `back-schema.md` §2 | `infrastructure → application → domain`; domain never imports SQLAlchemy/FastAPI |
| 3-pillar navigation + Today anchor | `app-flow.md` §3 | Bottom tabs: `Today · Sleep · Exercise · Nutrition`; Profile from Today header; Coach action in Today |
| Spanish + English day 1 | PRD §5, TRD §4.2 | i18n namespaces bundled for both locales before any screen ships |
| Server is source of truth for scores | TRD §8, `back-schema.md` §1 | Client computes optimistically; backend recomputes on sync; client reconciles on pull |
| No scope creep | PRD §3.2 | No photo nutrition, wearables, iOS publish, or payments in MVP |

---

## 2. Open decisions — resolve before or during the matching step

| # | Decision | Resolve by step | Default if deferred |
| - | -------- | --------------- | ------------------- |
| 1 | WatermelonDB vs expo-sqlite | Step 12 (prototype both if needed) | WatermelonDB (TRD §4.2) |
| 2 | Supabase vs custom backend + Neon | Step 28 (before DB wiring) | Custom FastAPI + Neon |
| 3 | Verification provider (email-first) | Step 29 | Email via Resend/SES stub in dev |
| 4 | LLM provider | Step 55 | `LlmProvider` fake adapter in dev/staging |
| 5 | Initial ruleset weights/thresholds | Step 4 (v1 draft) → recalibrate at Step 63 | Sensible defaults in fixtures; tune in beta |
| 6 | Final product name | Step 17 (placeholder OK for Slice 1) | `Not_name_fit_app` placeholder |
| 7 | UUIDv7 library (app-side) | Step 28 | `gen_random_uuid()` DB fallback |

---

## 3. Dependency overview

```mermaid
graph TD
    P0[Phase 0 — Foundation & ruleset contract]
    P1[Phase 1 / Slice 1 — Local logging + offline index]
    P2[Phase 2 / Slice 2 — Backend + sync + history + notifications]
    P3[Phase 3 / Slice 3 — AI coach]
    P4[Phase 4 / Slice 4 — Beta hardening]

    P0 --> P1
    P1 --> P2
    P2 --> P3
    P2 --> P4
    P3 --> P4
```

**Critical path:** Steps 1 → 4 → 7 → 8 → 9 → 10 → 22 → 23 → 24 → 25 → 39 → 40 → 41.

**Parallelizable tracks after Step 1:**
- **Track A (ruleset):** 2–10
- **Track B (design tokens):** 17–21 (can start after Step 1; logo/name can wait)
- **Track C (CI):** 11–13 (after Step 1)

---

## Phase 0 — Repository foundation & shared contracts

**Goal:** monorepo skeleton, tooling, and the recovery-index contract that both client and server must honor before feature work.

| Step | Task | Deliverable | Depends on |
| ---- | ---- | ----------- | ---------- |
| **1** | Initialize monorepo layout | `front/`, `back/`, `rulesets/`, root `.gitignore`, README with run instructions | — |
| **2** | Define ruleset JSON schema | `rulesets/schema/recovery_ruleset.schema.json` (weights, thresholds, band_texts `es`/`en`, expressions, version semver) | 1 |
| **3** | Author ruleset v1 draft | `rulesets/recovery_ruleset.json` (`version: "1.0.0"`, draft weights/thresholds, localized band texts) | 2 |
| **4** | Create parity fixtures | `rulesets/fixtures/*.json` — inputs + ruleset → expected `{ value, band, confidence, factors }` (incl. missing-data / low-confidence cases) | 3 |
| **5** | Scaffold backend project | `back/pyproject.toml` (uv/Poetry), FastAPI app factory stub (`back/app/main.py`), `shared/` kernel (errors, result, clock) | 1 |
| **6** | Scaffold frontend project | Expo managed app in `front/`, TypeScript strict, ESLint aligned with `.claude/rules/code-patterns.mdc` | 1 |
| **7** | Implement Python ruleset interpreter | `back/app/modules/recovery/domain/interpreter.py` — pure function `compute_score(inputs, ruleset)` | 3, 4, 5 |
| **8** | Python parity tests | `back/tests/recovery/test_parity.py` — all fixtures green | 7 |
| **9** | Implement TS ruleset interpreter | `front/src/recovery/computeScore.ts` + types mirroring schema | 3, 4, 6 |
| **10** | TS parity tests | `front/src/recovery/__tests__/parity.test.ts` — same fixtures, same outputs | 9 |
| **11** | CI — backend pipeline | GitHub Actions: Ruff + mypy + pytest (incl. parity) on PR | 5, 8 |
| **12** | CI — frontend pipeline | GitHub Actions: ESLint + `tsc` + Jest (incl. parity) on PR | 6, 10 |
| **13** | CI — parity gate | Single workflow job fails if TS and Python outputs diverge on any fixture | 11, 12 |
| **14** | Docker + local dev | `docker-compose.yml` (Postgres for later), `Makefile` or scripts for `dev:front`, `dev:back` | 5 |

**Phase 0 exit gate:** parity tests green in CI; both interpreters read the same `rulesets/recovery_ruleset.json`; no feature screens yet.

---

## Phase 1 / Slice 1 — Logging + local index (no backend required)

**Goal (PRD §8 Slice 1):** a new user completes minimal onboarding, logs daily signals across the 3 pillars, and sees an offline recovery index on Today — validating core value without AI or persistence.

### 1A — Design system foundation (parallel with 1B after Step 6)

| Step | Task | Deliverable | Depends on |
| ---- | ---- | ----------- | ---------- |
| **15** | i18n bootstrap | `front/src/i18n/` — i18next + react-i18next; namespaces: `onboarding`, `today`, `sleep`, `exercise`, `nutrition`, `coach`, `profile`; **both `es` and `en` files** for each namespace | 6 |
| **16** | Locale detection + switch stub | `expo-localization` detection; Zustand or context for override (Profile wiring later) | 15 |
| **17** | Color tokens | `front/src/ui/theme/colors.ts` — light + dark semantic maps per `ui-ux-brief.md` §4; `ThemeProvider.tsx` + `useTheme()` | 6 |
| **18** | Typography + fonts | `typography.ts`, `fonts.ts`, expo-font loading; `<Text>`, `<Num>` (tabular figures) | 17 |
| **19** | Spacing & layout tokens | `spacing.ts`, `elevation.ts`; layout recipes: `ScreenScroll`, `Stack`, `Row` | 17 |
| **20** | Shared UI primitives | `Button`, `TextField`, `Card`, `Sheet`, `SegmentedControl`, `Slider`, `Skeleton`, `EmptyState`, `Banner` (incl. offline banner stub) | 17–19 |
| **21** | Product UI components (logging) | `BandPill`, `CheckinScales`, `SleepLogForm`, `WorkoutLogForm`, `NutritionCheckin`, `RecoveryIndexCard`, `PillarShortcut`, `TrendMini` (static/empty states OK) | 20, 15 |

### 1B — Local data layer & navigation

| Step | Task | Deliverable | Depends on |
| ---- | ---- | ----------- | ---------- |
| **22** | WatermelonDB decision + schema | `front/src/db/schema.ts` — tables: `users`, `sleep_logs`, `workout_logs`, `daily_checkins`, `nutrition_checkins`, `recovery_scores` (local), sync metadata; migrations v1 | 6, 12 |
| **23** | Domain models (client) | `front/src/domain/` — typed models matching TRD §15 entities + `client_id`, `updated_at` | 22 |
| **24** | Repository layer (local) | CRUD for each log type; one row per `(user_id, date)` per type; same-day edit | 23 |
| **25** | Embed + cache ruleset locally | Ship `rulesets/recovery_ruleset.json` in app bundle; load into recovery module; structure for later remote refresh | 3, 9 |
| **26** | Index computation hook | `useRecoveryIndex(date)` — gathers inputs (sleep, 3–7d load window, check-in, nutrition), calls `computeScore`, persists local `recovery_scores` | 24, 25, 9 |
| **27** | Navigation shell | React Navigation bottom tabs: **Today · Sleep · Exercise · Nutrition**; Profile modal/stack from Today header; Coach placeholder action | 6, 21 |

### 1C — Onboarding & screens (local session)

| Step | Task | Deliverable | Depends on |
| ---- | ---- | ----------- | ---------- |
| **28** | Local auth/session stub | Device-local user record (UUID `client_id` for device); secure placeholder for tokens; **no backend yet** | 22 |
| **29** | Welcome + registration UI | Single identifier field (email or phone); verification UI mocked or skipped in Slice 1 | 27, 15, 21 |
| **30** | Health-data consent screen | Non-skippable consent (`es`/`en`); stored locally | 29 |
| **31** | Essential onboarding (≤3 skippable steps) | Goal → training days → target sleep; defaults on skip; persist to local profile | 30, 24 |
| **32** | Today screen | `RecoveryIndexCard` hero + confidence state + check-in entry + pillar shortcuts + Coach button (disabled/offline message) | 26, 21, 27 |
| **33** | Sleep pillar | Main view + bottom sheet `SleepLogForm`; "Same as yesterday"; 7–14d `TrendMini` from local data | 24, 21, 27 |
| **34** | Exercise pillar | `WorkoutLogForm`; "Didn't train today" (omit log); history list; load explanation copy | 24, 21, 27 |
| **35** | Nutrition pillar | Adherence check-in (1–3 scale) + optional hydration; "Coming soon" for Phase 2 photo/voice | 24, 21, 27 |
| **36** | Daily check-in flow | 3 scales (~15 s) from Today; triggers index recompute | 26, 21, 32 |
| **37** | Profile screen (basics) | Edit goal/training days/sleep baseline; language switch; dark mode override | 16, 24, 27 |
| **38** | Optimistic index updates | After any log/check-in save → recompute + calm UI update; offline banner when no network | 26, 32 |

**Slice 1 exit gate (PRD §9):**
- [ ] Onboarding ≤3 skippable steps with defaults
- [ ] 3 pillars + Today + Profile navigation matches `app-flow.md` §3
- [ ] All log types + check-in completable in <30 s with shortcuts
- [ ] Index 0–100 + band + sentence shown **offline**
- [ ] Low-confidence state when data insufficient
- [ ] Full `es` + `en` UI

---

## Phase 2 / Slice 2 — Persistence + history + notifications

**Goal (PRD §8 Slice 2):** hexagonal backend, Postgres schema, idempotent sync, server-side index recompute, 7–14 day history, push reminders.

### 2A — Backend scaffold & schema

| Step | Task | Deliverable | Depends on |
| ---- | ---- | ----------- | ---------- |
| **39** | Backend config + DB session | `back/app/config.py`, `db/session.py`, async SQLAlchemy 2.0 + asyncpg | 5, 14 |
| **40** | Alembic setup + migration 0001 | All enums + tables per `back-schema.md` §5–§7; naming convention §10 | 39 |
| **41** | Seed ruleset v1 | Insert `ruleset_versions` row `1.0.0` active, mirroring `rulesets/recovery_ruleset.json` | 40, 3 |
| **42** | `config` module | `GET /api/v1/config/ruleset` — active ruleset + checksum | 41 |
| **43** | `auth` module — domain + ports | Entities, `UserRepository`, `TokenService`, `VerificationSender` ports | 39 |
| **44** | `auth` module — infrastructure | SQLAlchemy models (`users`, `refresh_tokens`, `verification_codes`, `consents`); JWT service; HTTP router | 40, 43 |
| **45** | Auth use cases + endpoints | `POST /auth/register`, `/verify`, `/login`, `/refresh` per `back-schema.md` §13 | 44 |
| **46** | `profile` module | `user_profiles` + `GET/PUT /profile`; create profile + `notification_preferences` on verify | 45, 40 |
| **47** | `logs` module — domain + repos | Entities + `SleepLogRepository`, etc.; upsert-by-`client_id` port signatures §9 | 40 |
| **48** | `logs` module — sync push | `POST /api/v1/sync/push` — LWW upsert, tombstones, per-table handlers | 47 |
| **49** | `recovery` module — recompute | On push: Python interpreter recomputes affected dates; upsert `recovery_scores` | 7, 48, 41 |
| **50** | `logs` module — sync pull | `GET /api/v1/sync/pull?since=` — changes by `server_updated_at`, incl. tombstones + scores | 47, 49 |
| **51** | Recovery history API | `GET /api/v1/recovery/scores?from=&to=` | 49 |
| **52** | Account deletion | `DELETE /api/v1/account` — cascade per `back-schema.md` §12 | 46 |

### 2B — Client sync & auth wiring

| Step | Task | Deliverable | Depends on |
| ---- | ---- | ----------- | ---------- |
| **53** | HTTP client + auth | `front/src/api/` — axios/fetch wrapper, JWT in `expo-secure-store`, refresh rotation | 45, 28 |
| **54** | Wire registration flow to backend | Replace Slice 1 stub: register → verify → consent → session tokens | 53, 29–31 |
| **55** | Sync engine | `front/src/sync/` — push queue, pull by cursor, exponential backoff, idempotent retries | 22, 50, 53 |
| **56** | Sync integration hooks | On reconnect/foreground: push pending → pull → reconcile local scores with server | 55, 26 |
| **57** | Remote ruleset fetch | On launch/sync: `GET /config/ruleset`; update local cache if checksum differs | 42, 25, 55 |
| **58** | Profile sync | Baseline fields sync to/from `user_profiles` | 46, 53, 37 |
| **59** | History views | 7–14 day index + adherence on Today and pillar trends; `<TrendMini>` fed from local DB post-sync | 56, 33–35 |
| **60** | Sync status UX | Banner: offline / syncing / error; calm reconciliation when server score differs | 56, 20 |

### 2C — Notifications

| Step | Task | Deliverable | Depends on |
| ---- | ---- | ----------- | ---------- |
| **61** | `notifications` module (backend) | `notification_preferences`, `push_tokens`; `GET/PUT /notifications/preferences` | 46, 40 |
| **62** | Push token registration (client) | expo-notifications + FCM; register token on login | 61, 53 |
| **63** | Reminder scheduler (backend) | Cron/worker: daily check-in reminder at user-local time | 61 |
| **64** | Band alert scheduler | Cron/worker: red-band rest suggestion; green after load streak | 49, 61 |
| **65** | Notification prefs UI | Profile section: reminder time, enable/disable by type | 61, 37 |

**Slice 2 exit gate (PRD §9):**
- [ ] Passwordless auth E2E with persistent session
- [ ] Offline logs sync without duplicates on reconnect
- [ ] Server recomputes index; client reconciles on pull
- [ ] History shows 7–14 days correctly
- [ ] Daily check-in reminder delivers at configured time

---

## Phase 3 / Slice 3 — AI coach with cap

**Goal (PRD §8 Slice 3):** LLM proxy on backend, chat grounded in user data, daily message limit, wellbeing safeguards, graceful degradation.

| Step | Task | Deliverable | Depends on |
| ---- | ---- | ----------- | ---------- |
| **66** | `coach` module — domain | `CoachMessage`, `LlmProvider` port, cap policy, prompt builder interface | 39 |
| **67** | Grounding service | Assemble compact context: today's score, band, sleep trend, recent workouts, locale | 51, 66 |
| **68** | System prompt + safeguards | Bilingual safety rules: no diagnosis, acute pain → professional, non-aversive tone (`PRD` §4.4, `ui-ux-brief` §2.4) | 66, 15 |
| **69** | `coach` persistence | `coach_messages`, `coach_usage_daily` tables + repos (`back-schema.md` §7.5) | 40, 66 |
| **70** | Cap enforcement | Atomic daily counter vs `ruleset_versions.message_cap_per_day`; localized limit message | 69, 41 |
| **71** | `LlmProvider` adapter | Concrete provider (or fake for dev); backend-only API key | 66, 70 |
| **72** | Coach HTTP endpoints | `POST /api/v1/coach/messages`, `GET /api/v1/coach/messages` | 67–71 |
| **73** | Rate limiting | Global + per-user limits on coach + auth routes | 72, 45 |
| **74** | `<CoachChat />` UI | Chat bubbles, input, cap state, loading/error | 21, 72, 53 |
| **75** | Coach screen + Today entry | Open from Today; offline fallback copy; index remains visible | 74, 32 |
| **76** | Coach i18n | All cap/limit/error strings in `es` + `en` | 15, 74 |

**Slice 3 exit gate (PRD §9):**
- [ ] Coach answers in user's active language using real user data
- [ ] Daily cap enforced with clear localized message
- [ ] Index + base recommendations work when coach/network unavailable

---

## Phase 4 / Slice 4 — End-to-end beta

**Goal (PRD §8 Slice 4):** observability, CI/CD to Play Store, beta ops, ruleset recalibration loop.

| Step | Task | Deliverable | Depends on |
| ---- | ---- | ----------- | ---------- |
| **77** | Sentry (frontend + backend) | Error tracking; no PII/health values in breadcrumbs | 6, 5 |
| **78** | Structured logging | structlog with `request_id`, `user_id` (UUID only) | 39 |
| **79** | Product analytics | PostHog or equivalent: check-in completed, index viewed, D30 events | 32 |
| **80** | EAS Build + Submit | `eas.json`, internal/closed track; Android 9+ | 6 |
| **81** | OTA updates | expo-updates channel for JS/ruleset text tweaks | 80, 57 |
| **82** | Staging environment | Neon branch + PaaS deploy (Railway/Render/Fly); env separation | 14, 40 |
| **83** | Progressive profiling prompts | Suggest optional name/age/sex after N days; skippable (`app-flow.md` §8) | 37, 79 |
| **84** | Ruleset v1.1 workflow | Admin/script: publish new `ruleset_versions`, bump checksum, parity fixtures updated | 41, 13 |
| **85** | Beta feedback loop | In-app survey hook; index accuracy prompt; NPS collection | 79 |
| **86** | Play Store closed beta | 100–300 users Colombia; crash-free sessions target | 80, 82 |
| **87** | Retention dashboard | North star: days/week with check-in + index viewed ≥4 | 79 |
| **88** | Load + security pass | k6 smoke on sync/coach; OWASP baseline; auth rate limits verified | 73, 50 |

**Slice 4 exit gate (PRD §2 metrics):**
- [ ] D30 retention ≥50% measurable
- [ ] Check-in adherence ≥60% of active days
- [ ] Crash-free >99%; cold start <3 s on mid-range Android
- [ ] Ruleset recalibration deployable without store release

---

## 4. Module build order (backend)

Within Phase 2, modules must land in this order (each module: `domain → application → infrastructure/http`):

```
shared kernel → config (ruleset) → auth → profile → logs → recovery → notifications
```

Coach (`Phase 3`) depends on: auth, profile, logs, recovery, config.

Reference: `back-schema.md` §2 folder structure, §3 module→tables map.

---

## 5. Screen build order (frontend)

Within Phase 1, assemble screens only after Steps 17–21 (design system) and Step 27 (navigation):

```
Theme + i18n → Primitives → Product components → Navigation shell
  → Welcome/Consent/Onboarding → Today → Sleep → Exercise → Nutrition → Profile
  → Check-in integration → Optimistic index
```

Reference: `ui-ux-brief.md` §10, `app-flow.md` §5–§8.

---

## 6. API endpoints build order

| Order | Endpoint | Step |
| ----- | -------- | ---- |
| 1 | `GET /config/ruleset` | 42 |
| 2 | `POST /auth/register` | 45 |
| 3 | `POST /auth/verify` | 45 |
| 4 | `POST /auth/login` | 45 |
| 5 | `POST /auth/refresh` | 45 |
| 6 | `GET/PUT /profile` | 46 |
| 7 | `POST /sync/push` | 48 |
| 8 | `GET /sync/pull` | 50 |
| 9 | `GET /recovery/scores` | 51 |
| 10 | `GET/PUT /notifications/preferences` | 61 |
| 11 | `DELETE /account` | 52 |
| 12 | `POST/GET /coach/messages` | 72 |

Reference: `TRD.md` §16, `back-schema.md` §13.

---

## 7. Testing sequence

| When | What | Step ref |
| ---- | ---- | -------- |
| Phase 0 | Ruleset parity fixtures (TS + Python) | 8, 10, 13 |
| Phase 1 | Unit: `computeScore`, local repos, form validation (Zod) | 9, 24 |
| Phase 1 | Component: `RecoveryIndexCard` states (bands, low confidence) | 21, 32 |
| Phase 2 | Integration: sync push idempotency, LWW conflict, score recompute | 48–50 |
| Phase 2 | Integration: auth flow, token refresh | 45 |
| Phase 3 | Coach cap, grounding payload, safeguard refusals | 70–72 |
| Phase 4 | E2E (Detox/Maestro): onboarding → log → index → sync | 86 |

---

## 8. What not to build in MVP

Explicitly defer (PRD §3.2):

- Photo/voice food logging, calorie/macro tracking
- Body-fat photo estimation
- Google Fit / Health Connect / Apple Health
- iOS App Store publish
- Payments / paywall
- Multi-country rollout
- Wearables, community, B2B, GLP-1 features

---

## 9. Team handoff map

| Step range | Primary owner | Reference docs |
| ---------- | ------------- | -------------- |
| 1–14 | Architect / full-stack | TRD §6, §13; `back-schema.md` §10 |
| 15–21 | Design system (Agents 03–06) | `ui-ux-brief.md` §4–§8 |
| 22–38 | Frontend | TRD §4, `app-flow.md`, `code-patterns.mdc` |
| 39–52 | Backend | `back-schema.md` full |
| 53–65 | Full-stack (sync bridge) | TRD §8, `back-schema.md` §8 |
| 66–76 | Backend + frontend | TRD §9, PRD §4.4 |
| 77–88 | DevOps / full-stack | TRD §13–§14, PRD §2 metrics |

---

## 10. Definition of done (MVP)

The MVP is complete when all four slice exit gates (§Phase 1–4) pass and the acceptance criteria in `PRD.md` §9 are satisfied end-to-end on a mid-range Android device against the staging backend, with parity tests green in CI and the closed beta cohort onboarded per Phase 4 Step 86.

**Immediate next action (v1, superseded; done): v3 starts at Pre-flight Steps 101–104.** v1 text: execute **Steps 1–4** (monorepo + ruleset schema + v1 JSON + parity fixtures) before any screen or API work. Everything else depends on that contract.
