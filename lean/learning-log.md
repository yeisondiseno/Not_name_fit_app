# Learning log

Owner: Agent 26 (Innovation Accountant). English. No vanity metrics.

This file records gate events that are not yet a pivot-or-persevere call. A named
pivot type is required only at cycle close (`pivot-decision.md`).

---

## 2026-10-29 — Learning-gate override (pre-build)

| Field | Value |
| ----- | ----- |
| Event | PO overrode Agent 24's staged ruling in `experiment-card.md` §10.1 |
| Decision | Build slices A–E as the MVP now; revisit G1/G2 once user personas validate in person |
| Concierge | Founder, face to face (not WhatsApp) |
| Waitlist arm | Dropped while the product is private |
| Analytics | PostHog Cloud US |
| Age | 18+ self-declared checkbox; 14–17 out of scope |
| Pre-registered thresholds | Still in force (`experiment-card.md` §4–§6, §8). They do not block this build; they are read at the first review |
| Security gates | Not overridden. Agents 16 and 17 still run on every slice |
| Cycle status | **Open.** No persevere/pivot call. No `pivot-decision.md` |

Agent 26 will issue the named pivot-or-persevere call after the in-person concierge
and the first in-app cohort produce actionable rates (not at this override).

---

## 2026-10-29 — MVP slices A–E implementation complete

| Field | Value |
| ----- | ----- |
| Event | Full v2 flow shipped behind feature flags (`FLAGS_VERSION` 2026-10-29.4); all slice flags default true in dev |
| Security follow-up | BSEC-E-001 closed: `plan_writes_allowed` enforced on proposal create and accept |
| Frontend follow-up | FSEC-DE-004 partial: `usePendingProposal` respects `slice_e_coach_proposals` |
| Open (non-blocking) | BSEC-E-003/E-004; FSEC-DE-002 outbox schema lock; medium items from slices A–C |
| QA | `planing/qa-mvp-checklist.md` |
| Next | Founder in-person concierge; then measure against `experiment-card.md` thresholds; Agent 26 pivot call |

---

## 2026-11-11 — app-flow v3: learning-gate check (Agent 24)

| Field | Value |
| ----- | ----- |
| Event | `planing/app-flow.md` v3 (§1.4, §6.0–§6.8, §13, §14.1) changes scope. Agent 24 checks it against the 2026-10-29 override (`app-flow.md` §13 step 2) |
| PO decisions | (1) **No A/B tests at the start**: there is no data to power them. (2) Hypotheses are written **later**, from user flows observed with real clients. (3) v3 is tested with real clients |
| **Gate verdict** | **COVERED by the 2026-10-29 override, with the conditions below. No new experiment ID.** |
| Why covered | v3 reshapes slices A–D (onboarding, plan/training, Today, food/sleep setup) and adds a closing proposal on top of B/E. It adds **no new slice and no new MVP type**. The override already says "build slices A–E now; revisit G1/G2 once user personas validate in person", and "test with real clients, no A/B" is the same decision applied to v3. The card's waitlist arm was already dropped on 2026-10-29 (§10.1 #3), so the PO decision removes nothing pre-registered |
| What "covered" means | The override covers **building**, not **evidence**. G1 and G2 are still unmet, EXP-001/002 are still open, and every Result row in the card is still empty. v3 does not move any gate |
| Thresholds | **Unchanged.** No edit to `experiment-card.md` thresholds, sample sizes or definitions. No new threshold is pre-registered: the PO has not set one |
| Cycle status | **Open.** No pivot-or-persevere call, no `pivot-decision.md`. Cycle 1 close date unchanged (≈ 2027-01-17) |

### Conditions of coverage (all must hold, otherwise v3 work needs its own experiment card)

1. **No threshold retrofit.** Card thresholds are read only where the metric definition still holds exactly (table below). Anything else is descriptive. When hypotheses are written from observed flows, each gets a new ID, a pre-registration date and a threshold fixed by the PO **before** the run.
2. **No A/B and no new arms** at the start. A later experiment needs its sample size computed first; the card §7 power note (≈ 95 users per arm for a 20 pp gap) applies as a reality check.
3. **Instrument the flows now.** "Hypotheses from observed flows" only works if the flows are measured. The v3 build must extend the NFR-04 allow-list with events only (no values): consent accepted; 4-data screen saved; unit changed from device default (boolean); each mini-onboarding (Training, Food, Sleep) started, completed, abandoned at step; plan revealed; routine item shown / opened / completed by kind; guided session started, set logged (count only), exercise substituted (reason code only), session outcome incl. `partial`; walk logged (minutes vs steps, no value); closing proposal shown / accepted / not now. **Never** in analytics: health-check answers, pain areas, weights, heights, dates of birth, equipment weights, loads.
4. **Traceability.** Every v3 P0 story traces to an assumption in `assumptions.md` (new A-020…A-026, v3 section) — constructor obligation 2.
5. **Cohorts stay separate.** The card's cohort is Colombia, es-CO (§4). Real clients in the US are a different customer segment (canvas, "Customer segments"). Their data is **descriptive only** and does **not** count toward EXP-003, G1 or G2. Naming this a customer-segment change, or not, is a pivot call for Agent 26 with evidence; this entry does not make it.
6. **Closing proposals are not pooled into EXP-005.** The mesocycle-closing card is system-generated, not a validated coach proposal. Its accept / not-now rate is reported as its own series (A-025); the EXP-005 numerator and denominator stay as pre-registered.

### Metric mapping: pre-registered thresholds vs v3

| Card metric | Still valid under v3? | Treatment |
| ----------- | --------------------- | --------- |
| EXP-003 primary: week-2 loop rate (≥ 4 check-in days in days 8–14) | Yes, **if** a check-in event exists (PO open question: does the check-in stay inside Strength?). Day 0 = first plan reveal instead of onboarding end | Definition unchanged; the only shift is the day-0 anchor, noted, not re-thresholded |
| Slice A: onboarding completion, consent → "Start my plan" (A-016: ≥ 70% / < 50%) | **No.** "Start my plan" now sits at the end of the Training mini-onboarding, not onboarding | Not evaluable as written; not edited. Report two descriptive funnels (consent → 4 data saved; Training mini-onboarding start → plan reveal). The card's rollback row A ("move Body and Your sleep to week 1") is already done by design in v3 |
| Slice B: session log rate (≥ 50% / < 30%) | Yes. `partial` counts as an outcome logged | Unchanged |
| In-product A-007: band-consistent behavior (≥ 40%) | Yes | Unchanged |
| §8 guardrails | **Yes, fully binding** | Unchanged |
| EXP-004 food log days, EXP-005 acceptance | Yes, scope as before (see conditions 5–6) | Unchanged |

### Not overridden

- **Security gates 16 / 17** run on every v3 slice. Data model changes (date of birth, per-set logs, pain flag per set, equipment inventory) and the health check moving into Training are in 17's scope.
- **Accessibility (15)** and the production gate (15 + 16 + 17) are unchanged.
- **Safety first.** One item to settle before build, owned by Training Coach, Nutrition Coach and Agent 17, not this gate: with the health check now inside Training, check that Food and Sleep prescriptions (weight-rate targets, deficits) are not shown to users who have not been screened.
- Vanity metrics stay vetoed (signups, downloads, total sessions logged, total users).

### Pending PO decisions

_Updated by the addendum below (2026-11-11, later). Resolved items were removed._

1. **Success thresholds for v3 flows**, to be set from the first real-client data and **before** each run (not now).
2. **Check-in placement** (inside Strength or standalone): decides whether the week-2 loop metric keeps its meaning.
3. **Real-client test size and duration**: nothing is pre-registered; set before launch, even without thresholds, so no kill call is made on an arbitrary sample.
4. Open questions already listed in `app-flow.md` §14.1 that touch learning (clearance self-declared vs document).

### Addendum (2026-11-11, later) — PO resolutions

| # | PO decision | Effect on this gate |
| - | ----------- | ------------------- |
| 1 | **Date of birth, Option B:** the UI asks for it; the server stores only the birth **year** and `age_confirmed_at` | No change to the gate verdict or the card. Data minimization is a point for Agent 17 (storage, export, analytics allow-list: neither year nor `age_confirmed_at` goes to analytics). The age gate (18+) is a never-rolled-back item (card §6) and is not a market bet |
| 2 | **US cohort is descriptive only.** The real-client test stays in **Colombia** (es-CO). iOS is **not** decided | **Resolves A-022 and pending item 2.** Condition 5 stands as written: the card's cohort is Colombia, so the real-client test is read against the pre-registered metrics with the cohort definition unchanged. No customer-segment pivot is raised; nothing was observed that would justify one. US-facing design (imperial default, English copy) is built but **not tested**: it is deferred, not validated |
| 3 | **Weekly and walk structure of the training-coach accepted** | A rule choice inside the existing slices. No gate effect, no new experiment, no threshold. It keeps the §6.8 requirements (ruleset semver bump, parity fixtures, nutrition-coach handoff) |

Consequences:

- The mapping table above is unchanged. The week-2 loop metric and the session log rate are read on Colombian users only.
- The 2026-11-11 cohort note on A-023 (units) changes in practice: a Colombian cohort defaults to metric, so the imperial default is **not exercised**. Any US data that arrives is descriptive and tagged by region.
- Still not overridden: security gates 16/17 (now also covering the year-only birth storage), accessibility 15, §8 guardrails, immutability of card thresholds, vanity veto. Cycle 1 stays open.

---

## 2026-11-11 — Planning chain v3 complete (docs); remaining blockers (Agent 24)

| Field | Value |
| ----- | ----- |
| Event | Consistency audit after the v3 planning pass. Learning-gate verdict from the entry above **stands**: covered by the 2026-10-29 override; **no new experiment ID**; thresholds untouched |
| Docs now in v3 | `planing/app-flow.md`, `planing/PRD.md`, `planing/TRD.md`, `planing/back-schema.md`, `planing/ui-ux-brief.md`, `planing/implementation-plan.md`, `planing/qa-mvp-checklist.md`, plus `PRODUCT.md`, `lean/assumptions.md` (A-020…A-026), this log, and the experiment-card **Covers** line |
| Gate for build agents 03/11/12/13/14 | **Paper/spec work is unblocked.** Code build of v3 slices still waits on the blockers below (not on a missing experiment card) |
| Remaining blockers before build | (1) `rulesets/` changes in `app-flow.md` §6.8 (semver bump, parity fixtures, proposal validation) — Training Coach. (2) Runtime meaning of nutrition handoff **T20** (and physio T19) — Training Coach + Nutrition Coach; until then server refuses `handoff_required` diffs (TRD §7.19). (3) Open PO items: C1/C2 (walk level 3), check-in placement, clearance self-declared vs document, success thresholds / sample size before launch, sex "prefer not to say", US 911/988 copy verify. (4) Security 16/17 and accessibility 15 on every slice — never overridden |
| Misaligned pointers (owners) | `planing/TRD.md` and `planing/implementation-plan.md` Product headers still say cohort "to be decided" → Agent 04. `planing/ui-ux-brief.md` §1.1 / roadmap still treat Colombia vs US as open → Agent 09. `app-flow.md` Status/§13 corrected in this pass |
| Cycle status | **Open.** No `pivot-decision.md` |

---

## 2026-11-16 — v3 code implementation start (Agent 24)

| Field | Value |
| ----- | ----- |
| Event | v3 code implementation begins: pre-flight step **104** (v3 flags, `FLAGS_VERSION = 2026-11-11.1`, backend/client parity test); Slice 1 steps **105+** in scope |
| **Gate verdict** | **PASS** — covered by the **2026-10-29** learning-gate override (`experiment-card.md` §10.1; logged 2026-10-29). **No new experiment ID.** Pre-registered thresholds unchanged |
| Re-affirmed conditions | All six conditions from the 2026-11-11 v3 gate entry remain binding (no threshold retrofit; no A/B at start; events-only NFR-04 instrumentation; traceability A-020…A-026; Colombia cohort for gated metrics; closing proposals not in EXP-005) |
| What this does **not** unlock | G1, G2, EXP-001/002/003 **Result** rows; pivot-or-persevere. Override covers **building**, not **evidence** |
| Implementation-plan deps | Step **104** has no learning blocker. Steps **105+** still require pre-flight **102** (Agent 17 TRD v3.1 re-review) and **104** per `planing/implementation-plan.md` — not a learning-gate block |
| Non-learning blockers (unchanged) | Rulesets `app-flow.md` §6.8; nutrition handoff **T20** closed / physio **T19** open; open PO items — mainly later slices; Slice 1 onboarding/minimal path proceeds under override |
| Security / a11y | Agents **16**, **17**, **15** **not** overridden; required on every slice merge / flag-on |
| Cycle status | **Open.** No `pivot-decision.md` |

---

## 2026-11-16 — Slice 2 step 115 (rulesets)

| Field | Value |
| ----- | ----- |
| Event | Step **115** delivered in tree: `rulesets/schema/equipment_inventory.schema.json`, `plan_templates.v2`, `inventoryFeasibility` twins, five parity fixtures |
| Next | **116** `0008` migration, **117** setup + inventory API, **118** client Training setup stack |

---

## 2026-11-16 — Slice 2 step 116 (migration 0008)

| Field | Value |
| ----- | ----- |
| Event | `0008_v3_training_setup_inventory`: `equipment_inventories`, `health_screenings.answered_in`, v2 equipment backfill; SQLAlchemy models + `block_account` wipes inventory |
| Tests | `back/tests/migrations/test_0008.py` |
| Next | **117** setup/inventory API, **118** client stack |

---

## 2026-11-20 — Walk level 3 rules C1/C2 (PO pending)

| Field | Value |
| ----- | ----- |
| Event | Slice 7 beta prep — Q-V3-03 (C1) and Q-V3-08 (C2) remain **open**; implementation uses the **conservative default** until the founder chooses |
| Question IDs | **Q-V3-03** (C1: default level 2 in `fat_loss`; level 3 only by user choice or single review-window change) · **Q-V3-08** (C2: when level 3 is **blocked**; `ed_signals` also removes targets/compensation copy) |
| Walk QA anchor | Maestro **flow 10** (`front` script `e2e:walk-routine` → `.maestro/flows/10-walk-minutes-and-steps.yaml`) — **do not Pass level-3 scenarios** until C1/C2 are recorded below |
| Code today (conservative) | `rulesets/plan/walk_levels.v1.json` (`default_level: 2`, `hide_level_3_when` per C2 table); twins `front/src/plan/walkLevels.ts`, `back/app/modules/plan/domain/walk_levels.py` |
| Decision | **Pending PO** — this entry lists options only; **no call** |

### Options on the table (do not decide here)

| Option | C1 (fat_loss default) | C2 (level 3 visibility / safety) | Trade-off |
| ------ | --------------------- | -------------------------------- | --------- |
| **A — Conservative (shipped in ruleset now)** | Level **2** default for every goal including `fat_loss`; level 3 never default on day 1 | Level 3 **hidden** when `food_setup_incomplete`, `ed_signals`, `low_ea_signals`, `obstetric_or_lactation`, `clinical_exclusion`; with `ed_signals`: no weekly walk row / targets / compensation framing; `low_ea_signals`: no short walks + reduced weekly goal (app-flow §5.1) | Aligns with nutrition-coach safety-first; defers intensity lever in fat loss; QA flow 10 can pass level 1–2 only |
| **B — C1 liberal, C2 unchanged** | Allow level **3** as default when goal is `fat_loss` **or** auto-offer level 3 after N weeks at level 2 | Keep current C2 hide list | More cardio stimulus early; conflicts with nutrition-coach note on EA floor and “review-window lever already spent”; needs new parity fixtures + semver bump |
| **C — C1 unchanged, C2 relaxed** | Keep level 2 default in `fat_loss` | Show level 3 when Food setup incomplete with copy-only gate (“finish Food ~90 s”) instead of hard hide; or allow level 3 under `low_ea_signals` with capped minutes only | Partial unlock for engagement; risks contradicting branch table and PRD FR-D11 hand-off flags |
| **D — Explicit dual track (PO documents both)** | Record **C1 = Option A** in `app-flow.md` §14.1 as decided | Record **C2 = Option A** as decided | Unblocks QA flow 10 level-3 negative/positive matrix; still requires founder signature, not Agent 26 pivot |

### If the PO picks an option later

1. Bump `walk_levels.v1` semver; refresh TS/Python parity tests and ruleset fixtures (implementation-plan step **123**).
2. Update `planing/PRD.md` Q-V3-03 / Q-V3-08 rows from “pending” to the chosen rule.
3. Amend Maestro flow 10 expected UI for level 3 (offered vs hidden).
4. Agent 24 / 26: **not** a new experiment ID — rule choice inside shipped slices unless thresholds or cohort change.

| Owner | Founder (decision) · Training Coach + Nutrition Coach (wording parity) · Agent 12/14 (ruleset) |
| Cycle status | **Open.** No `pivot-decision.md` |

---

## 2026-12-01 — Founder override: v4 weight-loss pivot, validation in production

| Field | Value |
| ----- | ----- |
| Event | Founder decided to build the weight-loss offer (`lean/value/init_offers.md`) now and validate it in production, without waiting for EXP-007 or a signed pivot |
| Decision | Build v4 (`planing/implementation-plan.md`, steps 160–196). Customer-segment + customer-need pivot **in build only**: canvas boxes stay `[assumed]`; nothing here is evidence |
| Evidence on hand | Survey v1.0 (n = 10 qualified: time 6/10, consistency 5/10, recovery 1/10), VOC-001 (desk data), concierge wave 0 (P1–P3, n = 3). Not decision-grade |
| Replaces | Agent 24 / 26 pre-build confirmations for v4 slices; v3 Step 159 is replaced by v4 Step 196 (production readout) |
| Not overridden | Agents 15 / 16 / 17 on every slice; safety branches (PAR-Q limited track, F3 / F4, regional emergency copy); events-only analytics; no threshold edited after data exists |
| EXP-007 | Keeps running as a concierge test (payment readout ≈ 2026-12-21). It informs Phase 2 (human coach, payments); it does not gate v4 |
| Readout | 4 weeks after the production release: north star "weeks with the minimum met" + D7 start-route completion. Thresholds fixed (V4-D8) before reading. Agent 26 fills `pivot-decision.md` then |
| Cycle status | **Open.** |
