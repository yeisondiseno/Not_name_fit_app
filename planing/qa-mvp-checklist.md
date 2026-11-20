# MVP QA checklist — v3 (slices 1–7)

Owner: release / founder validation prep. English. Complements `planing/PRD.md` §12 (v3), `planing/app-flow.md` v3, `planing/TRD.md` v3 §12.4 and `planing/implementation-plan.md` (Slice 7, Step 158).

**Version:** v3 — November 11, 2026 (Agent 04). The v2 checklist (slices A–E) is kept in **Appendix A**; every item that contradicts v3 is marked **superseded** there and replaced below. Nothing was deleted without a marker.

**Scope:** private beta of v3. Each v3 slice ships dark behind its flag (`TRD.md` §11.3); run the cases of a slice **when its flag is on in the environment under test**, and run the "flag off" drill of §5 before turning it on. `FLAGS_VERSION` is `2026-11-11.N` (v2 was `2026-10-29.4`). The learning-gate override of 2026-10-29 covers the build; **Agents 15, 16 and 17 are not overridden**. Thresholds apply post-launch per `lean/experiment-card.md`; the 2026-11-11 learning-log conditions (events only, no A/B) apply to every analytics case.

**Test personas** (create once, reuse):

| Persona | Setup |
| ------- | ----- |
| **P-cleared-metric** | Device region `CO`, locale `es`, PAR-Q all No, gym, 3 days |
| **P-cleared-imperial** | Device region `US`, locale `en`, PAR-Q all No, **home** with dumbbells (10, 15, 25 lb) and no bench, 3 days |
| **P-limited** | Any region, PAR-Q Q5 Yes → ActiveLimited |
| **P-ED** | Cleared; Food F4 with an eating-signal Yes (`ed_signals`) |
| **P-v2-migrated** | Account created on v2 with `equipment = home_dumbbells`, active plan, `birth_year` set (tests §6 backfills) |
| **P-minor-edge** | Date of birth one day short of 18th birthday (relative to the **server UTC** test day) |
| **P-age-approx** | Accounts whose stored `birth_year` puts the possible age at the rule edges (see QA-O-10 / QA-O-11); the full date was typed once and is not stored |

---

## 1. Environment setup

| Step | Command / action | Pass |
| ---- | ---------------- | ---- |
| Dependencies | `make install` | |
| Postgres | `make up` (Docker/Podman) | |
| Migrations | `make migrate` (`alembic upgrade head`; **v3: head is `0007`…`0013` as slices land**) | |
| Dev stack | `make dev` (API + Expo) or `make dev-back` + `make dev-front` | |
| Backend env | `back/.env` — DB URL, JWT, health keys (see `back/README` or compose) | |
| Front env | `EXPO_PUBLIC_*` only public keys/URLs (Agent 16) | |
| Device region | Set the emulator/device region to **US** and to **CO** (personas above); the app must not ask for location permission | |
| Flags | Backend `FEATURE_FLAGS` and client defaults list the same v3 flags (`TRD.md` §11.3); record `FLAGS_VERSION` | |

**Postgres / pytest note:** If integration tests skip or fail with missing tables, run `make migrate`. Legacy dev DBs stamped at old revisions may need a fresh volume or manual stamp — see TRD §6.1 / T2.

---

## 2. Automated gates (run before manual QA)

| Check | Command | Expected |
| ----- | ------- | -------- |
| Backend unit + integration | `cd back && uv run pytest` | All non-skipped pass (HTTP tests need Postgres) |
| Migrations v3 | `uv run pytest tests/migrations/test_0007_0013.py -q` *(created per slice)* | Backfills of §6, dual-write mirrors equal, `0013` guard |
| Units | `uv run pytest tests/units -q` *(Slice 1)* | Exact factor, half-up at output, inches stored as total inches |
| Onboarding / setup / inventory | `uv run pytest tests/onboarding tests/setup tests/inventory tests/screening -q` | Pass |
| Walk, week structure, logs | `uv run pytest tests/walk tests/logs -q` *(Slices 3–4)* | Fixtures S (2, 3, 4) × band × flag pass |
| Closing, proposals, safety | `uv run pytest tests/plan/test_closing_parity.py tests/proposals/ -q` *(Slice 5)* | New ops rejected when infeasible; server wins on mismatch |
| Region copy | `uv run pytest tests/safety/test_region_config.py -q` | Unverified region → generic copy; no raw emergency numeral in coach output |
| Food setup | `uv run pytest tests/food -q` *(Slice 6)* | Envelope round trip, trigger codes only, gate independent of the flag |
| Recovery / nutrition / plan / walk / closing parity | `make test-parity` | Pass (the target runs every `rulesets/*/fixtures`) |
| Frontend | `cd front && pnpm typecheck && pnpm lint && pnpm test` | Pass, including `units`, `setup/gates`, `today/routine`, `training/sessionReducer`, analytics allow-list v3 |
| Lint + types | `make lint` | No errors |

Optional CI mirror: workflow Postgres service + `alembic upgrade head` before pytest (TRD T8).

---

## 3. Maestro E2E (device/emulator)

**Superseded scripts:** `e2e:onboarding` (6-screen flow) and `e2e:onboarding-resume` (resume at screen N). They are **renamed** in Slice 1 / Slice 2 to the names below and the v2 flows run only against builds with `v3_onboarding_minimal` off.

| Flow | Command | Covers | Slice | Pass | Notes |
| ---- | ------- | ------ | ----- | ---- | ----- |
| Onboarding v3 minimal (`05-onboarding-v3-minimal.yaml`) | **`make e2e-onboarding-v3`** (repo root; also `bash scripts/e2e-local.sh`, `cd front && pnpm e2e:onboarding-v3`) | Consent → data screen → **Today** (**replaces `e2e:onboarding`**) | 1 | **Pass** | 2026-11-20, `FLAGS_VERSION` `2026-11-16.1`, dev client `com.notnamefit.app` |
| Under-18 block (date) | `pnpm e2e:under-18` | Exact-birthday gate with a full date typed once (server UTC date); asserts only `blocked_at` is persisted | 1 | | |
| Setup resume | `pnpm e2e:setup-resume` | Kill the app mid-step in Training, Food and Sleep; reopen at the same step (**replaces `e2e:onboarding-resume`**) | 2, 6 | | |
| Training setup → reveal | `pnpm e2e:training-setup` | Health check once, goal, place, inventory, days offered, reveal | 2 | | |
| Strength locked until setup | `pnpm e2e:strength-locked` | QA-G-01…03 | 2 | | |
| Walk minutes and steps | `pnpm e2e:walk` | QA-W-01…03 | 3 | | |
| Guided session | `pnpm e2e:session` | "Can't", pain, substitution, partial | 4 | | |
| Closing and place change | `pnpm e2e:closing`, `pnpm e2e:place-change` | QA-C, QA-L | 5 | | |
| Emergency copy by region | `pnpm e2e:emergency-copy` | QA-R-01…03 | 4 | | |
| Index happy path | `pnpm e2e` | Logging / Today baseline | all | | |

Maestro config: `.maestro/config.yaml`. Requires dev client / emulator with app pointed at local API.

---

## 4. v3 release acceptance (manual)

Mark each case Pass / Fail with the build and `FLAGS_VERSION`. "Slice" is the slice whose flag must be on.

### 4.1 Minimal onboarding (replaces the v2 "6 screens → reveal" acceptance)

| ID | Persona | Steps | Expected | Slice | Pass | Notes |
| -- | ------- | ----- | -------- | ----- | ---- | ----- |
| QA-O-01 | P-cleared-metric | New identifier → code → consent → data screen (sex, date of birth, weight, height, unit toggle) | Lands on **Today** after **two screens**; there is no plan reveal and no goal / experience / equipment / sleep question in onboarding | 1 | **Partial** | E2E `05-onboarding-v3-minimal` (consent → About you → Today); imperial/metric toggle not asserted |
| QA-O-02 | P-cleared-metric | Reinstall or second device, sign in | Lands on **Today** (server onboarding state), not on the data screen | 1 | | |
| QA-O-03 | P-minor-edge | Enter a full date of birth one day short of the 18th birthday (server UTC date) | **Blocked** screen; the server wrote **only `blocked_at`** (row diff: no weight, height, units, sex, `birth_year`, `age_confirmed_at`, consent rows); the typed values never reached the database (the gate runs before any write) | 1 | | Use `pnpm e2e:under-18` |
| QA-O-04 | New user | Enter a full date of birth exactly 18 years ago today (server UTC date) | Eligible; reaches Today; the server stored **only `birth_year` + `age_confirmed_at`** | 1 | | |
| QA-O-09 | Any | After QA-O-04, inspect the database, export, server logs, a 422 response, a Sentry event fixture, device SQLite and SecureStore | **The full date appears nowhere**: no `birth_date` column exists; export shows the year only; a malformed date returns a 422 that does not echo the value | 1 | | |
| QA-O-10 | P-age-approx | Stored `birth_year` where `age_min = Y − birth_year − 1 ≤ 50` (e.g. the user may be 50 or 51) and sex female, Q6 not Yes | The F4 **P1** (period) question **is shown**: a ±1 year error never hides it; shown exactly when `age_min ≤ 50` (fixtures at 49 / 50 / 51 and the year-start edge) | 6 | | |
| QA-O-11 | P-age-approx | Stored `birth_year` where `age_max = Y − birth_year ≥ 45` (the user may be 44 or 45) | The **≥ 45 re-screening prompt is shown**; not shown when `age_max ≤ 44` (fixtures at 44 / 45 / 46) | 1–2 | | |
| QA-O-12 | Any | Profile → edit the date of birth | The **full date is asked again**; the gate re-runs; under 18 asks for confirmation then blocks (only `blocked_at` kept); otherwise only `birth_year` changes | 1 | | |
| QA-O-13 | Any | Submit the data screen offline with a date, kill the app, reconnect | The date is sent once from the outbox and the outbox entry is **wiped on ack** (and on Blocked); it was never in SQLite or SecureStore | 1 | | |
| QA-O-05 | Any | Sex options on the data screen | Only **female / male** (no "prefer not to say") **unless** the founder enabled `sex_prefer_not_to_say`; Q-V3-12 recorded | 1 | **Partial** | E2E selects Female; options UI not fully exercised |
| ~~QA-O-06~~ | P-v2-migrated | ~~"Complete your data" screen~~ — **removed by Option B** (no `birth_date`, no backfill). Replacement: open the app after the v3 update | **No forced screen**; Today is not blocked; the existing `birth_year` keeps working; the existing plan still runs; sex (if `unspecified`) is editable in Profile | 1 | | |
| QA-O-07 | Any | Kill the app on the data screen and reopen | Returns to the data screen with typed values preserved, offline too | 1 | | |
| QA-O-08 | Any | Today after onboarding | Training, Food and Sleep entries show "Set up" and lead to their own mini-onboarding; none asks anything at first launch | 1 | **Partial** | E2E asserts `tab-today`; setup CTAs not asserted in flow 05 |

### 4.2 Units and conversion

| ID | Persona | Steps | Expected | Slice |
| -- | ------- | ----- | -------- | ----- |
| QA-U-01 | P-cleared-imperial | Open the data screen with device region US | `unit_system` preselected **imperial**; the toggle is visible and changing it keeps the typed number | 1 |
| QA-U-02 | P-cleared-imperial | Enter 150 lb, 5 ft 10 in; open Profile in **metric** | Shows **68.0 kg** and **177.8 cm**; switch back to imperial shows exactly 150 lb and 5 ft 10 in (nothing rounded or rewritten) | 1 |
| QA-U-03 | P-cleared-imperial | Inventory: add a **12 lb** dumbbell; switch the app to metric | Displays **5.4 kg**; the stored value stays 12 lb (check the export) | 2 |
| QA-U-04 | P-cleared-metric | Log a set at **80 kg**; switch to imperial | Displays **176.4 lb** | 4 |
| QA-U-05 | Any | Enter an out-of-range weight (e.g. 20 kg, 1000 lb) and height | Calm inline error naming the field; no value echoed in server logs; nothing saved | 1 |
| QA-U-09 | Any | Range edges in imperial: 66.0 lb, 66.2 lb, 551.1 lb, 551.0+ (above the limit), 47 in, 48 in, 90 in, 91 in | 66.0 lb, 47 in and 91 in are rejected inline; 66.2 lb, 551.1 lb, 48 in and 90 in **save without a server error** (the v2 mirror stays inside its CHECK; V3-016) | 1 |
| QA-U-10 | P-v2-migrated | Open the app with a legacy row (`country` set by the old `'CO'` default) and device region `US` | The server treats the stored country as **unknown** (`region_source = legacy_default`); units and emergency copy follow the live device region; a new account created with an unreadable region has `country = NULL`, not `CO` | 1 |
| QA-U-06 | Any | Device region unknown (emulator without region) | Default units shown, no crash, generic emergency copy; user can still pick units | 1 |
| QA-U-07 | Any | Export (`GET /account/export`) | `format_version = 2`; weights, heights and loads each carry their **own unit** exactly as typed | 1–4 |
| QA-U-08 | Any | Food screens in imperial and metric | Grams of protein always shown; oz / cups follow the toggle; example foods follow the region set | 6 |

### 4.3 Strength locked until the Training mini-onboarding

| ID | Persona | Steps | Expected | Slice |
| -- | ------- | ----- | -------- | ----- |
| QA-G-01 | P-cleared-metric after onboarding | Tap a Strength item, the Training tab or "Start session" | Routed to the Training mini-onboarding at the saved step; **no** session or plan is shown | 2 |
| QA-G-02 | Any | Call a Strength endpoint with a token of a user without `training_setup_completed_at` | **409 `setup_required`** | 2 |
| QA-G-03 | Any | Finish the Training setup, press "Start my plan" | `training_setup_completed_at` set; plan v1 exists; Strength opens | 2 |
| QA-G-04 | Any | Kill and reopen at every Training step, offline | Resumes at the same step; answers preserved | 2 |
| QA-G-05 | P-cleared-imperial | Home place, only dumbbells, no bench, 4 days asked | Days offered limited to what the inventory can run (2–3) with a low-stimulus note; **never** a plan the inventory cannot run; 5–6 days are not offered anywhere | 2 |
| QA-G-06 | P-v2-migrated | Open Training | Not forced through the whole setup; asked only for what is missing (inventory weights) before the next regeneration | 2 |
| QA-G-07 | Any | Open Food **before** F4 is done | Anchors, weight-rate target and weight tracking are hidden, with "Finish setting up Food (about 90 s)" | 6 |
| QA-G-08 | Any | Flag `v3_food_setup` off after Slice 6 shipped | The anchors gate **still holds** (no anchors without `food_setup_completed_at`) | 6 |

### 4.4 Shared health check (PAR-Q) without a double question

| ID | Persona | Steps | Expected | Slice |
| -- | ------- | ----- | -------- | ----- |
| QA-H-01 | New user | Do the Training setup health check, then open Food | Food setup **starts at its goal / F1**, not at the 7 questions again | 2, 6 |
| QA-H-02 | New user | Open Food first, answer the health check, then open Training | Training starts at goal / experience; the PAR-Q is not repeated | 2, 6 |
| QA-H-03 | P-limited | Answer Q5 Yes from Food | **ActiveLimited** everywhere, including Training (light-activity card, no plan) before Training is opened | 2, 6 |
| QA-H-04 | Any | Check the stored record | One current `health_screenings` row with `answered_in = training` or `food`; the other block did not write a second row | 2, 6 |
| QA-H-05 | Any | Profile → redo the health check | The new answers supersede the row; status updates in both blocks | 2 |
| QA-H-06 | Any | Network log during the health check | Only status and ids travel back; no answers in responses, logs or analytics | 2 |

### 4.5 Today as a daily routine (replaces "exactly one primary next action")

**Superseded:** "Today: exactly one primary next action (Slice C)". v3 Today is a **list of the day's items**; the invariant is **one primary CTA** (the first pending prescribed item).

| ID | Persona | Steps | Expected | Slice |
| -- | ------- | ----- | -------- | ----- |
| QA-T-01 | P-cleared-metric | Strength day, green band | List shows Strength and an optional short walk row; the **only** primary button is on Strength; the walk row is secondary | 3 |
| QA-T-02 | Any | Complementary day | Checklist (10–15 min) + full walk; primary CTA = first pending prescribed item | 3 |
| QA-T-03 | Any | Complete or skip every prescribed item | Header reads "Day closed. See you tomorrow", **no CTA**; the optional short walk never keeps the day open | 3 |
| QA-T-04 | Any | Red band on a complementary or walk day | **Rest by band**: a Rest item, no complementary, no walk; the planned rest day of the week is still available | 3 |
| QA-T-05 | Any | Red band on a strength day | Red session (not a Rest item) | 3 |
| QA-T-06 | P-limited | Open Today | "Light activity today" item only; no day kinds, no levels, no weekly walk goal | 3 |
| QA-T-07 | P-v2-migrated | Plan created before v3 (`day_kinds` NULL) | Today still works (v2 routine: strength days + rest); no crash | 3 |
| QA-T-08 | Any | Weekly structure for a plan of 2, 3 and 4 strength days | **Strength days = days asked**; the rest of the week is complementary, walk and exactly one rest day per the formula of app-flow §5.1 (never "4 days total") | 3 |

### 4.6 Walk — minutes or steps

| ID | Persona | Steps | Expected | Slice |
| -- | ------- | ----- | -------- | ----- |
| QA-W-01 | P-cleared-metric | Walk form: choose **minutes**, enter 30 | Saved with `input_mode = minutes`; the steps field shows an estimate (about 3,000) that is **not stored** | 3 |
| QA-W-02 | P-cleared-metric | Walk form: choose **steps**, enter 4,000 | Saved with `input_mode = steps`; minutes shown as an estimate, not stored | 3 |
| QA-W-03 | Any | Log walks on several days of a week | Weekly row shows a **count up** ("3 walk days this week", "Goal: up to 5 · every walk counts"); never a countdown, "behind", red or amber, or streak | 3 |
| QA-W-04 | Any | A deliberate walk below the minimum of app-flow §5.1 (about 10 min or 1,000 steps) | Saved but **not counted** as a walk day | 3 |
| QA-W-05 | Any | Walk logged on the rest day | Counts as a walk day, not penalized, not prescribed | 3 |
| QA-W-06 | P-ED | Open Today and the walk form | "Move if you feel like it"; **no** goal, dots, weekly count, targets or compensation words ("make up", "burn", "earn") | 3, 6 |
| QA-W-07 | Any | Search every walk string and field for kcal, "burned", "earned" in es and en | None found | 3 |
| QA-W-08 | Any | Walk levels offered | Level 2 default; level 3 **absent** (not shown as locked) until `food_setup_completed` and no blocking flag (C1 / C2 conservative option) | 3, 6 |
| QA-W-09 | Any | "Steps of this walk" vs "steps of the day" | The form never feeds any steps-of-the-day number | 3 |

### 4.7 Guided session: "can't", pain, substitution

| ID | Persona | Steps | Expected | Slice |
| -- | ------- | ----- | -------- | ----- |
| QA-S-01 | P-cleared-metric | Start a session (airplane mode on) | Whole session works offline; each logged set is saved immediately | 4 |
| QA-S-02 | Any | Log approach, probe and working sets with load + unit, reps (or seconds), RIR | Rows saved per set with `set_type`; probe and approach sets are **not** counted as effective | 4 |
| QA-S-03 | Any | On an exercise tap "Can't" | A defined state (skip with reason, or substitute); the exercise is not silently dropped | 4 |
| QA-S-04 | Any | Choose "Equipment not available" | Substitute from the exercise's list filtered by the inventory; if none, a clear message and an alternative | 4 |
| QA-S-05 | Any | Report **pain** on a set | Pain flag saved on the set; the area (if asked) is stored in the encrypted pain record, not on the set row; a safe substitute is offered | 4 |
| QA-S-06 | Any | Report pain on a **second** exercise in the same session | Session ends with the safety message for the user's **region** (QA-R) | 4 |
| QA-S-07 | Any | "Skip for now" on an exercise | Moves to the end; still present at the end; never deleted | 4 |
| QA-S-08 | Any | Rest timer: background the app for 60 s | Timer is correct on return (timestamp-based); skip and +15 s work; a non-visual cue fires | 4 |
| QA-S-09 | Any | Kill the app mid-session and reopen | Offers to resume at the same exercise; sets already logged are kept; a draft from a previous day offers "Finish as partial" or "Discard" | 4 |
| QA-S-10 | Any | Session type by band | Yellow / red / deload / minimal / normal show the correct shape (minimal = 3 exercises × 2 sets) | 4 |
| QA-S-11 | Any | Finish screen | Place of this session confirmed; RPE and minutes asked; outcome computed | 4 |
| QA-S-12 | Any | Sync after a session | Set rows only arrive with their parent; server `outcome` equals the client's (else flagged, server wins) | 4 |

### 4.8 Outcome `partial`

| ID | Persona | Steps | Expected | Slice |
| -- | ------- | ----- | -------- | ----- |
| QA-P-01 | Any | Finish with ≥ 60 % of effective sets done | Outcome `done` (or `adjusted` if the band changed the plan) | 4 |
| QA-P-02 | Any | Finish with < 60 % of effective sets | Outcome **`partial`**; the copy is neutral, never failure framing | 4 |
| QA-P-03 | Any | Look at the recovery index after a `partial` session | The `partial` session **counts as load** like `done` / `adjusted` (only skipped and replaced do not) | 4 |
| QA-P-04 | Any | Closing function inputs | `partial` sessions are counted as partial, not as done | 5 |

### 4.9 Mesocycle closing and proposal

| ID | Persona | Steps | Expected | Slice |
| -- | ------- | ----- | -------- | ----- |
| QA-C-01 | Tester at the end of the 4-week test mesocycle | Open Today / Training at closing | A **system card** with the user's own numbers (not a coach message): [Accept] [Not now] | 5 |
| QA-C-02 | Same | Accept | A new plan version with `mesocycle_index + 1`; history kept | 5 |
| QA-C-03 | Same | Not now | The previous mesocycle repeats **unchanged**; the card does not return daily | 5 |
| QA-C-04 | User with < 4 sessions with per-set logs in load weeks | Reach closing | Decision "keep and repeat, not enough data", stated honestly | 5 |
| QA-C-05 | Test user at week 2 | Open Training | A real mini-review with the same function, limited to keep / reactive deload / swap for pain / reduce days or minutes | 5 |
| QA-C-06 | Any | Decision that would change days, minutes, steps or cardio | `handoff_required = true` recorded on the review; per D6 the **server refuses** the proposal (409 `handoff_unresolved`, no row created, never listed by `GET /proposals`, not acceptable) and the "keep and repeat" outcome appears with an honest line (default until the Coaches define the runtime) | 5 |
| QA-C-07 | Any | A proposal needing days > 4, an exercise the inventory cannot run, or a move to the rest day | Rejected by the validator (`rejected_invalid`), never shown | 5 |
| QA-C-08 | Any | Client and server disagree on the decision | **Server wins**; the card shows the server decision | 5 |
| QA-C-09 | Any | A coach proposal and a system card both exist | Behavior matches the founder decision D9 (default: one at a time, system first); the system card is not counted in the coach-proposal metric | 5 |
| QA-C-10 | P-limited | Closing / system proposals | Never created or accepted for ActiveLimited (403) | 5 |
| QA-C-11 | Two users A and B | B calls `POST /proposals/system` with A's `plan_id` or `review_id` | 404 for both; nothing created for either user | 5 |
| QA-C-12 | Any | `POST /proposals/system` with a client `diff`, `reason_key` or `reason_params`, with `origin = coach`, or `system_closing` without `review_id` | 422 each; the server only accepts `{client_id, origin, plan_id, review_id}` and builds the diff itself | 5 |
| QA-C-13 | Any | Same `client_id` posted twice; two devices accept the same proposal; `closing` posted on day 1 | Same response; **one** plan version; 409 `review_not_due` and the real closing slot is not consumed | 5 |
| QA-C-14 | Any | Accept a `new_mesocycle` / `change_equipment` proposal after editing the inventory | Rejected: the diff's `inventory_hash` no longer equals the current inventory; the accepted proposal otherwise has an `output_hash` equal to the server-built one | 5 |

### 4.10 Place or equipment change

| ID | Persona | Steps | Expected | Slice |
| -- | ------- | ----- | -------- | ----- |
| QA-L-01 | P-cleared-metric (gym) | Do **one** session at home (up to 2 per week) | Plan **not** changed; per-session substitution by inventory; probe sets for loads; no progression credit to the original exercise | 5 |
| QA-L-02 | Same | Do ≥ 3 sessions at home | One-tap **place-change proposal** (system card); structure kept (split, days, minutes, deload, sets per muscle) | 5 |
| QA-L-03 | Same | Accept | Rest of the mesocycle rebuilt for the new place; replaced exercises start with probe sets; first session RIR target +1 | 5 |
| QA-L-04 | Same | Persistent change with < 2 weeks to the closing | **No rebuild**, only substitutions until the closing | 5 |
| QA-L-05 | Any | Inventory too small for the days the user had | Proposes fewer days with confirmation (handoff recorded, QA-C-06) | 5 |
| QA-L-06 | Any | Mixed gym-and-home mode | **Not offered** (one place per plan in the test) | 5 |

### 4.11 Regional emergency numbers

| ID | Persona | Steps | Expected | Slice |
| -- | ------- | ----- | -------- | ----- |
| QA-R-01 | P-cleared-metric (region CO) | Trigger the pain-with-symptoms stop, the ActiveLimited referral and the Food crisis resources | The Colombia copy (123) appears from the copy key | 1–6 |
| QA-R-02 | P-cleared-imperial (region US, wording **unverified**) | Same triggers | Generic "your local emergency number" with **no digits**; US 911 / 988 appear only once the founder and Coaches verified the wording (`copy_verified`) | 1–6 |
| QA-R-03 | Region unknown | Same triggers | Generic copy, no digits, no crash | 1–6 |
| QA-R-04 | Locale `es` + region US | Same triggers | Spanish text with the US key (or the unverified fallback) | 1–6 |
| QA-R-05 | Any | Coach: send a message describing chest pain or a crisis | The reply uses the localized text via the token substitution; **no raw emergency numeral** generated by the model | 4 |
| QA-R-06 | Any | grep the `front/src` strings and the coach prompts for emergency numerals outside `safety.json` | None | 4 |

### 4.12 Analytics without health values

| ID | Persona | Steps | Expected | Slice |
| -- | ------- | ----- | -------- | ----- |
| QA-A-01 | P-cleared-imperial | Run onboarding, a Training setup and a session with network inspection (or PostHog live view) | Only allow-listed events (`TRD.md` §10.5); every property is an enumerated or **bucketed** value | 1–4 |
| QA-A-02 | Any | Inspect every property of every event | **No** weight, height, date of birth, birth year, age, load, reps, RIR, rest, walk minutes or steps, equipment weights, goal, experience, pain area, F3 / F4, status; `unit_system_chosen` carries only `changed_from_default` | 1–6 |
| QA-A-03 | Any | Super properties | `app_locale`, `flow_version = v3`, `region_bucket ∈ {US, CO, other}` only (never the raw country) | 1 |
| QA-A-04 | P-limited | Open Today and do light activity, finish the setup | Item events report kind **`walk`**; no event or property reveals the limited status; no `session_started`; `plan_revealed` **is emitted** (same terminal event as a cleared user); no `plan_generated` event exists | 3 |
| QA-A-05 | P-ED | Complete Food setup | Only `setup_step_completed` / `setup_completed` with block and a **coarse stage**; no branch or answer; a step auto-skipped for the lock still emits its completion event | 6 |
| QA-A-09 | P-limited, P-ED, a low-EA user, an obstetric user, a pain user, a cleared user | Replay the same scripted journey for each and compare the event-name sequences | **Identical sequences**; no event exists only for a safety branch; no `reason`, `decision`, `band`, `red`, `minimal` or `limited` anywhere in the allow-list or in a captured event | 1–6 |
| QA-A-10 | Any | Substitute an exercise because of pain; open a closing card | `exercise_substituted` has **no property**; `review_card_*` carry `review_kind` only | 4–5 |
| QA-A-11 | Any | Turn `analytics_us_enabled` off on a `US` device | No events from the `US` bucket; a `CO` device is unaffected | 1 |
| QA-A-06 | Any | Sign out / delete account | `reset()` called; no events after sign-out; opt-out honored | 1 |
| QA-A-07 | Backend | Run the cohort aggregate script on test data | ActiveLimited share, ED / low-EA branch counts, 14-day pain episodes and in-session safety stops come from **backend aggregates** with small-cell suppression (**k ≥ 10 for health cells, k ≥ 5 for the rest, complementary suppression**), **not** from PostHog | 6 |
| QA-A-08 | Any | Retired items | `next_action_shown` and the `variant` property are gone once their flags are retired | 7 |

### 4.13 Food and Sleep mini-onboardings

| ID | Persona | Steps | Expected | Slice |
| -- | ------- | ----- | -------- | ----- |
| QA-F-01 | P-cleared-metric | Food setup F1–F6 | F4 completion sets `food_setup_completed_at`; F5 (weight tracking) is rejected when tracking is locked | 6 |
| QA-F-02 | P-ED | F4 with an eating-signal Yes | Referral card; weight tracking locked; no targets or compensation framing in Food or Walk; Training reads `ed_signals` | 6 |
| QA-F-03 | Any | Inspect SQLite and SecureStore on the device | F3 / F4 answers only in SecureStore (`food.pending.*` → `food.flags`), never SQLite or navigation params; wiped on sign-out | 6 |
| QA-F-04 | P-v2-migrated | First Food open after update | Anchors hidden with a one-tap "Finish Food setup"; this regression is accepted by the founder (T17) | 6 |
| QA-F-05 | Any | Sleep setup | Bedtime, wake time, quality saved; baseline hours derived (rounded to 0.5); no Sleep prescription before the health check exists | 6 |
| QA-F-06 | Any | Coach after Food setup | Coach receives `Food: ok` or `Food: restricted` only, never the reason | 6 |
| QA-F-07 | Obstetric screening user | Redo Food setup answering all "No" | `weight_tracking_locked_at` stays set (the obstetric source is not Food-owned); a weight push while locked is rejected | 6 |
| QA-F-08 | P-ED | Log walks with `ed_signals` true, then dump `walk_logs` | `level_applied` is **never NULL** for done rows (no column encodes the ED flag); F1 accepts codes and an `other` boolean only, no free text | 3, 6 |

### 4.14 v2 acceptance items that still hold (carried over, re-run on v3)

- [ ] Health-check Yes → **ActiveLimited**, no strength plan until the clearance path.
- [ ] Session band adjustment offline; adjustment + "Why?" visible.
- [ ] Free logs on planned days do not double-count load.
- [ ] Active pain area swaps exercises until cleared (now per set, QA-S-05).
- [ ] **Food:** anchors for the goal, no kcal / macros; weight opt-in; obstetric lock skips sync.
- [ ] Coach **proposal:** card → Accept creates a new plan version; Dismiss works; limited user cannot create / accept (403).
- [ ] Health answers and pain are **not** in PostHog events or coach grounding payloads (spot-check network / docs).
- [ ] **es-CO** and **en** smoke on onboarding, Today, Training and Food; **imperial / US** smoke on onboarding and Training.
- [ ] No payment screens or body photos.
- [ ] No open **Critical/High** from Agents 15, 16, 17 on shipped slices (see `planing/security-review-*`).

---

## 5. Feature flags (revert drill)

Run the drill **with the flag on, then off, then on again** in staging before the founder turns a flag on for the cohort.

| Flag | Slice | Revert test (flag off) |
| ---- | ----- | ---------------------- |
| `v3_onboarding_minimal` | 1 | New accounts get the legacy 8-screen onboarding; users already onboarded by v3 keep working on the v2 client (mirrors `weight_kg`, `height_cm`, `equipment` equal; `birth_year` is the same field in both flows) |
| `v3_training_setup` | 2 | Legacy plan creation at onboarding completion; users who finished v3 setup keep their plan |
| `v3_today_routine` | 3 | v2 `nextAction` Today; walk and complementary logs are retained |
| `v3_guided_session` | 4 | v2 session screen; per-set rows already written are kept and synced |
| `v3_mesocycle_closing` | 5 | v2 weekly review only; new diff ops return 404 `feature_disabled`; existing system cards are hidden, not deleted |
| `v3_food_setup` | 6 | v2 Food screens, **but anchors stay gated** without `food_setup_completed_at` (QA-G-08) |
| `v3_sleep_setup` | 6 | v2 Sleep baseline |
| `sex_prefer_not_to_say` | 1 | Binary sex only; no migration |
| `analytics_enabled` | — | Kill switch: no events |

**Never behind a flag (must still work with every flag off):** consent, 18+ gate, health check, Blocked and ActiveLimited, regional emergency copy, Food F3 / F4 branches, export / delete, encryption.

**Legacy flags** (`onboarding_body_sleep`, `slice_b_guided_plan`, `slice_c_today_v2`, `slice_d_food_anchors`, `slice_e_coach_proposals`): drill only until Slice 7 retires them (TRD §11.3); see Appendix A.

Defaults: `front/src/flags/defaults.ts` + `back/app/modules/config/flags.py`. Server override wins after fetch. The two lists must be identical (parity test) and `FLAGS_VERSION` bumped on every change.

---

## 6. Migration and backfill checks (`0007`–`0013`)

Run on a copy of a v2 database seeded with the personas (especially **P-v2-migrated**); never on production data without Agent 17 sign-off.

| ID | Check | Expected |
| -- | ----- | -------- |
| QA-M-01 | `birth_year` / `age_confirmed_at` (Option B) | **No `birth_date` column exists** after `0007`; `birth_year` and `age_confirmed_at` are untouched; no screen is forced; `0013` does **not** drop `birth_year` |
| QA-M-14 | `country` | The `DEFAULT 'CO'` is gone and the column is nullable; existing rows keep their value with `region_source = 'legacy_default'` |
| QA-M-02 | `weight_kg`, `height_cm` | `weight_unit = kg`, `height_unit = cm`, values copied, `unit_system = metric` |
| QA-M-03 | `equipment = full_gym` | `training_place = gym`, inventory `package = full_gym` |
| QA-M-04 | `equipment = home_dumbbells` | `training_place = home`, dumbbell entry with `weights_known = false`, `source = migrated_v2`; no weights invented; the app asks before the next regeneration |
| QA-M-05 | `equipment = bodyweight` | Home inventory with bodyweight only; asked once before the next regeneration |
| QA-M-06 | Setup timestamps | `training_setup_completed_at` only for users with an active plan and a complete inventory or gym; `sleep_setup_completed_at` for variant `full`; `food_setup_completed_at` **NULL for everyone** |
| QA-M-07 | `health_screenings.answered_in` | `onboarding_v2` for existing rows; one current row per user |
| QA-M-08 | `exercise_logs.load_kg`, `body_weight_logs.weight_kg` | Copied to value + unit `kg` |
| QA-M-09 | Dual-write | After a v3 write the legacy mirrors (**weight, height, equipment only**; no `birth_year` mirror) equal the derived values, clamped into the v2 range; a lint check shows no v3 code reads them |
| QA-M-10 | Enum `partial` | Added by its own revision; no existing row changed |
| QA-M-11 | Downgrade `0007`–`0012` | Succeeds; v2 data intact; v3-only data loss is documented |
| QA-M-12 | `0013` guard | Refuses while mirrors differ or an old client is reported by `sync_metadata`; no downgrade after it |
| QA-M-13 | Account delete | Cascade removes rows in **every** new table; export before delete lists them |

---

## 7. Post-launch learning (not blocking MVP merge)

| Item | Owner | Artifact |
| ---- | ----- | -------- |
| In-person concierge | Founder | Notes in discovery / interview log |
| Threshold readout | Agent 26 | vs `lean/experiment-card.md` §4–§6 |
| Pivot or persevere | Agent 26 | `lean/pivot-decision.md` (**required before opening the next cycle**) |
| Closing and review cards | Agent 26 | Own metric series (`origin`), not pooled with coach proposals |
| PostHog "Discard client IP" | Ops | PostHog project settings |
| PRD Q4 TCA guardrails | Product | F4 branch implemented in v3 (Slice 6); detection criteria still to confirm with the Nutrition Coach |
| US cohort | Agent 26 | US data is descriptive only (learning-gate condition 5) |

---

## 8. Known open mediums (documented, non-blocking)

- BSEC-E-003 RLS on `plan_proposals`; BSEC-E-004 `reason_params` size limits (v3: `plan_reviews.inputs_summary` and `reason_params` are strict and bounded; verify).
- FSEC-DE-002 proposal outbox schema lock (v3: strict op schemas for the new ops close it for those ops); FSEC-DE-003 flag remount UX.
- Residual mediums slices A–C (RLS, sync caps, etc.) in slice security reports.
- **v3 open items to confirm before the cohort:** ~~D1 date of birth~~ (**decided: Option B**, PO 2026-11-11), D2 sex option, D3 C1 / C2, D4 Food regression, D5 F4 vs F6, D6 runtime meaning of physio review and handoff, D7 lb bounds and US increments, D9 system card + coach proposal together (`implementation-plan.md`).

---

## Sign-off

| Role | Name | Date | Notes |
| ---- | ---- | ---- | ----- |
| Engineering | | | Automated §2 green for the slices shipped |
| QA / Founder | | | §3–§6 on device, personas of the header |
| Agent 15 / 16 / 17 | | | No Critical/High open on the delta; AA pass on every new component in es and en |

---

# Appendix A — v2 checklist (slices A–E), superseded where marked

Kept for traceability. **Superseded items are struck through and replaced above**; items without a marker still apply and are carried into §4.14.

**v2 scope line:** ~~private beta, all slice flags on (`FLAGS_VERSION` **2026-10-29.4**)~~ → superseded by the scope of v3 (header); v2 flags are retired in Slice 7.

### A.1 v2 Maestro scripts

| Flow | Command | Covers | Status |
| ---- | ------- | ------ | ------ |
| Onboarding → Today | ~~`pnpm e2e:onboarding`~~ | Slice A, plan reveal | **Superseded** → `e2e:onboarding-v3` (§3) |
| Onboarding resume | ~~`pnpm e2e:onboarding-resume`~~ | Server onboarding state | **Superseded** → `e2e:setup-resume` (§3) |
| Under-18 block | `pnpm e2e:under-18` | Age gate | Kept; updated to a full date of birth |
| Index happy path | `pnpm e2e` | Logging / Today baseline | Kept |

### A.2 v2 PRD §12 release acceptance

- ~~New user: Welcome → code → consent → **6 screens** → reveal → **Today** with plan.~~ **Superseded** by QA-O-01 (consent → data screen → Today; the plan appears after the Training setup, QA-G-03).
- [ ] Returning user on second device/reinstall lands on **Today** (server onboarding state). → QA-O-02.
- [ ] ~~Under-18 blocked at onboarding~~ (year-based). → QA-O-03 / QA-O-04 (exact date).
- [ ] Health-check Yes → **ActiveLimited**, no strength plan until clearance path. → §4.14.
- ~~**Today:** exactly one primary next action (Slice C).~~ **Superseded** by QA-T-01…T-03 (one primary CTA in a routine list).
- [ ] Session band adjustment offline; adjustment + "Why?" visible. → §4.14.
- [ ] Planned session logged in ~~about 3 taps~~; free logs on planned days do not double-count load. (The "~3 taps" target is **superseded** by the guided per-set session, QA-S; the no-double-count rule still holds.)
- [ ] Active pain area swaps exercises until cleared (Slice C). → §4.14, QA-S-05.
- [ ] **Food:** anchors for goal, no kcal/macros; weight opt-in; obstetric lock skips sync (Slice D). → §4.14; anchors now require Food setup (QA-G-07).
- [ ] Coach **proposal:** card → Accept creates new plan version; Dismiss works; limited user cannot create/accept (403). → §4.14.
- [ ] Health answers and pain **not** in PostHog events or coach grounding payloads. → §4.12, §4.14.
- [ ] **es-CO** and **en** smoke on onboarding + Today + Food. → §4.14 (+ imperial / US).
- [ ] No payment screens or body photos.
- [ ] No open **Critical/High** from Agents 16/17 on shipped slices.

### A.3 v2 feature flags (revert drill)

| Flag | Slice | Revert test | Status |
| ---- | ----- | ----------- | ------ |
| `slice_b_guided_plan` | B | Plan tab / sync behavior | Retired in Slice 7 |
| `slice_c_today_v2` | C | Today v1 fallback | Retired in Slice 7 |
| `slice_d_food_anchors` | D | Food tab hidden | Retired in Slice 7; the anchors gate becomes the Food-setup gate |
| `slice_e_coach_proposals` | E | No proposal API/sync UI | Retired in Slice 7 |

### A.4 v2 setup notes kept

Postgres / pytest note and "Optional CI mirror" of the v2 file are carried into §1–§2 unchanged. The v2 automated-gates table (`pytest`, `tests/proposals/`, `tests/proposals/test_proposal_safety.py` with 3 fixtures, `make test-parity`, `make lint`) is still valid and is extended in §2.
