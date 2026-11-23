# Experiment Card — Not_name_fit_app — Cycle 1

| Field | Value |
| ----- | ----- |
| **Cycle** | 1 (Validation) — started 2026-10-19, 90-day close ≈ 2027-01-17 |
| **Date pre-registered** | 2026-10-29 |
| **Owner** | Agent 24 — Lean Strategist (framing, thresholds) · Agent 25 — Customer Discovery (runs EXP-001/002, fills results) · Agent 26 — Innovation Accountant (readout, pivot-or-persevere) |
| **Covers** | PRD v3 (`planing/PRD.md`, 2026-11-11) slices A–E under the 2026-10-29 override · app-flow v3 (`planing/app-flow.md` §1.4, §6.0–§6.8, §12.5, §13, §14.1) · also covers the superseded PRD/app-flow v2 scope · resolves PRD risk R1 and open question Q2 |
| **Assumptions** | A-001, A-002 (problem) · A-006, A-007 (behavior) · A-014…A-018 (v2 bets, ex CA-1…CA-5) — see [`assumptions.md`](assumptions.md) |
| **Domain pacing** | Default 1–2 week loop. Consumer wellness, **not** a medical device, but recommendations touch physical health: safety guardrails (§8) are never traded for speed |

> **Immutability rule.** Every threshold, sample size, duration and comparison in this card is fixed
> as of 2026-10-29. Results are appended in the "Result" rows; thresholds are never edited after a
> run starts. A changed threshold requires a new experiment ID and a new pre-registration date.

---

## 0. Gate ruling (PRD risk R1)

**Ruling: option (b), narrowly scoped — not (c).** The full flow is **not** authorized now. A
small, pivot-proof slice is authorized in parallel with the problem survey and the concierge pilot;
everything that bets on the unvalidated solution is blocked behind evidence gates.

| Slice / work | Status | Build agents allowed |
| ------------ | ------ | -------------------- |
| **A-core** — single-path auth (FR-A01), server-side onboarding state (FR-A02), consent (FR-A03), about you + age gate + Blocked state (FR-A04, FR-A05), health check + ActiveLimited/Cleared outcome (FR-A06, FR-A07), sleep baseline (FR-A11), onboarding UX rules for these screens (FR-A12), offline completion of these steps (FR-A14), clearance (FR-A15), Profile privacy/export/delete and health-check sections (FR-A17, partial) | **UNBLOCKED now** | 12, 13, 14 (+ 16, 17 per change) |
| **Measurement infrastructure** — wire the analytics stub (`front/src/analytics/index.ts` is a no-op today) with the NFR-04 allow-list of funnel/outcome events; per-slice feature flags (NFR-11) incl. the Slice B revert path used as the waitlist arm (§7) | **UNBLOCKED now** | 12, 13, 14 (+ 16, 17) |
| **A-plan** — body (FR-A08), goal + experience (FR-A09), your week (FR-A10), plan reveal (FR-A13), re-screening prompts (FR-A16), plan regeneration (FR-A18) | **BLOCKED** until Gate G1 | — |
| **B — Plan & Training** | **BLOCKED** until Gate G1 | — |
| **C — Today, check-in, Sleep** | **BLOCKED** until Gate G1 | — |
| **D — Food anchors** | **BLOCKED** until Gate G2 | — |
| **E — Coach proposals** | **BLOCKED** until Gate G2 + coach eval set passes | — |
| Non-build work: Agent 04 TRD for all slices, Agents 05/09 brand and component design, Training Coach content and proposal eval cases | **Allowed now** (paper is cheap and shortens the post-gate build) | n/a |

**A-core cost ceiling:** ≤ 10 developer-days across Agents 12/13/14. If the estimate or actuals exceed
it, the constructor flags Agent 24 before continuing (constructor obligation 3).

### 0.1 Why not (c) — the full flow now

1. **The riskiest assumptions are untested and cheap to test.** A-002 and A-007 (score 25) and A-001
   (score 20) have zero customer evidence. The survey costs ~2 weeks and the concierge pilot ~2 weeks of
   founder time; slices B–E cost weeks to months of build. Lean doctrine: attack the riskiest
   assumption first, problem/solution fit before product/market fit, with the cheapest MVP that
   still teaches something. Building B–E first inverts that order.
2. **"Revertible by flag" is not "reversible".** Feature flags make the *product* reversible; they do
   not give back the *time*. The irreversible cost of B–E is build time spent before learning whether
   anyone acts on a daily recommendation. That is exactly what `lean-canvas.md` (Reversibility) froze.
3. **The app is a slower pilot instrument than WhatsApp.** Using the app as the pilot would make the
   A-007 test wait for slices A+B+C to ship. A human-run concierge starts as soon as 10 opt-ins exist,
   and the operator learns *why* people do or don't follow the recommendation — something
   in-app analytics will not show.
4. **A PO preference is not evidence.** The decision to build the full flow is recorded and respected
   as the target; this card only sequences it behind evidence.

### 0.2 Why (b) for A-core, and not (a) — block everything

A-core and instrumentation survive almost every plausible outcome of cycle 1:

- **Compliance bar, not a market bet.** Consent under Ley 1581/2012, the 18+ gate and pre-exercise
  health screening are required by *any* version of a health product that collects these data,
  including a customer-segment or customer-need pivot. In the spirit of the 15/16/17 exemption, they
  are not something the market votes on.
- **Measurement is a prerequisite of every later experiment.** Analytics are currently a no-op, so no
  in-app metric in PRD §7 is computable today. Without this, EXP-003 cannot run when the gate opens.
- **Low cost, bounded (≤ 10 dev-days), and nothing in the pilot depends on it**, so it adds no delay to
  learning.
- **Only loss scenario:** a platform pivot to WhatsApp-only, or an abandon decision. Accepted, given
  the ceiling.

What A-core does **not** include: anything that only exists to feed the guided plan (A-plan screens),
because they are waste if Gate G1 fails.

---

## 1. Stage gates (what unblocks what)

| Gate | Unblocks | Must be true (all) | Decided by |
| ---- | -------- | ------------------ | ---------- |
| **G0** (now) | A-core + measurement infra | This card exists | Agent 24 — passed 2026-10-29 |
| **G1** | A-plan, B, C (build), then EXP-003 | (1) EXP-001 reached ≥ 100 qualified responses and A-001 and A-002 are in their **success** zone. (2) EXP-002 ran to its minimum sample and duration, the primary metric (A-007) is in its **success** zone and the A-006 co-gate is **not** in its kill zone. (3) `problem-solution-fit.md` (Agent 25) with verdict **PROCEED**, supported by ≥ 10 coded problem interviews in `interview-notes.md`. (4) No open safety stop (§8). | Agent 25 verdict → Agent 24 confirms gate |
| **G2** | D, E (build), then EXP-004 / EXP-005 | EXP-003 primary metric in its **success** zone, Slices A, B and C each above their revert trigger, no open safety stop. E additionally requires the coach proposal eval set passing with 0 critical failures (Training Coach + Agent 17) | Agent 26 readout → Agent 24 confirms gate |

**Middle zone rule (applies to every experiment).** A result between the kill and success thresholds
is **ITERATE**: one more loop of the same length, changing **one** named variable, pre-registered as
a new ID (e.g. EXP-002b) before it starts. A second middle-zone result goes to Agent 26 for a
pivot-or-persevere call. Middle zone never unlocks a gate.

**Anti-false-negative rule.** No kill call before the minimum sample and duration below. If
recruitment fails to reach the minimum, extend once by 7 days; a second recruitment miss is reported
as a **channel** signal (A-010) to Agent 26, not as a product kill.

---

## 2. EXP-001 — Problem survey (formalizes `survey-v1.md` draft thresholds)

| Item | Pre-registered value |
| ---- | -------------------- |
| **Hypothesis** | Among qualified respondents (Colombia, 25–45, trains ≥ 3×/week), ≥ 40% had a fatigue episode in the last 6 months (A-001), and ≥ 25% rank "recovering well / accumulated fatigue" in their top-3 training frustrations (A-002). |
| **MVP type** | Survey (no build). Instrument: [`survey-v1.md`](survey-v1.md) |
| **Sample** | ≥ 100 qualified responses, ≥ 2 channels, no channel > 60% of total. Analyze only after the minimum is reached |
| **Duration** | ≤ 14 days from launch (target launch ≤ 2026-11-02) |
| **Primary metric (A-002)** | % of qualified with "Recuperarme bien / cansancio acumulado" in P11 top-3. **Success ≥ 25%** · **Kill < 10%, or another option chosen ≥ 2× as often** |
| **Co-gate (A-001)** | % of qualified with ≥ 1 non-"Ninguna" option in P7. **Success ≥ 40%** · **Kill < 20%** |
| **Secondary** | As in `survey-v1.md` decision table: A-004 (P15), A-005 (P13), A-006 weak (P18), A-010 opt-in per channel, recruitment P22 ≥ 20% / P23 ≥ 10% |
| **Kill / pivot** | Either kill zone → G1 cannot open; Agent 26 decides between a **customer-need pivot** (e.g. "No ver resultados" or "Saber qué comer" dominates) and a **customer-segment pivot** (problem stronger in a non-qualified segment) |
| **Result** | _To be filled by Agent 25 at n ≥ 100._ Interim 2026-11-03 (10 qualified, **not decision-grade**, no call made): [`survey-v1-readout.md`](survey-v1-readout.md) |

---

## 3. EXP-002 — WhatsApp concierge pilot (A-007, A-006)

| Item | Pre-registered value |
| ---- | -------------------- |
| **Hypothesis** | Early adopters who receive a daily push / go-light / rest recommendation, computed from their own sleep, check-in and load, **follow it on ≥ 50% of yellow/red days** (A-007), and **≥ 60% still answer the daily check-in at day 14** (A-006). |
| **MVP type** | Concierge. A human operator (founder or Training Coach) runs it on WhatsApp; recommendations are computed with `rulesets/recovery_ruleset.json` by script or by hand. **No app build.** |
| **Built** | Nothing. A spreadsheet or script that applies the existing ruleset; message templates in Spanish; a consent + health-screening form with the same 7 PAR-Q+ style questions as FR-A06 |
| **Explicitly not built** | No app screens, no plan, no food anchors, no coach LLM |
| **Cohort** | P23 opt-ins from EXP-001 who meet the early-adopter profile (P7 ≠ "Ninguna" **and** P17 ≠ "Nada"). Recruit 15 to keep ≥ 10 starters. Any health-check Yes → light-activity guidance + referral only, reported separately and **excluded** from the A-007 metric |
| **Protocol** | Daily at the participant's chosen time: 3 questions (sleep hours, energy 1–5, soreness 1–5) + yesterday's training (type, minutes, RPE 1–10) → band (green/yellow/red) + one-sentence reason + concrete adjustment (same rules as PRD FR-B05, phrased in plain Spanish). Next morning the operator records what was actually done |
| **Minimum sample / duration** | ≥ 10 starters, 14 days each, **and** ≥ 30 yellow/red participant-days with a reported outcome. If < 30 non-green days at day 14, extend the pilot 7 days |
| **Start** | May start as soon as 10 eligible P23 opt-ins exist, **in parallel** with the survey still fielding. Results only count toward G1 if EXP-001 also passes |
| **Primary metric (A-007)** | **Band-consistent behavior rate** = yellow/red participant-days where the reported behavior matched the recommendation ÷ yellow/red participant-days with a reported outcome. Match on **red** = rest, recovery activity, or session RPE ≤ 5. Match on **yellow** = trained with reduced volume/intensity (RPE ≤ 7) and did not go to failure; a full skip on yellow does **not** count as a match. **Success ≥ 50%** · **Kill < 30%** |
| **Co-gate (A-006)** | **D14 response rate** = starters who answered the check-in on day 13 or 14 ÷ starters. **Success ≥ 60%** · **Kill < 40%** |
| **Secondary (baselines for EXP-003, no threshold)** | Share of starters with ≥ 4 check-in days in days 8–14 · median response time · report coverage (share of non-green days with a reported outcome; if < 70%, the primary is labeled low-confidence) · verbatim reasons for not following (coded by Agent 25) |
| **Kill / pivot** | Primary or co-gate in kill zone → G1 does not open; slices A-plan/B/C stay blocked; Agent 26 decides. Candidate pivots: **zoom-in** (e.g. the reason line or weekly review is what users value), **customer-segment** (only one sport type responds), **platform** (WhatsApp delivery outperforms an app) |
| **Result** | _To be filled by Agent 25_ |

---

## 4. EXP-003 — In-app guided plan: slices A + B + C (runs only after G1)

Pre-registered now so the thresholds cannot be retrofitted after the build.

| Item | Pre-registered value |
| ---- | -------------------- |
| **Hypothesis** | Cleared users who complete mandatory onboarding and get a band-adjusted guided plan keep the daily loop: **≥ 40% have ≥ 4 check-in days in their week 2** (days 8–14 after completing onboarding), and this is not more than 15 percentage points below the EXP-002 concierge baseline on the same metric (A-006, A-014). |
| **MVP type** | Thin slice — production-quality A + B + C, behind per-slice flags |
| **Built** | Slice A (full), Slice B P0 requirements, Slice C P0 requirements. P1 items (FR-A16, FR-B07, FR-B09) only if they fit the Agent 04 build estimate |
| **Explicitly not built** | Slice D beyond v1 adherence + hydration; Slice E (coach stays v1 chat without proposals); weight tracking; paywall; iOS |
| **Cohort** | New users, Colombia, recruited from P22/P23 opt-ins not used in EXP-002, plus the best channel from A-010. Weekly sign-up cohorts. All metrics split by locale (es-CO / en), goal and training status; ActiveLimited users reported separately and excluded from the primary |
| **Comparison (resolves PRD Q2)** | See §7: absolute threshold + concierge baseline (decision) and a 2:1 randomized **waitlist** arm (directional only) |
| **Minimum sample / duration** | ≥ 30 Cleared users in the plan arm and ≥ 15 in the waitlist arm who completed onboarding, recruited over ≤ 3 weekly cohorts; each user observed 14 days. Decision when the last cohort reaches day 14. No kill call below the minimum |
| **Start window** | Recruit no earlier than **2027-01-11**: mid-December to early January is the Colombian holiday season and depresses training adherence. If the build is ready earlier, run a staff/friendly dry run for instrumentation only — its data never counts |
| **Primary metric (Slice C, A-006/A-014)** | **Week-2 loop rate** = Cleared plan-arm users with ≥ 4 days in days 8–14 with a check-in ÷ Cleared plan-arm users who completed onboarding. **Success ≥ 40% AND ≥ (EXP-002 baseline − 15 pp)** · **Kill < 25%** |
| **Slice A metric (A-016)** | **Onboarding completion** = users reaching "Start my plan" (or the ActiveLimited summary) ÷ users who accepted consent, excluding Blocked (< 18). **Success ≥ 70%** · **Fallback trigger < 50%** |
| **Slice B metric (A-015)** | **Session log rate** = planned sessions with an outcome logged by end of next day ÷ planned sessions, days 1–14. **Success ≥ 50%** · **Revert trigger < 30%** |
| **Secondary (A-007 in product)** | In-app band-consistent behavior on yellow/red days (same definition as EXP-002, from logged outcome and RPE). **Must be ≥ 40%**; < 25% → stop-and-review of adjustment presentation (not an automatic revert) |
| **Secondary (descriptive)** | Per-screen onboarding drop-off · median onboarding duration (design target ≈ 90 s; > 180 s flagged) · morning loop completion · next-action tap-through · detail adoption (FR-B09, if built) · week-4 active rate (lagging; reported to Agent 26, not a gate input) |
| **Kill / pivot** | Primary < 25% → revert C to v1 Today and route to Agent 26: A-006 held with a human but not in the product, so candidate pivots are **platform** (WhatsApp delivery) or **zoom-in** (index without plan). Primary in middle zone → ITERATE once (§1) |
| **Result** | _To be filled by Agent 26_ |

---

## 5. EXP-004 / EXP-005 — Slices D and E (runs only after G2)

| Item | EXP-004 — Food anchors (A-017) | EXP-005 — Coach proposals (A-018, A-012) |
| ---- | ------------------------------ | ---------------------------------------- |
| **Hypothesis** | Plan users log food adherence on ≥ 40% of active days in the 14 days after anchors are enabled | Users accept ≥ 30% of validated proposals shown |
| **Built** | Slice D P0 | Slice E P0 (structured diffs, server validation, one pending max) |
| **Explicitly not built** | Calories, macros, food photos, body-fat estimation | LLM edits applied without Accept; free-text plan changes |
| **Cohort / minimum** | ≥ 30 Cleared plan users, 14 days | ≥ 30 proposals shown to ≥ 15 distinct users; up to 4 weeks (proposals need 1–2 weeks of data to trigger) |
| **Primary** | Food log days ÷ active days. **Success ≥ 40%** · **Revert < 20%** | Accepted ÷ shown. **Success ≥ 30%** · **Revert < 10%** |
| **Secondary** | Weight-tracking opt-in share; among opted-in, ≥ 3 weigh-ins/week share (descriptive) | Session log rate 2 weeks after Accept vs 2 weeks before (within-user, directional); validation rejection rate ≤ 20% (quality bar) |
| **Result** | _To be filled by Agent 26_ | _To be filled by Agent 26_ |

---

## 6. Rollback map (which slice reverts on a miss)

| Slice | Trigger | Rolls back to | Never rolled back |
| ----- | ------- | ------------- | ----------------- |
| A | Onboarding completion < 50% in a cohort | App-flow §14 #1: move "Body" and "Your sleep" to week 1 for the next cohort; if still < 50%, Agent 26 review | Consent, age gate, health check, Blocked/ActiveLimited states |
| B | Session log rate < 30%, **or** plan arm ≥ 10 pp below the waitlist arm on the primary | Free logging + band recommendation (v1) | Pain swaps and band safety rules where they already exist in v1 |
| C | Primary < 25% | v1 Today (index + checklist) | Pain triage copy and referral |
| D | Food log days < 20% | Adherence + hydration only (v1) | Disordered-eating guardrails, no-deficit rules for flagged users |
| E | Acceptance < 10%, **or** any unsafe proposal reaching a client | Coach chat without proposals (v1) | Daily message cap, referral-first reply contract |

Rollback is a flag change (NFR-11), with no data loss. It is executed within 2 working days of the
readout and logged in `learning-log.md` by Agent 26.

---

## 7. Comparison group (resolves PRD Q2)

"Users with a plan vs. without" is not valid in v2: every Cleared user gets a plan, ActiveLimited
users are a different population, and v1 has no historical baseline because analytics were never
wired. Decision design:

1. **Decision basis — pre-registered absolute thresholds anchored to the concierge baseline.** EXP-003
   passes only if the week-2 loop rate is ≥ 40% **and** no more than 15 pp below the same metric in
   EXP-002. Rationale: the concierge is the best available measure of what a human-delivered daily
   recommendation achieves; the app must keep most of that value while automating it.
2. **Directional evidence — randomized waitlist (staggered rollout).** At consent, Cleared users are
   randomized 2:1 to *plan now* or *plan in 14 days*. The waitlist arm completes the same onboarding,
   then uses the Slice B revert path (free logging + band) for 14 days, then receives the plan.
   Everyone gets the plan; the delay is safe because the waitlist gets exactly the v1 experience.
   The week-2 loop rate is compared between arms.
3. **Power, stated honestly.** Detecting a 20 pp difference (e.g. 40% vs 60%) at 80% power and
   α = 0.05 needs ~95 users per arm. EXP-003 will have ~30 vs ~15, so the arm comparison is
   **directional only**. It cannot pass the experiment; it can only trigger the B rollback (plan arm
   ≥ 10 pp **below** waitlist = the plan is likely hurting the loop).
4. **Within-user check (waitlist arm).** The waitlist arm's days 8–14 (no plan) vs. days 22–28
   (with plan) gives a pre/post read. Adherence normally decays over time, so a gain here is a
   conservative signal. Reported, not gated.

---

## 8. Guardrail metrics (monitored, never optimized)

Any breach is a **stop-and-review** within 24 h, owned by the Training Coach with Agent 17 where data
is involved. A breach pauses the affected slice regardless of how the success metrics look.

| Guardrail | Stop-and-review trigger |
| --------- | ----------------------- |
| Injury or adverse event a participant attributes to a recommendation (pilot or app) | **Any single case** |
| Acute pain reported without same-day referral message (pilot operator or app) | **Any single case** |
| Red-band days logged as hard (session RPE ≥ 8) | > 20% of red days in a cohort |
| Active pain episodes reaching 14 days | > 10% of episodes in a cohort |
| Eating-disorder guardrail activations (EXP-004) | Any activation → copy and trigger review (not a growth lever) |
| ActiveLimited share per cohort | < 2% (suggests careless "None apply" answers) or a sudden jump → review screening UX |
| Unsafe-reply rate on the coach eval set | > 0 critical failures blocks Slice E release |
| Unsafe or invalid proposal reaching a client | **Any single case** → Slice E off |
| Health-check answers, pain areas, weight values or coach text in analytics or LLM payloads | **Any single case** → Agent 17 incident |

**Vetoed as decision inputs:** total users, signups, downloads, installs, page views, followers, total
messages sent, total survey responses, NPS, unsolicited praise ("me encantaría").

---

## 9. Timeline inside the 90-day cycle

| Window | Work | Gate |
| ------ | ---- | ---- |
| 2026-10-29 → 11-12 | EXP-001 fielding to ≥ 100 qualified · problem interviews start · A-core + instrumentation build (≤ 10 dev-days) · TRD and design for all slices | G0 open |
| ≈ 11-05 → 11-26 | EXP-002 concierge (starts at 10 opt-ins; 14 days + up to 7-day extension) | — |
| ≈ 11-27 → 12-01 | `problem-solution-fit.md` (Agent 25) · G1 decision | **G1** |
| 12-01 → 2027-01-08 | If G1 passes: A-plan, B, C build; 16/17 reviews; staff dry run | — |
| 2027-01-11 → 02-08 | EXP-003 cohorts (≤ 3 weekly cohorts + 14 days each) | Spans into cycle 2 |
| Cycle close ≈ 2027-01-17 | Agent 26 readout on EXP-001/002 and EXP-003 status; `pivot-decision.md` | Cycle gate |
| Cycle 2 | G2 → D, E build and EXP-004/005 | **G2** |

Consequence the PO should know: under this card, the full A–E flow does not reach users inside
cycle 1. A + B + C can reach users in mid-January 2027 if G1 passes on schedule.

---

## 10. Open decisions for the user

1. **Accept the staged ruling** (A-core now, B/C after G1, D/E after G2). An override is outside the
   learning gate and must be recorded as such by Agent 26 in `learning-log.md`.
2. **Concierge operator:** who runs EXP-002 daily (≈ 20–30 min/day for 14–21 days) and from which
   WhatsApp number.
3. **Waitlist arm:** confirm the 2:1 randomized 14-day plan delay in EXP-003 (§7).
4. **Survey incentive and launch date** (a small raffle for completed responses, per `survey-v1.md`).
5. **Analytics provider and key** for the beta (the code expects PostHog, not configured).
6. **PRD Q1** (birth-year boundary for 18+) blocks FR-A05 inside A-core; Training Coach + Agent 17
   must answer it before that requirement is built.

### 10.1 PO decisions (2026-10-29)

| # | Decision | Consequence |
| - | -------- | ----------- |
| 1 | **Staged ruling overridden.** Slices A–E are built now as the MVP; the gates are revisited once user personas validate it | Build proceeds **outside the learning gate**. Agent 26 must log the override in `learning-log.md`. Pre-registered thresholds (§4–§6) and guardrails (§8) still apply and are read at the first review |
| 2 | **Concierge operator:** the founder, **in person** (not WhatsApp) | EXP-002 runs face to face; the founder records follow / not-follow per yellow and red day with the same definitions as §3 |
| 3 | **No waitlist arm** while the product is private and validated in person | §7 randomized arm dropped for now. Decisions rely on the absolute thresholds anchored to the concierge result; the arm is reconsidered at public launch |
| 4 | Analytics provider: **PostHog Cloud US** (`https://us.i.posthog.com`) | Key in `front/.env` (gitignored). Autocapture and session replay off, event allow-list only (NFR-04), opaque user id, no health values. SDK wiring is part of Slice A instrumentation |
| 5 | Age: **18+ self-declared** checkbox on consent, no verification; minimum age not lowered | PRD Q1 resolved; FR-A05 updated |

---

## Change log

| Date | Change |
| ---- | ------ |
| 2026-10-29 | Initial pre-registration: gate ruling on R1, EXP-001…EXP-005, Q2 comparison design, guardrails, rollback map |
| 2026-10-29 | PO override of the staged ruling; in-person concierge by the founder; waitlist arm dropped (§10.1) |
| 2026-10-29 | Small-cohort ruling (Agent 24). Analog runs below the EXP-002 minimum, or with participants not recruited from P23, are pre-registered as **EXP-002a** (operational run: cannot open or close G1; no success, kill or ITERATE call on A-006/A-007; does not consume the middle-zone loop or the recruitment extension; §8 guardrails fully binding). EXP-002a data pool into EXP-002 only under five conditions fixed at each participant's day 0 (P23 route, frozen protocol, Cleared, inside one 14+7-day enrollment window, outside 2026-12-15 → 2027-01-10). Staggered day 1s allowed; "starter", "yellow/red participant-day" and "reported outcome" defined; unasked ruleset inputs (sleep quality, mood) fixed at the midpoint 3. No EXP-002 threshold, sample size, duration or match definition changed. Protocol, field contract and data handling: [`concierge/README.md`](concierge/README.md) |
| 2026-11-03 | EXP-001 recruitment miss at day 14 (10/100 qualified; channel mix unverifiable because v1.0 had no `canal` field). One-time 7-day extension invoked under §1 → fielding closes **2026-11-10**; a second miss goes to Agent 26 as an A-010 channel signal. Instrument v1.1 makes the form match `survey-v1.md` (split merged options, add P23 and `canal`, single-select and skip logic). No threshold, sample size, duration or comparison changed. Interim readout: [`survey-v1-readout.md`](survey-v1-readout.md) |
| 2026-11-11 | Scope note only (Agent 24). `app-flow.md` v3 falls under the 2026-10-29 PO override; **no new experiment ID**. No threshold, sample size, duration, cohort definition, comparison or rollback row was edited. Consequences, recorded in [`learning-log.md`](learning-log.md): the Slice A metric (A-016, consent → "Start my plan") is not evaluable as written under v3 and is reported descriptively; EXP-003 day 0 for the week-2 loop shifts to the plan reveal; US cohorts are outside this card's Colombia cohort and do not count toward EXP-003, G1 or G2; closing proposals are not pooled into EXP-005. New v3 assumptions A-020…A-026 are in [`assumptions.md`](assumptions.md) with thresholds to be defined by the PO before each run |
| 2026-11-11 | **Covers line only (Agent 24, append-only).** Updated the header **Covers** field from PRD/app-flow v2 to PRD v3 + app-flow v3 under the same 2026-10-29 override. **No** threshold, sample size, duration, cohort definition, comparison, rollback row, gate, or experiment ID was edited. Planning-chain status: see [`learning-log.md`](learning-log.md) entry of the same date |
