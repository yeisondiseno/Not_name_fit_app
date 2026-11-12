# Backend Security Review — v3 Plan (design review, pre-build)

**Agent:** 17 (Backend Security)
**Date:** 2026-11-11
**Spec reviewed:** `planing/TRD.md` v3 (§0.3–§0.4, §5.1, §6.8–§6.14, §7.13–§7.20, §8.6, §10.5, §11.3, §13.6–§13.8, §14.4, §15), `planing/back-schema.md` v3 (§5.1, §6.1, §7.9, §10.1, §12.1, §13, §15.1), `planing/app-flow.md` v3 (§4, §6.0, §6.3–§6.6, §7.0, §12.2b), `planing/PRD.md` v3 (NFR-03, NFR-04, NFR-12..14, R6, R9), `lean/learning-log.md` (2026-11-11), prior reports `security-review-backend-slice-a.md`…`slice-d-e.md`, `planing/qa-mvp-checklist.md` (open BSEC-E-003 / E-004)
**Method:** Static **design** review. There is no v3 code, so no PoC and no DAST. Where a finding depends on what is already built, the evidence is a read of `back/` (cited by file). Dynamic tests are BLOCKED until a slice exists.
**Conformance:** OWASP ASVS 4.0 Level 2 · API Security Top 10 (2023) · Top 10 2021
**Scope limit:** nothing in `TRD.md`, `back-schema.md`, `app-flow.md` or `back/` was edited. Point 9 (US cohort) is flagged for the PO only; it is **not legal advice** and every item there is marked *requires legal review*.

---

## Gate

| | |
| --- | --- |
| **Decision** | **DESIGN APPROVED WITH CONDITIONS — 3 High open, they block specific slices (see "Gates to build")** |
| **Critical open** | **0** |
| **High open** | **3** (V3-001, V3-002, V3-003) |
| **Medium** | **16** (V3-004 … V3-019) |
| **Low** | **4** (V3-020 … V3-023) |
| **Info** | **2** (V3-024 US cohort for the PO, V3-025 cohort-tag integrity) |
| **Closed Highs from earlier slices** | A-001, A-002, B-001, B-002, B-003 — not re-opened |
| **Residual earlier Mediums that v3 depends on** | A-003…A-010, B-004…B-006, C-001…C-003, D-001…D-003, E-002…E-004 (RLS, sync caps, validator, `reason_params`) — v3 makes several of them load-bearing, see V3-004, V3-008, V3-010 |

**What blocks building (High open):**

| Blocked | By | Why it blocks |
| ------- | -- | ------------- |
| Slice 1 migration `0007` and the `birth_date` column / §7.13 | **V3-001** | The architects stopped on D1. Ruling below: **Option B**. Until the TRD/back-schema are updated, `0007` must not create `birth_date`. |
| Merging the v3 analytics allow-list (`front/src/analytics/events.ts`, first needed in Slice 1) | **V3-003** | The list as written sends special-category state (pain, branch shape) to PostHog Cloud US. Remove or reshape the listed events before the file is typed. |
| Slice 5 (`/proposals/system`, `/plan-reviews`, migration `0011`) | **V3-002** | The endpoint accepts a client-authored diff. Redesign so the server builds the diff from a server-verified review. Slices 1–4 and 6 are **not** blocked by this. |

Everything else is Medium or lower and is scheduled to a slice in "Gates to build".

---

## Engagement

| Field | Value |
| ----- | ----- |
| Target | Planned migrations `0007`–`0013`; planned API: `PATCH /onboarding` (v3), `GET/PATCH /setup/{block}`, `POST /setup/training/complete`, `GET /food-setup/status`, `GET/PUT /equipment-inventory`, `POST /health-screenings` (v3), `POST /sync/push` and `GET /sync/pull` (v3 tables), `POST /plan-reviews`, `GET /plan-reviews/current`, `POST /proposals/system`, `GET /proposals`, `POST /proposals/{id}/decision`, `GET /account/export` (format 2), coach grounding (§7.20), `region_config.v1` |
| Stack | Python 3.12, FastAPI, SQLAlchemy 2 async, PostgreSQL (Neon/Supabase), Alembic, `cryptography` AES-256-GCM, PostHog Cloud US, Sentry, an external LLM provider |
| Data classes | **Special-category health:** health-check answers (Q1–Q7), Food F3/F4 (`food_setups`), pain areas, **per-set pain flag**, guardrail reason, obstetric/lactation state. **Health-derived:** `status`, `weight_tracking_locked_at`, ED / low-EA / clinical flags. **Personal:** `birth_date` (or year), sex, weight, height (with unit), equipment inventory, loads, walk logs, device region. **Pseudonymous:** `analytics_id` + events |
| Auth | Unchanged: JWT `sub`, `active_user_id`, state guard. v3 adds no new role and no admin route; the **cohort aggregate script** is an operator path (V3-015) |
| Assumptions | Cohort = 100–300 closed-beta users; Colombia first, a **US cohort is possible** (learning-log condition 5, A-022). Single API instance (in-process limiters, T12). Existing code as of the audit: no RLS anywhere in `back/` (no `ROW LEVEL SECURITY`, no `app.user_id` GUC, no `BYPASSRLS` handling found); limiters exist only for auth, verify, coach and export (`back/app/modules/coach/rate_limit.py`); Sentry scrubber has a fixed prefix list (`back/app/shared/sentry.py`) |

```
[Mobile RN] --TLS--> [FastAPI] --TLS--> [PostgreSQL]
   |  SecureStore         |  \--> [HEALTH_DATA_KEYS] (env)  food_setups, screenings, pain_areas, guardrail
   |  outbox (ids only)   |  \--> [LLM provider]            grounding = status only (§7.20)
   |                      |  \--> [Sentry]                  body scrubber (prefix list)
   +--> [PostHog Cloud US] (events only)                    [Operator] --> export_cohort_attributes.py (bulk decrypt?)
```

---

## Attack surface (v3 delta)

| Method | Path | Auth / state | New or changed | Sensitive data | Main risks (finding) |
| ------ | ---- | ------------ | -------------- | -------------- | -------------------- |
| PATCH | `/onboarding` (screen 1) | JWT, consent first | **DOB**, weight, height, sex, `device_region`, units | DOB, body data | V3-001, V3-016, V3-018, V3-020 |
| GET / PATCH | `/setup`, `/setup/{block}` | JWT, onboarding complete | New, generic `values` | F1–F4 answers, goal, pain areas | V3-007, V3-009, V3-012 |
| POST | `/setup/training/complete` | JWT | New, creates plan v1 | plan inputs | V3-012 |
| GET | `/food-setup/status` | JWT, owner | New, decrypts `food_setups` | ED / low-EA / obstetric flags | V3-005, V3-019, V3-023 |
| GET / PUT | `/equipment-inventory` | JWT, no id in path | New, JSONB | equipment weights | V3-009 |
| POST | `/health-screenings` | JWT | `answered_in` | Q1–Q7 | V3-013, V3-021 |
| POST / GET | `/sync/push`, `/sync/pull` | JWT | 3 new tables + per-set shape | per-set pain flag, walk | V3-006, V3-008, V3-011 |
| POST / GET | `/plan-reviews`, `/plan-reviews/current` | JWT | New | pain counts, loads | V3-002, V3-012 |
| POST | `/proposals/system` | JWT | **New, client sends `diff`** | plan mutation | **V3-002**, V3-010 |
| POST | `/proposals/{id}/decision` | JWT | Accept of `new_mesocycle`, `change_equipment` | plan mutation | V3-010, V3-012 |
| GET | `/account/export` | JWT | `format_version: 2`, decrypts `food_setups` | everything | V3-019 |
| POST | `/coach/messages` | JWT | Grounding v3, `[[emergency_number]]` | status only | V3-018, V3-022 |
| — | `export_cohort_attributes.py` (operator) | operator shell | Extended with safety counts | bulk health data | V3-015 |
| — | PostHog events | client | ~25 new events | event stream | **V3-003** |

No planned endpoint accepts a client `user_id`. **Several accept foreign object references in the body** (`plan_id`, `review_id`, `plan_session_client_id`, `pain_area_client_id`, `workout_log_client_id`, `inventory_revision`): this is the v3 BOLA surface (V3-002, V3-011).

---

## Rulings on the decisions the architects asked for

| Ref | Decision | Ruling |
| --- | -------- | ------ |
| D1 / §14.4 #1 | Full `birth_date` vs year | **Option B** (`birth_year` + `age_confirmed_at`; full date used once, never persisted). Reasons and fallback controls in **V3-001** |
| D2 / §14.4 #2 | Retention of Food ED / low-EA / medical answers and superseded screenings | `food_setups`: **current row only, no history, overwrite on redo, no superseded copy**. Superseded `health_screenings`: **purge the ciphertext 30 days** after `superseded_at` (not 365). Backups must be inside the same promise: **V3-013** |
| D3 / T21 / §14.4 #4 | Flags `ed_signals`, `low_ea_signals`, `obstetric_or_lactation`, `clinical_exclusion` plaintext vs derived | **Derived from the encrypted envelope; no plaintext columns.** But plaintext side channels already re-expose them (e.g. `walk_logs.level_applied IS NULL`): **V3-005** |
| D4 / T6 / T7 | `health_screenings.status` plaintext; `GET /food-setup/status` shape | **Accept plaintext `status`** (binary, needed on every gated request) with the conditions in V3-005 and V3-023. `GET /food-setup/status` may return booleans only; `referral_card` must be an opaque enum with no branch name leakage beyond what the owner needs to render, and never cached server-side |
| D5 | Inventory JSONB plaintext | **Accepted** (personal, not special-category), with the controls in **V3-009** |
| D10 / §14.4 #3 | Small-cell threshold < 5 | **Too low for health cells.** k ≥ 10 for health-derived cells, k ≥ 5 elsewhere, plus complementary suppression and no cross-tabs: **V3-015** |
| §14.4 #5 | `/setup` and `/food-setup/status` leak only booleans and step numbers | **Conditionally yes.** `/setup` can only carry step numbers and timestamps. `food_setup_completed_at` is itself harmless. See V3-023 |
| §14.4 #6 | Strict op schemas and size caps | Required, not yet sufficient: **V3-009** |
| §14.4 #7 | `POST /proposals/system` | **High: V3-002** (server must build the diff) |
| §14.4 #8 | Grounding v3 and emergency token substitution | Grounding list acceptable; typing and region defaults need fixes: **V3-018, V3-022** |
| §14.4 #9 / D8 / D9 | Migrations, dual-write, `0013` guard | Conditionally acceptable: **V3-016, V3-017** |

---

## Findings

Ordered by severity. IDs: **BSEC-V3-***.

---

### BSEC-V3-001 — Full `birth_date` persisted in `user_profiles` (High — design, resolved by adopting Option B)

**OWASP Top 10:** A04:2021 Insecure Design · **OWASP API:** API3:2023 Broken Object Property Level Authorization (excess data exposure) · **ASVS:** V8.1.1, V8.3.4 (minimize sensitive data), V6.1.1
**Location / spec:** `TRD.md` §6.9.1 ("Data minimization — decision for Agent 17"), §6.14; `back-schema.md` §7.9.1, §12.1, §15.1 D1; PRD NFR-03

**Evidence:**
- v1/v2 stored `birth_year` only; `back-schema.md` §12.1 itself calls v3 "a minimization step backwards".
- `user_profiles` would hold `birth_date` + `biological_sex` + `country` (device region) + typed weight and height in one row (`TRD.md` §6.9.1). Full date of birth + sex + region is the classic quasi-identifier set; together with special-category health records keyed to the same `user_id` it is the most damaging subset in a breach, and a full DOB is a common knowledge-based recovery answer for identity theft. None of the controls in option A exists yet.
- The exact-date need is **only the 18+ gate at input**. Every other age use in the docs tolerates ±1 year under a "conservative when in doubt" rule: P1 period question (age 18–50, `app-flow.md` §7.0 F4), re-screening prompt over ~45 (§4.3), older-adult notes. No document lists a rule that needs the exact age after the gate.
- The gate is already modelled by `age_confirmed_at`: the built constraint `ck_user_profiles_completed_needs_age` (`back/alembic/versions/0002_slice_a_onboarding.py`) requires `age_confirmed_at` for any completed onboarding. The v2 `birth_year` column and API exist.
- Option A also forces: a dual-write mirror `birth_year` (T14), a "Complete your data" screen for v2 users (no month/day to backfill), a `birth_date` outbox copy on the device, and a SecureStore rule (Agent 16). Option B removes all four.

**Ruling:** adopt **Option B**.

| Dimension | A — full date | **B — year + `age_confirmed_at` (recommended)** | C — year + month |
| --------- | ------------- | ------------------------------------------------ | ---------------- |
| Gate exactness | Exact, forever | **Exact at input** (server UTC date), then year-level | Month-level |
| Breach / export impact | Highest | **Lowest** (year only; no re-identification triple) | Medium |
| Cost to build | Highest (column, mirror, backfill screen, controls) | **Lowest** (v2 shape exists) | Medium |
| Later need for exact age | Free | Re-ask (rare; document it) | Re-ask for day |
| Fits "minimal retention" (NFR-03) | No | **Yes** | Partly |

C is acceptable if the Training or Nutrition Coach names a rule that truly needs month precision (none found). A is **not** recommended.

**Fix (Agent 04 spec, then Agents 13/14):**
1. `PATCH /onboarding` and `PATCH /profile` accept `birth_date` as **input only**. The server computes age on the server UTC date. Under 18 → block procedure. Otherwise persist `birth_year` and `age_confirmed_at = now()` and discard the date. **Do not create `user_profiles.birth_date`** in `0007`; the `birth_year` mirror is no longer a mirror, it is the field.
2. Boundary rules (conservative): an adult cannot be wrongly *blocked* later (the gate already passed). For range rules use age bounds `[Y−birth_year−1, Y−birth_year]`: show the P1 question when the **lower bound ≤ 50**, show the ≥ 45 re-screening prompt when the **upper bound ≥ 45**. Put both rules in the ruleset with fixtures.
3. Editing the date in Profile requires typing the full date again; the gate re-runs; under 18 → block procedure.
4. v2 users keep their `birth_year`; the "Complete your data" screen is needed only for legacy `biological_sex = 'unspecified'`. Remove `birth_date_required` from the error codes list.
5. The full date never reaches: logs (it is in the body of `/onboarding*` and `/profile*`, already in the scrub list, plus add it to `STRIP_KEYS`, V3-007), the 422 echo, SecureStore, SQLite, navigation params, outbox payloads after ack, analytics, LLM grounding (age **band** only), export (year only).
6. Update `back-schema.md` §7.9.1/§12.1, `TRD.md` §6.9.1, §6.14, §8.6, T13/T14, and the `0007` backfill table. The `0013` list loses `birth_year`.

**If the PO overrides and keeps A**, all of these are **conditions of the build**, not suggestions: (a) app-level AES-256-GCM envelope for `birth_date` (AAD `user_profiles:<user_id>:birth_date`), keeping only a derived plaintext `age_confirmed_at`; (b) excluded from `export_cohort_attributes.py` and every analytics join; (c) never in a JWT claim, a log line, a Sentry event or an LLM prompt; (d) never used as an authentication or recovery factor; (e) SecureStore only on the client and wiped after ack; (f) nulled on block; (g) a contract test that greps for any read of the column outside the profile service.

**Retest:** after the spec change, `0007` contains no `birth_date`; 17y364d is blocked and no profile field is persisted; 18y0d passes and only `birth_year` + `age_confirmed_at` are stored; a request body containing `birth_date` never appears in logs or in a Sentry event fixture.

---

### BSEC-V3-002 — `POST /proposals/system` accepts a client-authored `diff` and is not bound to a server-verified review (High)

**OWASP Top 10:** A01:2021 Broken Access Control, A04:2021 Insecure Design · **OWASP API:** API3:2023 (mass assignment / property level), API1:2023 BOLA (body references), API6:2023 Unrestricted access to sensitive business flows · **ASVS:** V4.1.1, V4.2.1, V5.1.3, V13.2.2
**Location / spec:** `TRD.md` §7.19 (`POST /proposals/system` body `{ client_id, origin, plan_id, review_id?, diff, reason_key, reason_params }`), §13.6 (validator 2.0.0), §6.12.1–§6.12.2, T20; `back-schema.md` §7.9.9–§7.9.10, §13

**Evidence:**
- The Slice E property that made proposals safe was **"server-built diff only"** (`back/app/modules/proposals/service.py` `build_diff_for_reason`; review `slice-d-e.md`, hunt 4). The new system endpoint hands the diff to the client. The only stated defence is the same validator (`safety.py`), and **its TRD §13.4 rules are still not implemented** (open BSEC-E-002; the current `back/app/modules/proposals/domain/safety.py` has `validate_applied_plan` only).
- `review_id?` is **optional**: a client can create a `system_closing` card, which the product treats as the output of the Training Coach's decision function ("Decision never leaves the rule function", §7.19), **without any review having run**. `inputs_summary`/`decision_code` are client-supplied too; the server "recomputes" the review but the proposal path does not require that recompute to have produced the matching decision.
- `plan_id` and `review_id` are body references. A cross-tenant id is rejected only if every lookup is `WHERE id = :x AND user_id = :sub`. A bare FK (`plan_reviews.plan_id → training_plans(id)`) proves existence, not ownership. UUIDv7 ids are time-ordered, so they are less unpredictable than UUIDv4 and are never an access control.
- "Such system proposals are **not shown**" (T20, `handoff_required`) is a **client behaviour**. A modified client, or `GET /proposals` returning the row, defeats it. The safety rule that days, minutes, steps, cardio or a new sport must go through nutrition review has no server enforcement in the spec.
- E-001 (`plan_writes_allowed`) was fixed for the coach path; nothing in §7.19 says the same gate (Blocked, ActiveLimited, screening missing) runs on create and accept of a system proposal.
- The coach path rejects `origin <> coach`, but nothing rejects the reverse: `POST /proposals/system` with `origin = coach`, or with the new ops coming from the coach path (spec says `rejected_invalid`, needs a test).

**Impact:** an authenticated user (or a tampered client) can mutate their **own** plan outside the Training Coach's decision function: raise volume or days with no data (`add_day`, `new_mesocycle`), bypass limited-screening and pain gates, consume the "one closing per mesocycle" slot, or reference another user's plan or review and read derived data from it. The risk is to the user's safety and to the integrity of the system-card metric series, not only cross-tenant.

**Fix (Agents 04 → 14):**
1. **Client sends intent, server builds the diff.** Replace `diff` in the body with `{ client_id, origin, plan_id, review_id }` (and, for `system_place_change`, nothing else). The server loads the review, checks it belongs to `sub` and to `plan_id` and has no proposal yet, and builds the diff **from `server_decision_code` and the Python twin of `closing.v1`**. Reject any client `diff`, `reason_key` or `reason_params` (derive them from the review).
2. `review_id` is **required** for `system_closing` and `system_review`. For `system_place_change` the server verifies the persistent-change evidence itself from synced `workout_logs.place` / unavailable-equipment reports (≥ 3 sessions, §13.6), not from a client claim.
3. Only the parametric ops `change_days`, `change_equipment`, `new_mesocycle` (and `deload_week`, `swap_exercise` produced by the function) may exist on system origins. `origin` is a `Literal` of the three system values on this endpoint and `coach` is a 422.
4. **Enforce the handoff on the server**: a diff with `handoff_required = true` is stored on the review but **no proposal row is created** (409 `handoff_unresolved`), `accept` refuses it, and `GET /proposals` never returns it, until T20 is decided by the coaches.
5. Run `plan_writes_allowed` (Blocked, ActiveLimited, screening present) on create and accept of every origin.
6. Every body reference resolved with `user_id = :sub`; wrong owner → 404. Add composite FKs `(user_id, plan_id) → training_plans (user_id, id)` and `(user_id, review_id) → plan_reviews (user_id, id)`.
7. **Prerequisite:** close BSEC-E-002 (V3-010) and E-004 before this endpoint exists.

**Retest:** two-user suite (extends E-005): user B posts user A's `plan_id`/`review_id` → 404; `system_closing` with no review → 422; client-supplied `diff` → 422; `origin = coach` → 422; ActiveLimited or Blocked user → 403/404; handoff diff → 409 and never listed; accepted proposal's `output_hash` equals the server-built one.

---

### BSEC-V3-003 — Analytics allow-list v3 sends special-category state to PostHog (High)

**OWASP Top 10:** A04:2021 Insecure Design, A09:2021 · **OWASP API:** API3:2023 · **ASVS:** V8.3.4, V8.3.7, V9.1.3
**Location / spec:** `TRD.md` §10.5; PRD NFR-03, NFR-04; `lean/learning-log.md` 2026-11-11 condition 3; `TRD.md` §10.4 (v2 join), §10.5 last paragraph

**Evidence:**
- NFR-03: the **pain flag per set** is special-category and is "excluded from analytics". The allow-list contains:
  - `exercise_substituted{reason: pain|equipment|cannot|dislike}`: for a pseudonymous `analytics_id` this states "this user substituted an exercise because of pain" at time T.
  - `review_card_shown / accepted / not_now{decision: <decision_code>}`: the enum includes `swap_for_pain`, `reactive_deload`, `cut_volume_or_deload` (health and recovery state).
- The learning gate's own principle (§10.5 last paragraph): "the existence of such an event for an identified user would itself be special-category data". The two events above violate it.
- **Branch inference through event shape** (no value is sent, the pattern is):
  - Food: F5 (weight tracking) is not shown where tracking is locked (`app-flow.md` §7.0 branch table), so a user with an ED, low-EA or obstetric lock never emits `setup_step_completed{food, F5}`, and a referral card step replaces it. `setup_exited{food, step}` at the card is another marker.
  - Training: an ActiveLimited user completes `setup_completed{training}` with no `plan_generated` / `plan_revealed` and no `session_*`. The "report `walk`" mask on `routine_item_*` does not hide this.
  - `session_started{band}` carries the recovery band, whose pain override (`app-flow.md` §6.2) can make `red` mean "pain".
- Small cohort: 100–300 users, a US slice of maybe 20–50, with `region_bucket × app_locale × flow_version` super properties and event timestamps. With this size the event stream is effectively identity-level for anyone who also holds the backend (which the PO does).
- The v2 script `back/scripts/export_cohort_attributes.py` (TRD §10.4) already joins `(analytics_id, goal, experience, effective_screening_status)` to the PostHog export. That is the join v3 forbids for safety counts; see V3-015.

**Impact:** a health-derived signal about an identifiable (pseudonymous) person goes to a third-country processor by design, contradicting NFR-03 and the PO's own rule. In a US cohort this is the exact pattern regulators act on (V3-024, *requires legal review*). The fix is cheap now and expensive after events are in the field.

**Fix (Agent 04, reviewed by Agent 16; before `events.ts` is typed):**
1. `exercise_substituted`: **drop the `reason` property** (or collapse to a non-health value). Counts of substitutions are available as server aggregates under V3-015 suppression.
2. `review_card_*`: replace `decision` with a **coarse, non-health** property (`review_kind` only) or `outcome_class: progress | hold | adjust`. Remove `swap_for_pain`, `reactive_deload`, `cut_volume_or_deload` from anything sent to PostHog.
3. **Make the stream shape independent of safety branches.** Food steps: report only coarse stages (`safety_screens_done`, `anchors_shown`) and **always** emit the same events, including a "step completed" for F5 when it is auto-skipped. Training: the ActiveLimited summary emits the same terminal events as a plan reveal (`plan_revealed`), and `plan_generated` is removed (plan counts are a backend aggregate). Never emit events that exist only for limited, ED, low-EA or obstetric users.
4. `session_started` / `session_finished`: drop `band` or send it only when green/yellow (never `red`), or aggregate server-side.
5. Add a **negative test** in `events.ts`: a fixture of every branch (limited, ED, low-EA, obstetric, pain) yields **identical event name sequences** to the unflagged path.
6. Keep all safety counts as server aggregates (as §10.5 already says), under V3-015.
7. A per-region analytics kill switch (`analytics_enabled` today is global) so the US cohort can be switched off without touching Colombia (V3-024).

**Retest:** fixture replay shows no event, property or sequence that differs between flagged and unflagged users; the allow-list contains no `pain`, `decision` health codes, `red` band or `limited`.

---

### BSEC-V3-004 — RLS is still unscheduled and v3 adds ~9 user-scoped tables, including special-category (Medium, **gate for `0012` and for the US cohort**)

**OWASP Top 10:** A01:2021 · **OWASP API:** API1:2023 · **ASVS:** V1.4.2, V4.1.1
**Location / spec:** open BSEC-A-006, B-006, C-002, D-002, E-003 (`planing/qa-mvp-checklist.md` line 327 lists E-003 as pending); `TRD.md` §6.8–§6.13, §14.2 #1; `back-schema.md` §10.1

**Evidence:** five consecutive reviews recorded "no Postgres RLS" as Medium with the same fix; a read of `back/` finds none (no `ENABLE ROW LEVEL SECURITY`, no `app.user_id`, no role split). The v3 plan adds `equipment_inventories`, `walk_logs`, `complementary_logs`, `rest_logs`, `plan_reviews`, `food_setups` and new columns on `exercise_logs`, `workout_logs`, `plan_proposals`, and neither the TRD §14.4 nor the migration plan mentions RLS. App-layer filtering is the only isolation, and the new BOLA surface is larger (V3-002, V3-011).

**Impact:** one missed `WHERE user_id` in the new code path leaks ED, medical or inventory data across tenants. The Medium rating stays (app-layer tests pass), but five accepted Mediums with no owner or date are now one structural risk.

**Fix (Agent 13):**
1. Ship the **mechanism once**, before the first new table (`0007a` or inside `0008`): app DB role that is not the table owner and has no `BYPASSRLS`; `SET LOCAL app.user_id = :sub` in the request transaction; policy `USING (user_id = current_setting('app.user_id', true)::uuid)` with `WITH CHECK`; `FORCE ROW LEVEL SECURITY`.
2. Every **new** v3 table gets its policy in its own revision (no new table without RLS). `food_setups` **must** have it before `0012`.
3. Retrofit of the A–E tables is one revision, scheduled before the US cohort gets real accounts.
4. Operator paths (cohort script, retention cron) use a separate role and are audited (V3-015).

**Retest:** with the app role and no GUC, every user-scoped table returns 0 rows; with a GUC for user A, user B's rows are invisible and `INSERT` with B's `user_id` fails.

---

### BSEC-V3-005 — Plaintext side channels re-expose the Food flags that D3 decided to keep encrypted (Medium)

**OWASP Top 10:** A02:2021, A04:2021 · **ASVS:** V8.3.4, V6.1.1
**Location / spec:** `TRD.md` §6.11.3 (`walk_logs.level_applied` "NULL when `show_targets = false` (e.g. `ed_signals`)"), §6.12.3 (`training_plans.walk_level`), §6.13.1, §8.6; `back-schema.md` §7.9.7, §7.9.11, §15.1 D3/D4

**Evidence:**
- Decision D3 (derive the flags from the envelope, no plaintext columns) is right. But `walk_logs.level_applied` is **NULL exactly when `ed_signals`** is true, in a plaintext, high-volume log table. Anyone with table read access recovers the ED flag for every user who logged a walk.
- Other plaintext correlates: `user_profiles.weight_tracking_locked_at` (a lock exists, source unknown), absence of `body_weight_logs` rows, `weight_tracking_enabled`, `walk_logs` minutes with no 10–15 min short walks (low-EA rule).
- `health_screenings.status` plaintext (T6) is binary and needed on every gated request; acceptable (see ruling), but it is also in `GET /health-screenings/current` along with flagged ids (T7).

**Impact:** the encryption of `food_setups` protects less than the design implies; a DB dump reveals ED and low-EA status through `walk_logs`.

**Fix (Agent 04 → 13/14):**
1. Remove the NULL signal: store `level_applied` **always** (the plan's `walk_level`) or drop the column (level is derivable from the plan version at that date). Display suppression is a client rule, not a data shape.
2. Accept `weight_tracking_locked_at` (needed to enforce D-001 on the sync path without a decrypt) but document it as health-derived plaintext: never logged with identifiers, never in analytics, only in aggregates under V3-015.
3. Accept plaintext `status` with these conditions: owner-only, `Cache-Control: no-store`, never logged with an identifier, never in analytics or cohort row-level output, never in LLM grounding beyond what §7.20 lists.
4. Keep D3: no plaintext flag columns now or later.

**Retest:** schema review shows no column whose nullability or presence encodes a Food flag; a DB dump scan finds no ED or low-EA indicator outside the envelopes.

---

### BSEC-V3-006 — Per-set pain data: plaintext `pain_flag` plus exercise id re-identifies the area; `plan_reviews.inputs_summary` "counts by code" is ambiguous (Medium)

**OWASP Top 10:** A02:2021, A04:2021 · **ASVS:** V8.3.4
**Location / spec:** `TRD.md` §6.11.1 (`pain_flag`, `pain_area_client_id`, `substituted_for_exercise_id`, `substitution_reason = 'pain'`), §6.12.1 (`inputs_summary` "pain event counts by code, no areas"), §7.18; PRD NFR-03

**Evidence:**
- The area is encrypted in `pain_areas` and "never copied to the set", which is correct. But `exercise_logs` stores plaintext `(exercise_id, pain_flag = true, set time)` and `substituted_for_exercise_id` with `substitution_reason = 'pain'`. A back squat flagged ⇒ knee, hip or lower back; a bench press ⇒ shoulder. The body region is inferable from plaintext.
- NFR-03 already classifies the per-set pain flag as special-category, yet it is a plaintext boolean on a bulk table covered by sync, export and (still) no RLS.
- `inputs_summary` says "pain event **counts by code, no areas**". If "code" means the area code, area information is stored in plaintext JSONB in `plan_reviews`.
- The closing function needs pain events (server recompute) so the flag cannot simply disappear.

**Fix:**
1. Keep `pain_flag` plaintext (needed for the in-session safety stop and the server recompute) and **treat the whole row as special-category**: RLS (V3-004), excluded from logs, analytics (V3-003), cohort row output, and LLM grounding (only a status).
2. Define `inputs_summary` pain content as `{pain_events_total: int, pain_substitutions: int}` only. **No area codes.** Put that in the JSON Schema with `additionalProperties: false`.
3. Do not index or expose `(exercise_id, pain_flag)` aggregates by user in any operator output.
4. `pain_area_client_id` must be validated as belonging to `sub` (composite FK `(user_id, pain_area_client_id) → pain_areas (user_id, client_id)`), and requires `pain_flag = true` (already in the spec; enforce as a DB CHECK too).

**Retest:** `plan_reviews.inputs_summary` fixture with an area key → 422; a set row referencing another user's `pain_area_client_id` → rejected row, never stored.

---

### BSEC-V3-007 — Sentry and 422 scrubbing are prefix lists that v3 does not extend (Medium)

**OWASP Top 10:** A09:2021 · **OWASP API:** API8:2023 · **ASVS:** V7.1.1, V7.1.2, V8.3.4
**Location / spec:** `TRD.md` §7.13 (extends only the **422 handler** path list), §14.2 #5, §14.4; built `back/app/shared/sentry.py`

**Evidence:** the built scrubber drops bodies only for four prefixes (`/api/v1/onboarding`, `/health-screenings`, `/profile`, `/account`) and redacts only the keys in `STRIP_KEYS` (`answers`, `q1`…`q7`, `weight_kg`, `height_cm`, `birth_year`, …). The v3 paths that carry the most sensitive bodies are **not** listed: `/setup*` (F1–F4: `E1`…`E4`, `P1`, `weight_loss_medication`, `breastfeeding`), `/food-setup*`, `/equipment-inventory*`, `/plan-reviews*`, `/proposals*`, `/sync*` (per-set pain). The new key names (`weight`, `height`, `E1`…`E4`, `P1`, `pain_flag`, `pain_areas`, `values`) are not in `STRIP_KEYS` either. Earlier open items A-016 (422 echoes raw records on `/sync`) and B-008/C-004 (Sentry on `/sync`) are still open and now carry per-set pain.

**Fix (Agent 14):**
1. **Deny by default:** drop `request.data`, query string and cookies for **every** path; allow-list only non-sensitive transaction names and status codes. No body in any Sentry event, ever.
2. 422 handler: field names only for **all** paths, not a path list (`/sync*`, `/setup*`, `/proposals*` included). Pydantic models with health fields use `Field(repr=False)`.
3. Extend `STRIP_KEYS` as defence in depth with every v3 sensitive key; add a unit test that walks the v3 Pydantic models and fails when a field is neither in `STRIP_KEYS` nor marked non-sensitive.
4. `no-store` on `/sync/pull`, `/setup*`, `/food-setup/status`, `/plan-reviews*`, `/proposals*`, `/equipment-inventory` (closes B-007/C-005 for the new routes).
5. Structlog processors reject dict values on keys outside an allow-list (request id, user id, route, status, duration).

**Retest:** forced exception inside each new handler with an ED body → the Sentry event fixture and the log capture contain no body, no key from the list, no value.

---

### BSEC-V3-008 — Rate limits, body size and per-user quotas for the new endpoints (Medium)

**OWASP API:** API4:2023 Unrestricted Resource Consumption · **ASVS:** V11.1.4, V13.2.6
**Location / spec:** `TRD.md` §7.18 ("per-user push rate limit", ≤ 500 rows per table, ≤ 1 MB), §7.17, §14.2 #8, T12; built `back/app/modules/coach/rate_limit.py`

**Evidence:** limiters exist only for coach, auth, verify and export, all **in-process** (reset on deploy, per instance). `/sync`, `/setup`, `/equipment-inventory`, `/plan-reviews`, `/proposals/system`, `/health-screenings`, `/food-setup/status` have none in the spec except a one-line "per-user push rate limit". One push can carry 6 tables × 500 rows; each touched `date` triggers a recovery recompute over its load window. Dates are unbounded (V3-011). The 1 MB cap is enforced after parsing unless a middleware checks it first. B-005 / D-003 (unbounded sync lists) are still open.

**Fix (Agent 14):**

| Endpoint | Limit (per user) | Body cap |
| -------- | ---------------- | -------- |
| `POST /sync/push` | 30 / min, 600 / day | 1 MB (check `Content-Length` and stream limit **before** parsing) |
| `GET /sync/pull` | 60 / min | — |
| `PATCH /setup/{block}` | 60 / min | 16 KB |
| `PUT /equipment-inventory` | 20 / hour | 16 KB |
| `POST /health-screenings` | 5 / day | 8 KB |
| `GET /food-setup/status` | 30 / min | — |
| `POST /plan-reviews` | 10 / hour | 16 KB |
| `POST /proposals/system`, `/proposals/{id}/decision` | 10 / hour | 8 KB |

Cap distinct touched dates per push (≤ 60) and cap recompute work per request. Back the limiters with Postgres or Redis counters before running more than one instance (T12) and always before the US cohort. Return 429 with no body detail.

**Retest:** burst above the limit → 429; 1.1 MB body → 413 before parsing; push with 400 distinct dates → 422.

---

### BSEC-V3-009 — Input validation: setup values, inventory JSONB, `reason_params`, `adjustments[]`, F1 free text (Medium)

**OWASP Top 10:** A03:2021 Injection, A04:2021 · **OWASP API:** API3:2023, API4:2023 · **ASVS:** V5.1.3, V5.1.4, V5.2.4, V5.3.4, V13.2.1
**Location / spec:** `TRD.md` §6.10.1, §7.14, §7.16, §7.17, §6.12.1–§6.12.2, §13.6; `back-schema.md` §7.9.2; open BSEC-E-004

**Evidence and gaps:**
1. **Inventory JSONB (point 3).** Good: `additionalProperties: false`, bounded arrays, weights 0.5–500 with unit enum, no free text. Missing:
   - The schema is enforced only in the app. Add DB `CHECK (jsonb_typeof(items) = 'object' AND pg_column_size(items) <= 4096)` and `CHECK (place IN …)`.
   - Numeric hygiene: finite numbers only (`allow_inf_nan = False`), at most 2 decimals, de-duplicate and sort weights **before** hashing. `inventory_hash` and `inputs_hash` must use one canonical form, or parity falsely fails and "server wins" masks real drift.
   - `place = gym` ⇒ `items` is **dropped**, not stored (the spec says "ignored"; make it "discarded").
   - Mass assignment: `weights_known`, `source`, `revision`, `user_id`, `hash` are never accepted from the body. `weights_known` is derived (true for `source = user`).
   - Storage vs injection: items are bound as one JSONB parameter and the keys are a closed set, so no SQL/JSON-path injection **as long as** no code builds `jsonb_path_query` or `->` with user text. State it as a rule and test it. There is no HTML render path (RN, JSON export).
   - The same document is copied into `training_plans.inputs_snapshot`: bound that column's size too.
   - The `migrated_v2` backfill row (dumbbells with unknown weights) must itself validate against the schema, or loading it breaks `GET /equipment-inventory`.
2. **Setup `values`** (`PATCH /setup/{block}`): use a **discriminated union per `(block, step)`**, each with `extra = forbid` and strict types. Never a generic `dict`. Step numbers are enums, not free ints.
3. **`reason_params` / `inputs_summary` / `adjustments[]`** (extends open E-004): E-004 is still open on the built router (`back/app/modules/proposals/router.py` has `reason_key: str` with `max_length = 128` and a free `dict`). v3 adds `new_mesocycle.adjustments[]` with no element schema and `inputs_summary` JSONB. Require: enumerated `reason_key`, a per-key params model, quantities as `{v, u}` with the 0.5–1000 and unit bounds, `adjustments[]` ≤ 8 items of an enum, total serialized size ≤ 2 KB.
4. **F1 `other_text` (≤ 40 chars free text)** contradicts `back-schema.md` §1 principle 7 ("no free-text health notes") and the F-rule "ask only what changes a decision": free text drives no rule (example foods come from codes). Allergies typed there are health data. **Remove it** (replace with a boolean `other`). If kept: ≤ 40, strip control characters, inside the envelope only, never rendered as HTML, never logged, never in grounding or export formatting that evals it.
5. `PUT /equipment-inventory` mixes **LWW on `client_updated_at`** with **revision conflict 409** (back-schema §13, TRD §7.16). Pick one: optimistic concurrency with `base_revision` in the body (409 on mismatch). Do not trust a client timestamp for ordering (V3-011).

**Fix:** as above. **Retest:** unknown key in `items`, `NaN` weight, 501 lb, 21 dumbbell weights, 4.1 KB document, `weights_known` in the body, a `values` key not in the step schema, oversized `reason_params`, and `adjustments` with 9 items → all 422 with field names only.

---

### BSEC-V3-010 — `safety.py` rules not implemented and incomplete for loads, days, minutes and walk (Medium; prerequisite of V3-002)

**OWASP Top 10:** A04:2021 · **OWASP API:** API6:2023 · **ASVS:** V5.1.5, V13.1.1
**Location / spec:** `TRD.md` §13.6 (validator 2.0.0, items 1–9), §6.12.3, §7.19; open BSEC-E-002; built `back/app/modules/proposals/domain/safety.py`

**Evidence:** E-002 recorded that the TRD §13.4 rules (volume, equipment, pain) are not implemented. v3 §13.6 lists nine rules as "added", still as documentation. Gaps against what was asked (impossible loads, days, minutes, walking):

| Area | In the spec | Missing |
| ---- | ----------- | ------- |
| **Loads** | Sets-per-muscle caps, "+2 sets" | Any **load** rule: a raised load must be ∈ the inventory's available weights (the `A_low` / `A_high` rule, `app-flow.md` §6.7), ≤ +10% unless the documented large-jump levers apply, finite, 0.5–1000 in a valid unit. Unit mismatch between inventory and set |
| **Days** | ≤ 4, weekdays count = days, no strength on `rest` day | ISO weekdays unique and in 1–7; `day_kinds` still has exactly one `rest` after the change; no hard lower-body day before a recurring hard activity |
| **Minutes** | "session minutes ≤ user minutes" | `change_days.session_minutes ∈ {30, 45, 60, 75}`; weekly minutes bound |
| **Walk** | `set_walk_level` "reserved and used by §13.5" (ambiguous) | Reject `set_walk_level` until implemented. Level 3 blocked when `food_setup_completed` is false or any of `ed_signals`, `low_ea_signals`, `obstetric_or_lactation`, `clinical_exclusion` — **enforced server-side**, not only by the client ruleset |
| **Equipment** | Feasible "with the inventory revision named by the diff" | There is **one current inventory row**; old revisions exist only inside plan snapshots, so the validator cannot evaluate an old revision. At create **and** accept, require `inventory_hash` = the current row's hash (TOCTOU: the user edits inventory between create and accept) and `place` = `equipment_inventories.place` |
| **`new_mesocycle`** | `{mesocycle_index, adjustments[]}` | `mesocycle_index` must equal `plan.mesocycle_index + 1` (client-supplied value is untrusted) |
| **Plan rows via sync** | `training_plans.walk_level` "mutable in place through the plan row sync" (§6.12.3) | A generic plan-row sync is a mass-assignment path. Allow-list **one column** (`walk_level`) on that path and validate it against server-computed `offered_levels` (which needs the Food flags: decrypt on this rare write only, not per sync); on rejection return the server value |

**Fix (Agent 14):** implement all of the above in `safety.py` with fixtures shared with the TS `applyDiff` twin; `proposals/domain/safety.py` stays the single enforcement point for coach **and** system origins. **Gate:** BSEC-E-002 and E-004 closed before `0011`.

**Retest:** fixtures for each row above (load not in inventory, +25% jump, duplicate weekday, 50-minute session, `set_walk_level 3` with `ed_signals`, stale `inventory_hash`, wrong `mesocycle_index`, extra plan-row column over sync) → `rejected_invalid` / 422.

---

### BSEC-V3-011 — Sync v3: LWW clock poisoning, orphan sets, volume and date bounds, parent tombstones (Medium)

**OWASP API:** API4:2023, API1:2023 · **ASVS:** V4.1.1, V13.2.6
**Location / spec:** `TRD.md` §7.18, §6.11.1–§6.11.4, T25, §7.17; `back-schema.md` §8.1 (LWW upsert `WHERE EXCLUDED.updated_at >= current`), §7.9.4

**Evidence and gaps:**
1. **LWW trusts a client timestamp.** A device with a wrong clock, or a tampered one, sending `updated_at = 2099` makes every later correct write from any device lose the `>=` guard, permanently for that row. It only hurts the owner, but multi-device and wrong clocks are normal. The pull cursor is already server-side (good); the write guard is not.
2. **Orphan sets (T25):** §7.18 says "rejected row `workout_log_missing`", T25 says "server **parks** orphans". Parking means storing rows without a parent: needs a GC, a quota and a tenant-safe reference. The set → parent link is `workout_log_client_id` (no FK).
3. **Volume:** "≤ 60 set rows per workout log" must be enforced against the **existing + incoming** count, not per push; otherwise 60 per push is unbounded. No per-day or lifetime quota is specified for `walk_logs` (unique per date is not stated, only for `rest_logs`), `complementary_logs` or sets.
4. **Dates:** no window. Offline sync legitimately arrives weeks late, but dates years away feed the recompute loop (V3-008).
5. **Parent tombstone:** deleting a `workout_logs` row does not say what happens to its set rows; pull may return live sets with a deleted parent.
6. **References:** `pain_area_client_id`, `plan_session_client_id`, `workout_log_client_id` have no same-tenant DB guarantee.

**Fix (Agent 14 / 13):**
1. Clamp: `updated_at_effective = min(client_updated_at, server_now + 5 min)`; reject rows more than 24 h in the future; record the clamp (count only).
2. **Reject orphans, do not park** (the client retries after the parent is pushed; set rows are pushed after the parent exists locally). If parking is kept, cap it (≤ 200 rows per user, 7-day TTL purged by the existing cron).
3. Quotas per user: sets ≤ 60 per workout (existing + incoming), ≤ 400 set rows per day, ≤ 6 `walk_logs` per day, ≤ 3 `complementary_logs` per day, ≤ 5 `workout_logs` per day, ≤ 50k rows per table lifetime.
4. `date` window: `[today − 400 d, today + 1 d]` (the +1 covers timezones).
5. A parent tombstone **cascades** to its set rows in the same transaction.
6. Composite FKs `(user_id, ref_client_id) → target (user_id, client_id)` for every `*_client_id` reference.

**Retest:** `updated_at = 2099` → clamped and later edits still win; set push before parent → `workout_log_missing` and no row; 61st set → rejected; date in 2090 → 422; parent delete → sets tombstoned.

---

### BSEC-V3-012 — Idempotency, concurrency and eligibility of plan-creating operations (Medium)

**OWASP API:** API6:2023 · **ASVS:** V11.1.1, V11.1.6
**Location / spec:** `TRD.md` §7.14 (`/setup/training/complete`), §7.19, §6.12.1 (unique `(user_id, plan_id, kind)`), §6.12.2; `back-schema.md` §7.9.9–§7.9.10

**Evidence:**
- `POST /plan-reviews` is "idempotent by `client_id`" but the only stated unique is `(user_id, plan_id, kind)`. A retry with the same `client_id` must return the same row; a **different** `client_id` for the same `(plan, kind)` must 409. Both need DB constraints: `UNIQUE (user_id, client_id)` and `UNIQUE (user_id, plan_id, kind)`.
- **Eligibility:** nothing stops `kind = closing` before the mesocycle ends or `week2` on day 1. A premature post **consumes the single slot**, so the real review can never be created (self-inflicted DoS of a core feature) and can drive a premature `new_mesocycle`.
- `POST /proposals/system`: "one pending per origin (409 `proposal_pending`)" must not fire on a **retry** of the same `client_id`; look up `(user_id, client_id)` first and return the existing row.
- `POST /setup/training/complete` ("idempotent") and `POST /proposals/{id}/decision` from two devices can create two plan v1 or two plan versions N+1 without a lock.

**Fix (Agent 14):** server-side eligibility from the **server clock and plan dates** (`review_not_due` 409; `closing` only at the last week, or in test mode for a partial mesocycle per §13.6); `SELECT … FOR UPDATE` on the profile row (`/setup/training/complete`) and on the plan row (accept); unique `(user_id, version)` on plans; `(user_id, client_id)` unique on `plan_reviews`, `plan_proposals`; the retry-first lookup order above.

**Retest:** double submit and two-device accept → one plan; `closing` on day 1 → 409; same `client_id` twice → same response.

---

### BSEC-V3-013 — Retention is longer than the data's purpose; backups and WAL sit outside the promise (Medium)

**OWASP Top 10:** A04:2021 · **ASVS:** V8.3.2, V8.3.5
**Location / spec:** `TRD.md` §6.6, §6.14, §14.4 #2; `back-schema.md` §15.1 D2, §12

**Evidence:** superseded `health_screenings` rows (the old Q1–Q7 envelopes) are kept **365 days** for no product function (only the current row drives gating; clearance stores its own flag and timestamp). `food_setups` is overwritten on redo (good), but an **overwrite is not a delete**: the old ciphertext survives in WAL, replicas and backups for the provider's retention window. `DELETE /account` is a hard delete with cascade, but the same backup tail applies. `guardrail_reason_ciphertext` (profile) and `food_setups` hold the same trigger code twice.

**Fix:**
1. Superseded `health_screenings`: **purge the ciphertext after 30 days** (PO may extend to a hard maximum of 90 with a stated reason). After the purge keep only what an audit needs (`superseded_at`, no answers).
2. `food_setups`: current row only, no history table, no audit copy.
3. Document and set the backup/PITR retention at the provider (e.g. ≤ 7–14 days) and state it in the privacy copy: deletion is complete "within N days including backups". Add a test that a restore of a backup older than the window is impossible.
4. One source of truth for the ED trigger code (the `food_setups` envelope); `guardrail_reason_ciphertext` keeps only the obstetric case it holds today, or is rewritten from the single source.
5. The purge cron stays authenticated (`X-Cron-Secret`), logs counts only, and is covered by the retention test of TRD §12.4.

**Retest:** a row superseded 31 days ago has `answers_ciphertext IS NULL`; after `DELETE /account` no table has the user's rows; backup retention config is asserted in the deploy checklist.

---

### BSEC-V3-014 — Lock lifecycle: a Food redo can lift a lock owned by another source (Medium — safety integrity)

**OWASP Top 10:** A04:2021 · **OWASP API:** API6:2023 · **ASVS:** V11.1.1
**Location / spec:** `app-flow.md` §7.0 ("A changed answer reruns the branch table immediately"), `TRD.md` §6.13.1 (redo overwrites), §6.9.1 (`weight_tracking_locked_at` reused), §7.14 (F5 rejected when locked); open BSEC-D-001

**Evidence:** `weight_tracking_locked_at` is one column written by the obstetric path (`apply_obstetric_weight_lock`, from the screening), by ED and low-EA branches (Food), and read by sync and profile. A Food redo that answers all "No" recomputes the branches. If the recompute simply clears the lock, it also clears an **obstetric** lock that came from the health check. D-001 (weight sync not gated by the lock) is still open and is the enforcement point for the whole guardrail.

**Fix:**
1. Track lock sources inside the encrypted envelope (`lock_sources: ["food_ed", "food_lowea", "screening_obstetric", …]`); the plaintext column is **set when the union is non-empty** and cleared only when it is empty.
2. A Food redo only changes the Food-owned sources.
3. Close D-001 first: the sync path rejects `body_weight_logs` while locked.
4. Ask the Nutrition Coach whether an ED-source lock may be lifted by self-report in one step (this is a product call; the record should at least keep a count of lifts for the aggregate script, under V3-015).

**Retest:** obstetric screening + Food redo "all No" → still locked; ED lock + redo → lock follows the product decision; weight push while locked → rejected.

---

### BSEC-V3-015 — Cohort aggregate script: bulk decryption, weak threshold, existing health join (Medium)

**OWASP Top 10:** A01:2021, A09:2021 · **ASVS:** V8.3.4, V1.4.1
**Location / spec:** `TRD.md` §10.4 (`back/scripts/export_cohort_attributes.py`), §10.5 (safety counts, "< 5 users"), §14.4 #3; `back-schema.md` §15.1 D10; PRD §7 guardrails

**Evidence:**
- To count ED and low-EA branches the script must **decrypt every `food_setups` row**: it needs `HEALTH_DATA_KEYS`, i.e. a bulk-decryption capability that no other path has.
- The existing v2 script already outputs `(analytics_id, goal, training_experience, effective_screening_status)` and joins it with the PostHog export. That is a record-level link between a pseudonymous event stream and health status (V3-003).
- Threshold < 5 with a total cohort of 100–300 (US perhaps 20–50): almost every health cell is small and sits at the edge of the threshold. Suppressing one cell while publishing totals and the other cells lets the suppressed value be derived (differencing). Weekly re-publication leaks deltas.

**Fix (Agent 14, decision by Agent 17):**
1. **Suppression rule (D10):** health-derived cells (ActiveLimited, ED, low-EA, obstetric, pain 14-day, safety stops) need **k ≥ 10**; other cells k ≥ 5. Add **complementary suppression** (never publish a total and all-but-one cell), no cross-tab of a health cell with region, locale, sex or goal (one dimension at most), round counts above threshold to the nearest 5, report cumulative per cycle rather than weekly deltas, and report percentages only with a denominator ≥ 30.
2. **Remove `effective_screening_status` from any record-level output** of the v2 script. It outputs aggregates only for safety fields; per-user attributes are restricted to non-health fields (goal, experience).
3. **Operator controls:** the script runs only in the production environment by a named operator with a separate DB role (V3-004) and a key reference limited to read; each run is logged (who, when, output hash; no content) and the output file goes to controlled storage with an expiry.
4. Decrypt call sites are enumerated and tested (V3-019).

**Retest:** unit test on the suppression function with edge counts (4, 5, 9, 10, totals with one hidden cell); a grep of the script output schema shows no per-user health field.

---

### BSEC-V3-016 — Dual-write mirror breaks at the edges of the v3 ranges; backfill lacks assertions (Medium)

**OWASP Top 10:** A04:2021 · **ASVS:** V5.1.4, V13.1.3
**Location / spec:** `TRD.md` §6.8 (dual-write), §6.9.1, §7.17; `back-schema.md` §7.9.1, §10.1; built `0002_slice_a_onboarding.py` lines 77–80, `0005_slice_d_food.py` line 43

**Evidence:** the built v2 constraints are `weight_kg NUMERIC(4,1) BETWEEN 30 AND 250`, `height_cm SMALLINT BETWEEN 120 AND 230`, and `body_weight_logs.weight_kg BETWEEN 30 AND 250`. The v3 ranges are "conversions of the v2 limits", but the exact factor makes the edges fall outside the mirror's check:
- 66.0 lb = 29.94 kg → `NUMERIC(4,1)` 29.9 **< 30** (violates the CHECK)
- 47 in = 119.38 cm → SMALLINT 119 **< 120**
- 91 in = 231.14 cm → 231 **> 230**

A valid v3 save at those edges fails the mirror write, and because it is the same transaction as the onboarding save, **the user cannot complete onboarding** (or log weight), with a 500 instead of a 422. 47 in (3 ft 11 in) is a real adult height.

**Fix:** (a) pick v3 bounds that convert **inward** (e.g. 66.2–551.1 lb, 48–90 in) **or** widen the v2 CHECKs in `0007` (they are dropped in `0013` anyway); (b) clamp the mirror value to the v2 range instead of failing, since v3 never reads it; (c) the migration tests of `test_0007_0013.py` include the six edge values; (d) each backfill step asserts row counts before and after and raises on mismatch; (e) CHECKs on large tables use `NOT VALID` then `VALIDATE`.

**Retest:** save 66.0 lb, 47 in, 91 in, 551.0 lb → 200 and mirrors within range; the migration fails loudly if any backfill count differs.

---

### BSEC-V3-017 — Migration rollback, enum values, lossy downgrade, `0013`, and real data outside production (Medium)

**OWASP Top 10:** A04:2021, A05:2021 · **ASVS:** V1.14.x, V8.3.x
**Location / spec:** `back-schema.md` §5.1, §10.1; `TRD.md` §6.8, §11.3, T14, T15, §14.4 #9; `back-schema.md` §10 ("Neon branching provides ephemeral DBs per PR/preview")

**Evidence and risks (point 7):**
1. **Enum values and code rollback.** `ADD VALUE 'partial'` (and `complementary`, new `origin`) is irreversible in Postgres. After the first row with `partial` exists, a **code rollback** to a build whose Python `StrEnum` does not know the value makes SQLAlchemy raise on load: `GET /sync/pull`, export and the recompute path return 500 for every user who has such a row. Flags protect the screens, not the deserialization.
2. **Lossy downgrade.** `0007`–`0012` downgrades silently drop v3-only data (loads in lb, inventory weights, walks, reviews, Food answers); `0013` has no downgrade.
3. **`0013` guard.** "Agent 17 sign-off, no client older than the v3 build, QA checklist" has no data-level proof. It drops `exercise_logs.load_kg` and `body_weight_logs.weight_kg` irreversibly.
4. **Non-production data.** Neon preview branches branch from a parent that contains users; TRD also speaks of "staging builds with real data". That copies special-category data into environments with weaker access and, if the key is shared, readable.
5. `partial` in its own revision (`0010a`) is correct and Postgres 16 allows it, but a failed `0010` leaves the value in place (harmless).
6. The backfill is transactional and fast at beta scale; the expand additions are nullable or constant-defaulted (no table rewrite).

**Fix:**
1. **Ship tolerance first:** the code that **reads** `partial`, `complementary` and `origin` ships (and is deployed everywhere) **before** any client can write them, and the rollback target must be a build that reads them. For unknown future values map to a safe neutral (e.g. `partial → adjusted` on read) instead of raising.
2. Downgrades of `0007`–`0012` **refuse** when v3-only data exists unless `ALLOW_LOSSY_DOWNGRADE=1`, and print counts.
3. `0013` gate adds: a **restore drill** (restore the latest backup to a scratch DB and run the QA suite), mirror equality check per table, zero v2 clients in `sync_metadata` for 14 days, and a verified PITR window.
4. **Preview and staging use synthetic data only.** Previews branch from a scrubbed or empty parent; `HEALTH_DATA_KEYS` and `JWT` secrets differ per environment, so a copied ciphertext is unreadable outside production.
5. Migrations contain no secrets and no real identifiers; seeds are synthetic.

**Retest:** deploy v2 code against a DB with a `partial` row → pull still works; a downgrade with v3-only rows is refused without the override; restore drill logged.

---

### BSEC-V3-018 — Emergency numbers: region default, spoofing, staleness, post-filter (Medium — safety)

**OWASP Top 10:** A04:2021 · **ASVS:** V5.1.3
**Location / spec:** `TRD.md` §13.7, §7.20, §6.9.1 (`country` semantics), T23; `back-schema.md` §7.2 (`country TEXT NOT NULL DEFAULT 'CO'`); PRD NFR-13

**Evidence (point 8):**
1. **The server default points to a verified number for the wrong country.** `user_profiles.country` is `NOT NULL DEFAULT 'CO'`. The v3 onboarding writes it "only when not null". A new user whose device returns no region (T23: simulators, some devices) keeps `'CO'`, and the coach substitution for `[[emergency_number]]` reads the stored `country`, so a US user can receive **123** (a verified Colombian number) in a crisis reply, the opposite of the "unknown ⇒ generic phrase" rule.
2. **Two sources of truth.** The client resolves copy from the **live** device region; the coach resolves it from the **stored** `country`, updated only when the profile is patched. After a move, travel or a changed phone region they disagree.
3. **Spoofing.** The region is client input. A user can set it freely, and the effect is limited to that user's own copy and units, so it is not an authorization issue. The real risk is a *plausible mismatch* (a phone bought in the US used in Colombia), which shows a specific number that may not route.
4. **Input validation.** `device_region` should be validated as an ISO 3166-1 alpha-2 value from a fixed list; anything else is discarded, not stored.
5. **Post-filter.** A regex for raw numerals fails on harmless numbers ("123 reps") and misses spelled numbers ("nine one one") and prompt-injected wrong numbers.
6. **Missing region (asked explicitly):** fallback is `default` ⇒ generic copy with no digits, units default to the `default` entry of `region_config.v1` (metric) with the unit toggle visible on the data screen, and never block the user. That part is sound; the server default in (1) is what breaks it.

**Fix:**
1. v3: make the stored region nullable with **no default**; keep `'CO'` for existing v2 rows but mark them `region_source = 'legacy_default'`; the resolver treats a null or legacy value as unknown unless the live device region confirms it.
2. **One resolver** (live device region sent with the coach request, falling back to stored, then `default`) shared by the client and the coach substitution; the response never shows a specific number without `copy_verified = true`.
3. **Name the country in the copy** ("Emergency in the United States: 911"), plus the generic line, so the user can spot a mismatch. Verify with the coaches and the founder before US copy ships (already NFR-13).
4. Validate `device_region` against the ISO list; reject or discard otherwise.
5. Post-filter: block a closed list of known emergency numbers in digit **and** word forms (es, en) and tests with prompt-injection cases; substitution tokens are replaced only in assistant output, never in user content.
6. Treat `region_bucket` and `region` as self-reported everywhere (V3-025).

**Retest:** new account with a null region and a coach crisis reply → "your local emergency number", no digits; `device_region = "ZZ"` → not stored; US-region account with `copy_verified = false` → generic.

---

### BSEC-V3-019 — Key management residual and decrypt call sites (Medium; extends A-005)

**OWASP Top 10:** A02:2021 · **ASVS:** V6.2.1, V6.4.1
**Location / spec:** `TRD.md` §8.1–§8.3, §8.6, §14.2 #6; open BSEC-A-005; `back-schema.md` §7.9.11

**Evidence:** v3 doubles the volume of special-category data under the **same** env-var key set (`HEALTH_DATA_KEYS`): screenings, pain areas, guardrail, `food_setups`. Rotation is "add a key, optional re-encrypt script". The `food_setups` AAD (`food_setups:<user_id>:<version>`) has no row or revision component, so an older valid ciphertext for the same user and version can be restored by anyone with DB write access (replay of an old answer set). The set of code paths that decrypt grows: `GET /food-setup/status`, export, branch recompute at F3/F4 (which also decrypts screening Q6 for the breastfeeding and P1 rules), walk-level validation (V3-010) and the cohort script (V3-015).

**Fix:**
1. Add a revision counter or `answered_at` to the `food_setups` AAD, and keep `encryption_key_id`.
2. The **re-encrypt script is mandatory** (not optional) and tested before the US cohort or the first real user.
3. Enumerate decrypt call sites in one module and enforce with a test that greps for `decrypt_json` outside it; the cohort script and export use a read-only key reference.
4. Plan the move to a managed KMS or secret manager with envelope encryption through the existing `KeyProvider` port before scale.
5. Separate keys per environment (V3-017).

**Retest:** swapping an older `food_setups` blob for the same user fails authentication; the decrypt-site test passes.

---

### BSEC-V3-020 — Under-18 data is written and then nulled; outbox keeps the date (Low)

**ASVS:** V8.3.4
**Location / spec:** `TRD.md` §6.9.1 ("null every profile field written so far"), §7.13.2 ("in one transaction the server writes the profile … returns blocked"); PRD NFR-03 ("Under-18: no health data stored")

**Evidence:** the order "write, then null" puts a minor's weight, height and date through WAL and backups. The offline outbox holds the data screen until ack.

**Fix:** evaluate the age gate **before** any write; for under 18 persist only `blocked_at` (no profile fields). The client wipes the outbox entry (the date included) on ack or on blocked. Under Option B the date is never persisted at all (V3-001).

---

### BSEC-V3-021 — Screening redo: no rate limit and a one-step bypass of the limited gate (Low)

**Location / spec:** `TRD.md` §7.15, §6.10.2, §6.6; `app-flow.md` §4.3

**Evidence:** `POST /health-screenings` supersedes the current row on every redo. A limited user can redo with all "No" and become cleared in one step (self-declared by design, known). Each redo adds a superseded row.

**Fix:** rate limit 5/day (V3-008); keep the product decision (self-report) but record the count of redo-to-cleared transitions as an aggregate under V3-015; purge per V3-013.

---

### BSEC-V3-022 — Coach grounding: `Food: restricted` goes to an external LLM; typing of status vs flags (Low)

**Location / spec:** `TRD.md` §7.20, §8.6

**Evidence:** the grounding list is acceptable (status only). `Food: restricted` is itself a health-derived bit sent to the LLM provider (processor). The same decrypt module produces both the owner flags and the grounding status.

**Fix:** two distinct types, `FoodStatusPublic` (`ok | restricted`) for grounding and `FoodFlagsOwner` for the owner endpoint and export, so grounding code cannot reach the flags; keep `restricted` only where the prompt needs it to avoid deficit advice; confirm a zero-retention agreement with the LLM provider (PO/ops); a grounding unit test asserts the prompt contains none of: DOB or year, weights, loads, equipment weights, answers, pain detail, F3/F4 content.

---

### BSEC-V3-023 — `GET /food-setup/status` shape (Low)

**Location / spec:** `TRD.md` §7.14 (`{ completed, ed_signals, low_ea_signals, obstetric_or_lactation, clinical_exclusion, referral_card, weight_tracking_locked }`)

**Evidence:** owner-only and `no-store` is right. `referral_card` is under-specified: if it is the card key it names the branch (`disorderedEating`, `obstetric`), which is the same information as the flags. The response is a decrypt oracle for the owner only, but it is also the data the client caches in SecureStore (`food.flags`).

**Fix:** `referral_card` is an opaque enum already implied by the flags (no extra information); no server-side caching of the response; the client wipes `food.flags` on sign-out, delete and identity change (Agent 16 item); the response is never logged (V3-007); `/setup` carries only step numbers and timestamps.

---

### BSEC-V3-024 — US cohort: privacy points for the PO only (Info — **requires legal review**)

**This is not legal advice.** The data design below is relevant to the questions the PO should put to counsel **before** any US user has a real account. None of this was assessed for legal effect.

| Topic | Why it touches this design | Engineering readiness that helps whatever the answer is |
| ----- | -------------------------- | ------------------------------------------------------- |
| **Washington My Health My Data Act** and similar state consumer-health-data laws (e.g. Nevada, Connecticut provisions) | Health-check answers, pain, ED, pregnancy and **menstrual-regularity (P1)** answers, weight, and inferences about them may count as consumer health data; the laws can require separate consent for collection and for sharing, a dedicated notice, deletion that reaches processors, and may allow private suits. *Requires legal review* | `consent_type` is a native enum (add a value later); per-region analytics kill switch (V3-003); deletion propagating to processors (below); minimal storage (V3-001, V3-013) |
| **CCPA/CPRA** and other state comprehensive privacy laws | Health data is "sensitive" in several of them; applicability depends on thresholds the beta may not meet. *Requires legal review* | Export (exists) and delete (exists) cover access and deletion; the rights-request channel is a PO task |
| **FTC Health Breach Notification Rule** and FTC Act §5 | A health app outside HIPAA can face notification duties for a breach that includes **unauthorized disclosure**, for example health signals sent to analytics or ad vendors, and deception claims if the privacy copy and the data flows differ. *Requires legal review* | V3-003 removes the health signals from PostHog; a **breach runbook** with the notification clock; vendor list matches the privacy copy |
| **PostHog Cloud US and the LLM provider** as processors | US users' events and grounding go to third parties; contracts, purpose limits and retention matter. *Requires legal review* | Server-side call to delete the person in PostHog on `DELETE /account` (backend secret only, never in the app); zero-retention terms for the LLM provider |
| **Minors** (COPPA, state teen-privacy rules) | The 18+ gate is self-declared; a minor who lies is possible. *Requires legal review* | Under Option B no DOB is retained; blocked flow stores nothing (V3-020) |
| **HIPAA** | Likely not a covered entity, but only counsel can confirm | — |
| **Law-enforcement and civil requests** for reproductive-health or ED data | The P1 and pregnancy answers raise the stakes of a request. *Requires legal review* | Keep P1 only as the derived branch code (already), no history (V3-013), a written request-handling policy |
| **App store disclosures** (Google Play data safety, and Apple's if iOS follows, Q-V3-11) | Must match the real flows | Data-flow inventory from this report |

---

### BSEC-V3-025 — Cohort tag integrity (Info)

`region_bucket` (`US | CO | other`) is client-reported and goes straight to PostHog. A tester abroad, or one who changes the phone region, pollutes the cohort that learning-gate condition 5 keeps separate. Not a security flaw; treat the tag as self-reported and cross-check with the backend `country` / locale when Agent 26 reads the data. UUIDv7 ids are time-ordered: never rely on them as secrets.

---

## Hunt results (the nine points asked)

| # | Topic | Result |
| - | ----- | ------ |
| 1 | `birth_date` A / B / C | **Recommend B.** V3-001 (High until the spec is changed). Derivation of 18+: exact at input on the server UTC date, then `birth_year` + `age_confirmed_at`; conservative bounds for 50 and 45 |
| 2 | `health_screenings` shared record, `food_setups` | Encryption design **Pass** (AES-GCM, AAD, status-only responses). Findings: V3-005 (side channels), V3-013 (retention and backups), V3-014 (lock lifecycle), V3-019 (keys, AAD revision), V3-022/023. Flags **derived from the envelope** (D3 ruling). Analytics and grounding exclusion fails on event shape: V3-003 |
| 3 | Equipment inventory JSONB | Acceptable plaintext; add DB CHECKs, canonical hash, mass-assignment guard, remove F1 free text: V3-009. Injection: no vector while keys are a closed set |
| 4 | New endpoints, diff ops | **High V3-002**; authz by `sub` is sound for path-less endpoints but body references are the new BOLA surface; RLS V3-004; rate limits V3-008; idempotency V3-012; `safety.py` V3-010 |
| 5 | Per-set, walk, complementary | LWW poisoning, orphan sets, quotas, dates, cascade: V3-011; pain per set: V3-006 |
| 6 | Analytics | **High V3-003**; "enumerated or bucketed" rule is right but the **sequence** leaks; threshold < 5 is too low for health cells: V3-015 (k ≥ 10, complementary suppression) |
| 7 | Migrations `0007`–`0013` | Expand-contract is sound. V3-016 (mirror CHECK edges), V3-017 (enum rollback, lossy downgrade, `0013`, non-prod data). `partial` in its own revision: correct |
| 8 | Region, emergency numbers | V3-018: server default `'CO'` defeats the generic fallback; spoofing is self-harm only; name the country; one resolver |
| 9 | US cohort | V3-024: items for the PO, **requires legal review** |

---

## OWASP matrices (design level)

### Top 10 2021

| Risk | Result |
| ---- | ------ |
| A01 Broken access control | **Partial** — no path `user_id`; body references and RLS: V3-002, V3-004, V3-011 |
| A02 Cryptographic failures | **Partial** — envelope sound; side channels, keys, AAD: V3-005, V3-019 |
| A03 Injection | **Pass (design)** — JSONB bound, closed keys; keep the rule in V3-009 |
| A04 Insecure design | **Fail** — V3-001, V3-002, V3-003 |
| A05 Misconfiguration | **Partial** — non-prod data, backups: V3-013, V3-017 |
| A06 Vulnerable components | BLOCKED — no code or lockfile for v3 |
| A07 Authentication failures | **Pass (unchanged)** |
| A08 Integrity failures | **Partial** — dual-write mirrors, canonical hashes: V3-009, V3-016 |
| A09 Logging failures | **Partial** — Sentry and 422 path lists: V3-007 |
| A10 SSRF | **N/A** — no user-supplied URL in v3 |

### API Security Top 10 (2023)

| Risk | Result |
| ---- | ------ |
| API1 BOLA | **Partial** — V3-002, V3-011 |
| API2 Broken authentication | **Pass (unchanged)** |
| API3 Property level | **Partial** — V3-002, V3-009, V3-010 |
| API4 Resource consumption | **Partial** — V3-008, V3-011 |
| API5 BFLA | **Pass** — no admin route; operator script in V3-015 |
| API6 Sensitive business flows | **Partial** — V3-002, V3-012, V3-014 |
| API7 SSRF | **N/A** |
| API8 Misconfiguration | **Partial** — V3-007, V3-017 |
| API9 Inventory | **Pass** — endpoint list above |
| API10 Unsafe consumption | **Partial** — LLM output post-filter: V3-018 |

### ASVS L2 (sample)

| Chapter | Result |
| ------- | ------ |
| V4 Access | App-layer pass; RLS and body references open |
| V5 Validation | Open items V3-009, V3-010 |
| V6 Cryptography | V3-019 |
| V7 Errors and logging | V3-007 |
| V8 Data protection | V3-001, V3-005, V3-006, V3-013 |
| V11 Business logic | V3-012, V3-014 |
| V13 API | V3-008, V3-011 |

---

## Remediation backlog

| ID | Sev | Owner | Task | Effort | Slice |
| -- | --- | ----- | ---- | ------ | ----- |
| BSEC-V3-001 | **High** | 04 → 13/14 | Adopt Option B; update TRD/back-schema; no `birth_date` column; boundary rules in ruleset | M | 1 |
| BSEC-V3-003 | **High** | 04 → 12 (16 review) | Reshape analytics allow-list; branch-independent event sequences; negative fixture test | M | 1 (file), then each slice |
| BSEC-V3-002 | **High** | 04 → 14 | Server builds the diff from a verified review; required `review_id`; handoff enforced server-side; composite FKs | L | 5 |
| BSEC-V3-004 | Medium | 13 | RLS mechanism + per-new-table policies; retrofit A–E | L | 2 (mechanism), 6 (`food_setups`), pre-US |
| BSEC-V3-005 | Medium | 04 → 13 | Remove `level_applied` NULL signal; document plaintext health-derived columns | S | 3 |
| BSEC-V3-006 | Medium | 04 → 14 | `inputs_summary` pain schema with no areas; composite FK for pain refs | S | 4 |
| BSEC-V3-007 | Medium | 14 | Deny-by-default Sentry body drop; global 422 field-names-only; `STRIP_KEYS`; `no-store` | M | 1 |
| BSEC-V3-008 | Medium | 14 | Limits and body caps table; shared counters before multi-instance | M | 1–4 |
| BSEC-V3-009 | Medium | 14 / 13 | Discriminated setup schemas; inventory CHECKs and canonical hash; drop F1 free text; bound `reason_params`, `adjustments[]` | M | 2 |
| BSEC-V3-010 | Medium | 14 | `safety.py`: loads, days, minutes, walk level, inventory hash, `mesocycle_index`, plan-row allow-list; close E-002 | L | 5 |
| BSEC-V3-011 | Medium | 14 / 13 | Clock clamp, reject orphans, quotas, date window, tombstone cascade, composite FKs | M | 3–4 |
| BSEC-V3-012 | Medium | 14 | Eligibility window, row locks, unique constraints, retry-first lookup | M | 2, 5 |
| BSEC-V3-013 | Medium | 14 / ops | 30-day purge of superseded ciphertext; backup/PITR retention; single ED source | M | 6 |
| BSEC-V3-014 | Medium | 14 | Lock sources in the envelope; close D-001 first | M | 6 |
| BSEC-V3-015 | Medium | 14 | Suppression k ≥ 10 / 5, complementary suppression, no row-level health output, operator controls | M | 6 |
| BSEC-V3-016 | Medium | 13 | Inward bounds or wider v2 CHECKs; clamp mirror; backfill assertions; edge tests | S | 1 |
| BSEC-V3-017 | Medium | 13 / ops | Read-tolerant enums shipped first; refuse lossy downgrades; `0013` restore drill; synthetic non-prod data | M | 3–4, 7 |
| BSEC-V3-018 | Medium | 04 → 14 | Nullable region with no default; one resolver; country named in copy; ISO validation; post-filter list | M | 1 |
| BSEC-V3-019 | Medium | 14 | AAD revision; mandatory re-encrypt script; decrypt-site test; per-env keys | M | 6 |
| BSEC-V3-020 | Low | 14 | Gate before write; outbox wipe | S | 1 |
| BSEC-V3-021 | Low | 14 | Rate limit and aggregate for redo | S | 2 |
| BSEC-V3-022 | Low | 14 | Typed status vs flags; grounding test | S | 6 |
| BSEC-V3-023 | Low | 14 / 12 | Opaque `referral_card`; no server cache; client wipe | S | 6 |
| BSEC-V3-024 | Info | **PO** | Counsel review before real US accounts | — | pre-US |
| BSEC-V3-025 | Info | 26 | Treat `region_bucket` as self-reported | — | — |

---

## Gates to build

| Gate | Applies before | Condition | Findings | Type |
| ---- | -------------- | --------- | -------- | ---- |
| **G1** | Slice 1: `0007`, §7.13, onboarding, `events.ts` | Decision D1 recorded as **Option B** and the TRD/back-schema updated; analytics allow-list reshaped per V3-003; Sentry deny-by-default; v3 ranges or mirror CHECKs fixed; region nullable with no default; gate-before-write | V3-001, V3-003, V3-007, V3-016, V3-018, V3-020 | **Blocking (High)** + Medium to close in the slice |
| **G2** | Slice 2: `0008`, setup, inventory, shared screening | RLS mechanism in place (role, GUC); discriminated setup and inventory schemas; limits table live; F1 free text removed; row locks on completion | V3-004 (mechanism), V3-008, V3-009, V3-012, V3-021 | Medium gate (scheduled) |
| **G3** | Slices 3–4: `0009`, `0010a`, `0010`, walk, sets, sync v3 | Read-tolerant enums deployed first; sync clamp, quotas, date window, orphan rejection, cascade; `level_applied` fix; pain `inputs_summary` schema | V3-005, V3-006, V3-008, V3-011, V3-017 (1–2) | Medium gate |
| **G4** | Slice 5: `0011`, `/plan-reviews`, `/proposals/system` | **V3-002 redesign accepted**; `safety.py` rules implemented and E-002, E-004 closed; eligibility and uniqueness; two-user IDOR suite (E-005 closed) | **V3-002**, V3-010, V3-012 | **Blocking (High)** |
| **G5** | Slice 6: `0012`, Food setup, `/food-setup/status` | RLS on `food_setups`; lock sources and D-001 closed; retention and backup settings; suppression rule; re-encrypt script, AAD revision, decrypt-site test; typed status | V3-004, V3-013, V3-014, V3-015, V3-019, V3-022, V3-023 | Medium gate |
| **G6** | Any production release (incl. closed beta with real data) | Per-env keys, synthetic non-prod data, backup retention documented | V3-013, V3-017 (4), V3-019 | Medium gate |
| **G7** | `0013` contract | Agent 17 sign-off with a **restore drill**, mirror equality per table, no v2 clients for 14 days, verified PITR window | V3-017 | Medium gate |
| **G8** | **First real US account** | Counsel review of V3-024; RLS retrofit of A–E; limiters on shared storage; per-region analytics switch; processor deletion path; breach runbook | V3-004, V3-008, V3-024 | PO gate (*requires legal review*) |

Re-invoke Agent 17 after: the TRD/back-schema update for D1 and the analytics list; the `/proposals/system` redesign; each migration `0007`–`0013` (code review); any change to the encrypted records, the aggregate script, or the region and emergency-number resolver.

---

## Sign-off

**Design approved with conditions.** Open Critical: **0**. Open High: **3** (V3-001, V3-002, V3-003). Medium: **16**. Low: **4**. Info: **2**. Canonical path: `planing/security-review-backend-v3-plan.md`.

Slices 1 and 5 are blocked by the High findings above; Slices 2–4 and 6 may proceed in parallel with their scheduled Medium gates. No dynamic test was possible: all PoC steps are for the retests after each slice exists.
