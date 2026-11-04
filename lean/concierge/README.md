# Concierge pilot — analog operating protocol

| Field                | Value                                                                                                                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Experiments**      | **EXP-002** as pre-registered in [`../experiment-card.md`](../experiment-card.md) §3 (unchanged) · **EXP-002a** (pre-registered here, 2026-10-29)                                     |
| **Assumptions**      | A-007 primary (behavior change) · A-006 co-gate (daily manual check-in) · A-010 channel signal and A-012 qualitative only. See [`../assumptions.md`](../assumptions.md)               |
| **Mode**             | In person and on paper, run by the founder ([`../experiment-card.md`](../experiment-card.md) §10.1 #2). No app, no WhatsApp, no bot                                                   |
| **Protocol version** | `v1.0`, **draft, not frozen** (§2.4)                                                                                                                                                  |
| **Ruleset**          | [`rulesets/recovery_ruleset.json`](../../rulesets/recovery_ruleset.json) 1.1.0, computed by hand or in a local spreadsheet per [`rulesets/ALGORITHM.md`](../../rulesets/ALGORITHM.md) |
| **Forms**            | [`templates/`](templates/) (Training Coach). They must capture every field in §5                                                                                                      |
| **Results**          | Aggregated and de-identified only, in [`results/`](results/README.md)                                                                                                                 |
| **Owners**           | Agent 24: framing and rulings · founder: operator · Training Coach: forms, scripts, safety review · Agent 25: fills results · Agent 26: readout                                       |

> **Three rules that override everything below.**
>
> 1. **Safety outranks the experiment.** Stop-now symptoms, pain and injury are handled first (§8),
>    whatever that does to the metrics.
> 2. **Filled forms never enter this repo or any folder an AI tool reads** (§7). That includes the
>    agents of this repo.
> 3. **Nothing here edits a threshold, sample size, duration or match definition in the experiment
>    card.** Where the card is silent, this file fixes the operational definition _before_ any data
>    exist, and the card's change log records it.

---

## 1. Purpose

The concierge tests the two behavior assumptions the problem survey cannot answer:

- **A-007**: do early adopters change what they do because of a daily push / go-light / rest
  recommendation? Primary metric: band-consistent behavior rate on yellow/red days.
- **A-006**: do they keep answering a ~30 s daily check-in without a wearable? Co-gate: D14
  response rate.

It also produces the baselines EXP-003 needs (week-2 check-in share, response time, report coverage)
and the coded reasons people give for _not_ following, which in-app analytics will never show.

---

## 2. Small-cohort ruling (binding)

### 2.1 Classification

EXP-002 needs **≥ 10 starters, 14 days each, ≥ 30 yellow/red participant-days with a reported
outcome**, recruited from P23 opt-ins of EXP-001 (card §3). A smaller run cannot produce an EXP-002
result in either direction: success needs the minimum, and the anti-false-negative rule (card §1)
forbids a kill call below it. EXP-002 is not edited. A separate ID is pre-registered instead:

**EXP-002a — Analog concierge, operational run.** Every participant who starts the analog protocol
is in EXP-002a by default. A participant moves into EXP-002 only through the pooling rule in §2.3.

| EXP-002a item         | Pre-registered value (2026-10-29)                                                                                                         |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **Question**          | Does the analog protocol produce complete, correct, auditable data at a cost one operator can sustain? No hypothesis about A-006 or A-007 |
| **Cohort**            | Any eligible adult (§3), Route S or Route D, from one participant upward                                                                  |
| **Duration**          | 14 study days per participant, plus close-out                                                                                             |
| **Decision criteria** | Protocol readiness checks (§2.5) only. No success, kill or ITERATE threshold on A-006 or A-007                                            |
| **Guardrails**        | Card §8, fully binding, as applied in §8                                                                                                  |

### 2.2 What EXP-002a can and cannot be used to conclude

| EXP-002a **can**                                                                                                                 | EXP-002a **cannot**                                                                                                                                                                                      |
| -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Show whether the protocol works: forms, hand computation, contact modes, operator time (§2.5)                                    | Open or close G1, or satisfy G1 condition (2)                                                                                                                                                            |
| Trip any §8 guardrail. A stop-and-review applies exactly as in EXP-002                                                           | Produce a success, kill or ITERATE call on A-007 or A-006, at any observed rate, including 0% or 100%                                                                                                    |
| Report descriptive rates labeled _"descriptive — n = X starters / Y yellow/red days — not a decision"_ (≥ 3 starters only, §7.4) | Count as the first loop under the middle-zone rule, or use up EXP-002's 7-day recruitment extension                                                                                                      |
| Give Agent 25 coded reasons for not following, and Agent 26 qualitative input for the cycle readout                              | Serve as the "EXP-002 concierge baseline" that EXP-003 is anchored to (card §4, §7.1). If EXP-002 never runs, that anchor is missing. Agent 24 rules on it then and will not substitute EXP-002a numbers |
| Surface hypotheses for the next experiment (e.g. which reason for not following dominates)                                       | Support a segment or pivot claim (e.g. "only CrossFit athletes follow it")                                                                                                                               |

A strong-looking EXP-002a number is still not gate evidence. With 3 starters, one person moves the D14
rate by 33 pp. 12 matches in 18 yellow/red days has a 95% interval of about 44–84%, before even
accounting for days clustered within people (§6.3). That spans the middle zone and the success zone.

### 2.3 Conversion: when EXP-002a data count as EXP-002

A participant's days count toward EXP-002 **if and only if all five conditions hold**. Each is checked
from intake fields at that participant's day 0, before any outcome is known. Pooling is automatic. It
cannot be waived after results are seen, and it cannot be granted to a participant who fails a
condition.

| #   | Condition                                                                                                                                                                   | Why                                                                                                                                                |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| a   | Recruited by **Route S** (§3.3): a P23 opt-in of EXP-001 whose survey answers meet P7 ≠ "Ninguna" **and** P17 ≠ "Nada"                                                      | This is the card's §3 cohort. Route D answers are given after the pilot is described, face to face with the founder: primed and socially pressured |
| b   | Day 0 is on or after the **protocol freeze** date, and all their days run on that same frozen version (§2.4)                                                                | Data from a different protocol measure something different                                                                                         |
| c   | **Cleared** at intake (all 7 health-check answers are No)                                                                                                                   | Card §3: any Yes is excluded from A-007                                                                                                            |
| d   | Day 1 falls inside the **EXP-002 enrollment window**. The window opens on the first pooled participant's day 1, lasts 14 days, and may be extended once by 7 days (card §1) | Keeps the cohort comparable in time, and matches the card's ≈ 3-week timeline (§9)                                                                 |
| e   | No study day, including a possible 7-day extension, falls in **2026-12-15 → 2027-01-10**                                                                                    | The card (§4) names this holiday window as depressing adherence                                                                                    |

**When it converts.** EXP-002 is _running_ from the day the 10th pooled starter has day 1. It is
_readable_, meaning the card's success and kill zones apply, only when every pooled starter has
reached close-out **and** the pooled cohort has ≥ 30 yellow/red participant-days with a reported
outcome. Below 30, every pooled participant continues 7 more days (card §3). Results count toward G1
only if EXP-001 also passes (card §3).

**Staggered starts.** The card's Start row ("as soon as 10 eligible P23 opt-ins exist") is read as the
cohort minimum. It does not require all 10 to start on the same day. Day 1s may be staggered inside
the window in condition (d).

**If the window closes with fewer than 10 pooled starters** (after the single extension), that is a
recruitment miss. Agent 25 reports it to Agent 26 as a channel signal (A-010), not a product kill
(card §1). The participants stay in EXP-002a.

| Situation                          | Classification                                                                                                                      |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 3–9 starters, any route            | EXP-002a. Route S participants who meet (a)–(e) are held in the pool and count if the 10th pooled starter arrives inside the window |
| ≥ 10 starters, all meeting (a)–(e) | EXP-002, exactly as pre-registered                                                                                                  |
| ≥ 10 starters, mixed routes        | EXP-002 only if ≥ 10 meet (a)–(e). Route D participants form a separate EXP-002a stratum and are never added to EXP-002 numbers     |
| Route D only (survey not live)     | EXP-002a only. G1 condition (2) cannot be met until EXP-001 is live                                                                 |
| Material protocol change mid-run   | Participants on the old version stay in EXP-002a. Pooling restarts from the new freeze date                                         |

**Definitions** (they fix terms the card leaves undefined, and change no value):

- **Starter**: a Cleared participant who completed intake and was prompted on study day 1. A starter
  counts in the D14 denominator even if they never answer. Limited-track participants (§3.2) are not
  starters, and are reported separately on every metric.
- **Yellow/red participant-day**: a study day on which a yellow or red recommendation was delivered
  **before** that day's training.
- **Reported outcome**: what the participant did that day, collected at the next day's contact. A late
  collection, up to the end of day + 2, is allowed and flagged. After that the outcome is not reported.

### 2.4 Protocol versions and the freeze

- **Freeze.** `v1.0` is frozen when the founder (or Agent 24) checks the Training Coach forms against
  §5 and the §5.7 checklist, then writes _"v1.0 frozen"_ with the date in this file's change log.
  Participants whose day 0 is before that date are in EXP-002a only.
- **Patch** (`v1.0.x`): layout, typos, operator scheduling. Nothing changes in what is asked,
  computed, recommended or recorded, so pooling is unaffected. Log every patch.
- **Material** (`v1.x`): any change to a question, a contact mode, an adjustment instruction, a field
  or a coding rule. Log it before the next participant's day 0. Participants who started earlier stay
  in EXP-002a.
- **Never changed in any version** (that needs a new experiment ID from Agent 24): the three check-in
  questions plus the training recall, ruleset 1.1.0 and the input mapping (§4.3), the adjustment rules
  (PRD FR-B05), the match definitions (§5.4), the metric definitions, and the guardrails.

Every page carries the protocol version.

### 2.5 Protocol readiness checks (EXP-002a decision criteria)

These are pre-registered so the protocol is not declared ready by feel. They are computed over all
EXP-002a participant-days to date.

| Check                     | Ready when                                                                                                                            | On a miss                                                                                        |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Band inputs complete      | ≥ 95% of answered days have sleep hours (or "no sé"), energy, soreness, pain y/n, and a full 7-day load window                        | Fix the form (patch or material)                                                                 |
| Band audit                | A second hand computation of **every** yellow/red band and one green day per participant per week agrees with the recorded band: 100% | Fix the worksheet or operator guide. Flag the affected days                                      |
| Delivered before training | ≥ 90% of yellow/red recommendations reach the participant before that day's training                                                  | Move the participant's check-in time                                                             |
| Outcome coverage          | ≥ 70% of yellow/red days have a reported outcome (the card's low-confidence line)                                                     | Fix the next-day contact routine                                                                 |
| Pain → same-day referral  | 100% (this is also a §8 guardrail)                                                                                                    | Stop-and-review (§8)                                                                             |
| Operator time             | Projected ≤ 60 min/day for 10 participants (median minutes per participant-day × 10)                                                  | Feasibility flag to the PO before EXP-002: fewer participants per operator, or a second operator |

---

## 3. Recruitment and eligibility

### 3.1 Eligibility (all required)

| Criterion                                                                                     | How it is checked                                                   | Source                                  |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------- |
| 18 or older                                                                                   | Self-declared checkbox on the consent page. No verification         | Card §10.1 #5                           |
| Trains ≥ 3 days a week                                                                        | P3 = "3–4" or "5 o más"                                             | [`../survey-v1.md`](../survey-v1.md) P3 |
| Has had a fatigue episode                                                                     | P7 has ≥ 1 option other than "Ninguna"                              | Survey P7 (A-001)                       |
| Already does something to recover                                                             | P17 has ≥ 1 option other than "Nada"                                | Survey P17 (A-003)                      |
| Can meet the founder in person on day 0 and at close-out, and take a short call on other days | Verbal pre-screen                                                   | This protocol                           |
| Can give the check-in before training                                                         | Chooses a check-in time earlier than their usual training time      | This protocol                           |
| Health check                                                                                  | All 7 questions answered explicitly. Any Yes → limited track (§3.2) | Card §3, PRD FR-A06                     |

Age band (P2) and sport type (P4) are recorded for segmentation, never used as filters. The 25–45
beachhead (A-013) is analyzed as a split.

### 3.2 Exclusions and tags

| Case                                                                        | Handling                                                                                                                                                                                                                                                                                                                    |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Under 18                                                                    | Not enrolled                                                                                                                                                                                                                                                                                                                |
| Any health-check Yes                                                        | **Limited track.** At intake: light-activity guidance and a referral to a physician (Training Coach script). No green, yellow or red training adjustments. Not a starter, excluded from A-007, reported separately. After reported medical clearance they may answer the 7 questions again and start a new day 1 as Cleared |
| Works on this product, has seen this card, or has used the app              | Excluded: they know the hypothesis or have already been exposed to the intervention                                                                                                                                                                                                                                         |
| Took part in an earlier wave                                                | Excluded (no re-enrollment)                                                                                                                                                                                                                                                                                                 |
| Founder's close circle (partner, family, close friends, employees, clients) | Route D only, tagged `close_circle = y`. Do not hand them the survey QR to get them into Route S ([`../survey-v1.md`](../survey-v1.md): avoid friends and family)                                                                                                                                                           |
| A coach or physio sets their daily sessions                                 | May join. Tagged `coach_sets_sessions = y`, and asked to keep that professional informed. The recommendation complements their plan and never contradicts it                                                                                                                                                                |

### 3.3 Two in-person recruitment routes

|               | **Route S — survey first**                                                                                                                                                                                                                                                       | **Route D — direct**                                                                                                          |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| How           | At a gym, box or club, the person scans a QR to the **same** EXP-001 survey with `?canal=presencial_<place>` and fills it in on their own phone, without help and with the founder not watching. Only people who answer Yes to P23 and meet P3, P7 and P17 are invited to intake | Founder pre-screens verbally (age, frequency, availability). At intake, after consent, P7 and P17 are asked verbatim on paper |
| Requires      | EXP-001 live                                                                                                                                                                                                                                                                     | Nothing                                                                                                                       |
| Counts toward | EXP-002 when §2.3 holds. Responses also enter EXP-001 as an in-person channel, which counts toward EXP-001's "no channel > 60%" rule                                                                                                                                             | EXP-002a only, permanently                                                                                                    |
| Why           | Profile answers were given before the pilot was mentioned, in the survey's sampling frame                                                                                                                                                                                        | Profile answers were given after the pilot was described, face to face                                                        |

P23 mentions WhatsApp. At intake, explain that this version runs in person and by phone. Someone who
only wants WhatsApp declines, and is counted in the funnel.

### 3.4 Recruitment conduct

- Describe the pilot the way P23 does: two weeks, three quick questions each morning, one
  recommendation for that day's training. Never explain what is measured (following rate, day-14
  response) or the thresholds.
- If there is a thank-you, it is unconditional, announced at intake, and the same for everyone. It is
  never tied to answering or following.
- Keep a funnel tally with no names: approached, consented, eligible, limited track, started, by route
  and place category. This is the A-010 evidence.
- Use WhatsApp only for scheduling. Never use it for check-in answers, health information or
  recommendations.

---

## 4. Day 0 → close-out

### 4.1 Day 0: intake meeting (in person, ~20–30 min)

1. **Cover sheet**: name, phone, consent signature and date. The founder assigns the next code (P01,
   P02 …) and writes it on every other page. Before the meeting ends, the cover sheet is separated
   from the coded pages (§7).
2. **Consent comes before any health question** (Ley 1581 sensitive data; see the open legal question
   in §9).
3. **Eligibility** (§3.1). If ineligible: stop, shred their coded pages in front of them, and add a
   tally mark.
4. **Health check**: the 7 questions are read one at a time and each is answered Yes or No. There is no
   "none apply" shortcut. Any Yes → limited track.
5. **Baseline**: usual hours of sleep (5–10 h). This becomes `target_sleep_hours`.
6. **7-day training recall**: for each of the 7 days before day 1, record type, minutes and session
   RPE. This is required. Without it, the load factor reads overload on days 1–6. Checked against
   ruleset 1.1.0: a well-rested participant on a steady schedule computes **yellow (49)** when only
   yesterday is known, but **green (79)** with the full week. Skipping the recall manufactures yellow
   days.
7. **Logistics**: check-in time (before their usual training), call number for days without a meeting,
   usual training days and time.
8. **Explain the daily routine and the safety rules**: stop-now symptoms → stop and call 123. Pain that
   isn't normal soreness → tell the founder the same day.
9. **Day 1** is the next calendar day.

### 4.2 Days 1–14: daily check-in

- **Prompt.** At the chosen time, the founder asks in person if they meet that day, otherwise by voice
  call. If there is no answer, retry once within 60 minutes. After that, the day is `not answered`.
  SMS is a last resort for someone who cannot take calls: numbers only, copied onto the sheet the same
  day, then deleted from both phones.
- **Questions (fixed):** hours slept last night · energy 1–5 · muscle soreness 1–5 · pain that isn't
  normal soreness (no / yes → area) · what they did yesterday (type, minutes, session RPE, went to
  failure y/n). The last answer is yesterday's outcome (§4.4).
- **Answered** means energy and soreness were given on that calendar date. Sleep hours may be "no sé".
- **Deliver.** Compute the band (§4.3) and deliver it in the same contact, or call back within 30
  minutes and before their training. Deliver three things: the band, a one-sentence reason, and one
  concrete adjustment. Use the Training Coach script, with the same wording every day. **No extra
  persuasion, no praise for following, no guilt for not following.** The operator is the instrument,
  so operator pressure contaminates A-007.
- **Pain** → same-day referral (no diagnosis) plus a pain swap for that area. **Stop-now symptom** →
  stop, call 123, safety event (§8).
- **Operator miss** (the founder did not prompt): record it as a deviation. For A-006 metrics the day
  counts as not answered. This is conservative on purpose: the operator controls it.

### 4.3 Computing the band (input mapping, fixed)

| Ruleset input                        | Analog value                                                                                                                                                                                                                                  |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `baseline.target_sleep_hours`        | Usual sleep from intake, or 8.0 if not given (interpreter default)                                                                                                                                                                            |
| `sleep.hours`                        | The answer. "No sé" → sleep factor absent, so confidence drops to medium                                                                                                                                                                      |
| `sleep.quality`                      | Not asked (the card fixes three questions) → **3**, the scale midpoint                                                                                                                                                                        |
| `checkin.energy`, `checkin.soreness` | The answers, 1–5                                                                                                                                                                                                                              |
| `checkin.mood`                       | Not asked → **3**                                                                                                                                                                                                                             |
| `workouts`                           | The 7-day window ending today: intake recall for days before day 1, then the outcome fields. Rest = no entry. A recovery activity counts as RPE × minutes like any session. Two sessions in a day = two entries. Today = 0 (morning check-in) |
| `nutrition`                          | Absent. Weights renormalize over sleep, load and check-in                                                                                                                                                                                     |

Midpoint imputation follows the ruleset's own principle (1.1.0 changelog: missing evidence reads
neutral). It keeps the participant's burden at the card's three questions, which matters for A-006.

Band and confidence come from `ALGORITHM.md`. The adjustment follows PRD FR-B05 by band × confidence.
A pain area overrides the band for that area (FR-B14). A local spreadsheet in the private folder (§7)
is allowed. Verify it against the synthetic cases in [`rulesets/fixtures/`](../../rulesets/fixtures/)
before its first real use, never with participant data in an AI session.

### 4.4 Next-day outcome

At the next contact, "what did you do yesterday" is written **once**, on the **previous day's** row.
That single entry is both day _d_'s outcome (A-007) and part of day _d + 1_'s load window. If the next
contact fails, ask at the following one and flag the entry late. After the end of day _d + 2_ the
outcome is `not reported`. If the recommendation was not followed, ask one open question about what
made them do something different and write the answer **verbatim**, without arguing.

### 4.5 Close-out (day 15, in person)

- Record day 14's outcome (and any missing day-13 outcome) on the daily rows.
- **Safety recheck**: any injury or adverse event in the 14 days that they attribute to a
  recommendation (y/n, and whether a referral was given).
- Open questions, verbatim: what was most useful and least useful. These are coded qualitatively and
  are never decision inputs. Ask no hypotheticals ("would you pay / continue"); card §8 vetoes them.
- Status at close: completed · stopped answering (last answered day) · withdrew consent (day).
- Remind them of their rights (access, correction, deletion) and the deletion date (§7.5).

### 4.6 Extension

The extension applies only when the pooled EXP-002 cohort has < 30 yellow/red days with a reported
outcome once every pooled starter has reached day 14. Then all pooled participants continue for days
15–21 and close-out moves to day 22. EXP-002a participants outside the pool do not extend, because no
decision rides on them.

---

## 5. Field contract (binding for the forms)

The forms in [`templates/`](templates/) may lay these fields out however they like. Every field below
must exist, with these values, so every metric and guardrail can be computed without asking the
participant again. The field names are for the tally. Spanish labels are the Training Coach's.

### 5.1 Cover sheet (stored apart from everything else, §7)

`name` · `phone` · `consent_signature` + date · `code`. Nothing else. **No health data on this page.**

### 5.2 Intake (coded pages, one set per participant)

| Field                                 | Values                                                                 | Used by                   |
| ------------------------------------- | ---------------------------------------------------------------------- | ------------------------- |
| `code`                                | P01, P02 …                                                             | everything                |
| `protocol_version`                    | v1.0 …                                                                 | pooling (b)               |
| `route`                               | S / D                                                                  | pooling (a), strata       |
| `recruit_place`                       | category only: gym / box / running club / other                        | A-010                     |
| `close_circle`                        | y / n                                                                  | sensitivity               |
| `day0_date`, `day1_date`              | date                                                                   | pooling (d), (e)          |
| `adult_18_plus`                       | checked                                                                | eligibility               |
| `age_band`                            | < 25 / 25–34 / 35–45 / > 45                                            | A-013 split               |
| `train_freq`                          | 3–4 / 5+                                                               | eligibility               |
| `sport_type`                          | P4 options, max 2                                                      | segment                   |
| `p7`, `p17`                           | verbatim survey options (Route D), or "verified from survey" (Route S) | eligibility               |
| `coach_sets_sessions`                 | y / n                                                                  | tag                       |
| `parq_q1` … `parq_q7`                 | Yes / No each, all explicit                                            | status                    |
| `status`                              | Cleared / Limited                                                      | starter definition        |
| `baseline_sleep_h`                    | 5–10                                                                   | band                      |
| `recall_d-7` … `recall_d-1`           | per day: type, minutes, session RPE (or rest)                          | load window, days 1–6     |
| `checkin_time`, `usual_training_time` | HH:MM (or "varies")                                                    | delivered before training |
| `wearable_score` _(optional)_         | y / n                                                                  | descriptive (A-004)       |

### 5.3 Daily row (one per participant per study day)

| Block                                            | Field                                               | Values                                                                                                                                           | Used by                  |
| ------------------------------------------------ | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------ |
| Identity                                         | `code`, `study_day`, `date`                         | P01…; 1–14 (15–21 if extended); date                                                                                                             | everything               |
| Check-in                                         | `contact_mode`                                      | in person / call / SMS / none                                                                                                                    | strata, deviations       |
|                                                  | `prompt_time`, `answer_time`                        | HH:MM                                                                                                                                            | median response time     |
|                                                  | `checkin_answered`                                  | y / n / operator miss                                                                                                                            | D14, week-2 share        |
|                                                  | `sleep_h`                                           | hours, 0.5 steps, or "no sé"                                                                                                                     | band                     |
|                                                  | `energy`, `soreness`                                | 1–5                                                                                                                                              | band                     |
|                                                  | `pain`                                              | y / n                                                                                                                                            | guardrails               |
|                                                  | `pain_area`                                         | shoulder / elbow-wrist / lower back / hip / knee / ankle / other (only if pain = y)                                                              | episodes                 |
|                                                  | `pain_episode`                                      | new / continuing / better now                                                                                                                    | 14-day episode guardrail |
| Recommendation                                   | `index_value`, `band`, `confidence`                 | 0–100; G / Y / R; H / M / L                                                                                                                      | audit, primary           |
|                                                  | `reason`                                            | the one sentence as said                                                                                                                         | audit                    |
|                                                  | `adjustment`                                        | code + text: G-plan · G-low (no top sets) · Y-reduce · R-recovery · R-low (light or rest) · plus PAIN-swap · SAFETY-stop · LIMITED-light         | audit, n/a coding        |
|                                                  | `delivered_time`, `delivered_before_training`       | HH:MM; y / n                                                                                                                                     | primary (n/a rule)       |
| Outcome of this day (filled at the next contact) | `outcome_status`                                    | on time (d + 1) / late (d + 2) / not reported                                                                                                    | coverage                 |
|                                                  | `outcome_type`                                      | rest / recovery activity (walk, easy bike, mobility) / strength / CrossFit-functional / running / cycling / team sport / other. Up to 2 sessions | match, load              |
|                                                  | `outcome_min`, `outcome_rpe`, `outcome_failure`     | minutes; session RPE 1–10; y / n (per session)                                                                                                   | match, load, guardrail   |
|                                                  | `match`                                             | yes / no / n/a (rules §5.4)                                                                                                                      | primary                  |
|                                                  | `reason_not_followed`                               | verbatim, only if match = no                                                                                                                     | coded reasons            |
| Safety                                           | `safety_event`, `safety_type`                       | y / n; stop-now symptom / injury / acute pain / other                                                                                            | guardrails               |
|                                                  | `attributed_to_reco`, `referral_same_day`, `paused` | y / n each                                                                                                                                       | guardrails               |
| Operator                                         | `operator_min`                                      | minutes on this participant today                                                                                                                | readiness                |
|                                                  | `deviation`                                         | short code: operator miss / trained before reco / late call / other. No health narrative                                                         | deviations               |

If a form keeps both "yesterday's training" on day _d + 1_ and "outcome" on day _d_, they must hold
identical values. The outcome block wins.

### 5.4 Coding rules

The match rules are exactly the card's (§3), applied to the outcome fields. With two sessions in a
day, match uses the harder session (higher RPE; failure = y if any session went to failure).

| Band       | Match = **yes**                                                                          | Match = **no**                                                                        |
| ---------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| **Red**    | `outcome_type` = rest or recovery activity, **or** session RPE ≤ 5                       | Any session with RPE ≥ 6                                                              |
| **Yellow** | A training session (type ≠ rest and ≠ recovery activity) with RPE ≤ 7 **and** no failure | Full skip (rest) · RPE ≥ 8 · went to failure · recovery activity only ("under-shoot") |

- **n/a**, outside both numerator and denominator, with each reason counted: green day · no check-in,
  so no recommendation · not delivered before training · limited-track participant · day under a
  §8 pause · **safety override** (a stop-now symptom, or a referral with the instruction not to train
  that day).
- **Not reported**: a yellow/red recommendation was delivered, but no outcome by the end of _d + 2_.
  These days are outside the primary and lower coverage.
- **Pain-swap days stay in the metric**: the band still governs the session.
- **Two operational readings**, fixed before data exist and both reported as sensitivity lines so
  neither can move the result unnoticed. First, a recovery walk in place of a yellow session is
  treated like the skip the card excludes ("trained with reduced volume/intensity"). Second,
  safety-override days are n/a. The tally recomputes `match` from the outcome fields. Where the
  hand-coded value disagrees, the rule wins, not judgment.

### 5.5 Close-out page

`code` · `closeout_date` · `safety_recheck` (y / n, referral y / n) · `most_useful`, `least_useful`
(verbatim) · `status_at_close` (completed / stopped answering + last answered day / withdrew + day).

### 5.6 Which fields feed which number

| Number                                    | Fields                                                                   |
| ----------------------------------------- | ------------------------------------------------------------------------ |
| Primary, A-007                            | `band`, `delivered_before_training`, `outcome_*`, `match`                |
| Report coverage                           | `band`, `outcome_status`                                                 |
| D14, A-006                                | `status`, `study_day`, `checkin_answered` on days 13–14                  |
| ≥ 4 check-in days in days 8–14            | `checkin_answered`, days 8–14                                            |
| Median response time                      | `prompt_time`, `answer_time` (call days only; not comparable to the app) |
| Coded reasons                             | `reason_not_followed`                                                    |
| Guardrail: injury / adverse event         | `safety_event`, `attributed_to_reco`, `safety_recheck`                   |
| Guardrail: pain without same-day referral | `pain`, `referral_same_day`                                              |
| Guardrail: red days logged hard           | `band` = R, `outcome_rpe` ≥ 8                                            |
| Guardrail: pain episodes reaching 14 days | `pain_area`, `pain_episode`, `study_day`                                 |
| Guardrail: limited share                  | `status`, `parq_q1…q7` completeness                                      |
| Pooling (§2.3)                            | `route`, `protocol_version`, `status`, `day0_date`, `day1_date`          |
| Readiness (§2.5)                          | completeness of band inputs, `delivered_before_training`, `operator_min` |

### 5.7 Form checklist for the freeze

- [ ] Every field in §5.1–§5.5 exists, with the listed values.
- [ ] The cover sheet is physically separable and is the only page with name, phone or signature.
- [ ] Every coded page carries the code and the protocol version, and never a name.
- [ ] The 7 health questions each have their own Yes / No, nothing is pre-ticked, and there is no
      "none apply" option.
- [ ] "Yesterday" is recorded on the previous day's row: one record per fact.
- [ ] P7 and P17 are verbatim from [`../survey-v1.md`](../survey-v1.md) (Route D).
- [ ] The 7-day training recall is on the intake.
- [ ] The consent wording has been checked against the open legal question (§9).

---

## 6. Metric computation and a worked example

### 6.1 Tally steps

1. List each starter's yellow/red recommendations, after removing n/a days.
2. Mark each as outcome reported or not reported.
3. Code match = yes or no by §5.4.
4. **Primary** = Σ yes ÷ Σ (yes + no), pooled over participant-days. This is not an average of
   per-person rates.
5. **Coverage** = Σ (yes + no) ÷ Σ yellow/red delivered. Below 70%, label the primary low-confidence.
6. **D14** = starters with `checkin_answered = y` on day 13 or 14 ÷ starters.
7. **Check the minimum (§2.3) before reading any zone.**

### 6.2 Coding examples (illustrative rows)

| Band delivered                                                       | Outcome reported next day               | Match                 | Rule                                               |
| -------------------------------------------------------------------- | --------------------------------------- | --------------------- | -------------------------------------------------- |
| Yellow                                                               | Strength 50 min, RPE 7, no failure      | yes                   | session, RPE ≤ 7, no failure                       |
| Yellow                                                               | Strength 60 min, RPE 7, went to failure | no                    | failure                                            |
| Yellow                                                               | Rest                                    | no                    | a full skip on yellow is not a match               |
| Yellow                                                               | Walk 30 min, RPE 3                      | no (under-shoot)      | yellow needs a training session                    |
| Red                                                                  | Rest                                    | yes                   | rest                                               |
| Red                                                                  | Running 40 min, RPE 5                   | yes                   | RPE ≤ 5                                            |
| Red                                                                  | CrossFit 45 min, RPE 8                  | no                    | RPE ≥ 6; also counts toward the red-hard guardrail |
| Yellow                                                               | Nothing collected by end of _d + 2_     | not reported          | outside the primary; lowers coverage               |
| Green                                                                | Anything                                | n/a                   | green                                              |
| Red, but a stop-now symptom that morning: told to stop and seek care | —                                       | n/a (safety override) | reported in sensitivity                            |

### 6.3 Worked example: three starters, 14 days each (invented numbers)

|                                          | P01     | P02                       | P03     | **Total** |
| ---------------------------------------- | ------- | ------------------------- | ------- | --------- |
| Check-in days answered (of 14)           | 13      | 10 (stopped after day 10) | 14      | 37        |
| Yellow/red delivered (n/a removed)       | 7       | 6                         | 7       | **20**    |
| … with outcome reported                  | 6       | 5                         | 7       | **18**    |
| Match = yes                              | 4       | 3                         | 5       | **12**    |
| Match = no                               | 2       | 2                         | 2       | **6**     |
| Answered day 13 or 14                    | yes     | no                        | yes     | **2**     |
| ≥ 4 check-in days in days 8–14           | yes (6) | no (3)                    | yes (7) | **2**     |
| Red days with outcome / of which RPE ≥ 8 | 2 / 1   | 2 / 0                     | 1 / 0   | **5 / 1** |

- **Primary** = 12 ÷ 18 = **66.7%**. Coverage = 18 ÷ 20 = 90%, so not low-confidence.
- **D14** = 2 ÷ 3 = **66.7%**. Week-2 share (≥ 4 days in days 8–14) = 2 ÷ 3.
- **Red-hard guardrail** = 1 ÷ 5 = 20%, which is not > 20%, so no trigger. One more hard red day
  would trigger it.
- **Minimum check**: 3 starters < 10, and 18 yellow/red days < 30. So this is **EXP-002a,
  descriptive, not a decision**, even though both numbers sit in the card's success zone.
- **Why not**: the 95% Wilson interval for 12/18 is ≈ 44–84%, and that treats days as independent,
  which understates the uncertainty. It covers the middle zone and the success zone. One person
  decides a third of the D14 rate.

---

## 7. Data handling (binding)

### 7.1 What is sensitive

Everything on the coded pages (health check, sleep, energy, soreness, pain, training, safety events)
is health data: **sensitive data under Ley 1581 de 2012** (Art. 5). The cover sheet is personal data.
The name ↔ code key links them, so as long as the key exists, the coded pages are pseudonymous, not
anonymous.

### 7.2 Where records live

| Item                                         | Where                                                                                                            | Never                                                                                                                    |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Paper cover sheets and the name ↔ code key   | Place A: e.g. a sealed envelope in a locked drawer                                                               | With the coded pages; photographed                                                                                       |
| Paper coded pages (intake, daily, close-out) | Place B, separate from place A                                                                                   | In the repo; photographed into a phone gallery (galleries sync to the cloud)                                             |
| Optional digital tally or band spreadsheet   | `~/Documentos/concierge-privado/` on the founder's encrypted computer, excluded from cloud sync and cloud backup | Inside this repo or any folder opened in Claude Code, Cursor or another AI tool; Google Sheets or Drive; WhatsApp; email |
| Digital key, if any                          | A different location from the tally (e.g. a separate encrypted USB stick)                                        | The same folder as the tally                                                                                             |
| Aggregated, de-identified results            | [`results/`](results/README.md) in this repo                                                                     | Any per-person row, code, name, contact, birth date, place name, pain area or health-check answer                        |

The `.gitignore` entry for `lean/concierge/participants/` only guards against an accidental copy. It is
**never** a storage location: an ignored folder inside the repo is still readable by AI tools that open
the repo.

### 7.3 AI tools

- Do not start Claude Code or Cursor in `~/Documentos` or `~`: from there they can read the private
  folder. Do not add the private folder to any AI session.
- Do not paste, type, photograph or upload any filled form, row or unedited verbatim into any AI tool,
  including the agents of this repo. Agents 25 and 26 receive only the aggregated results file.
- Optional extra lock (the founder's call): a Claude Code user-settings deny rule such as
  `Read(~/Documentos/concierge-privado/**)`. It supplements the rules above and does not replace them.

### 7.4 De-identification for `results/`

- Counts and rates only. No per-person rows or rates, and no codes.
- **Fewer than 3 starters** (overall or in a stratum): no rates. Report protocol findings and guardrail
  status only, and mark strata "suppressed (< 3)".
- Pain areas, health-check items and safety-event types: totals only, no breakdowns.
- Dates as ISO weeks (e.g. 2026-W46), never days.
- Verbatims: remove names, people, places, health conditions, pain areas and dates. If a verbatim
  cannot be de-identified without losing its meaning, the founder codes it with the codebook in
  [`results/README.md`](results/README.md) and only the code enters the repo.

### 7.5 Retention and deletion

- **Coded pages and the digital tally** are kept only until the readout they feed is closed. For
  EXP-002a-only data: 30 days after the last participant's close-out, once the results file is filled.
  For EXP-002 data: 30 days after Agent 26's cycle readout (target ≈ 2027-01-17). Then shred the paper
  (cross-cut), delete the digital files including the trash, and record **only the deletion date** in
  the results file.
- **The key is destroyed at the same time.** After that, the results in the repo are anonymous.
- **Signed consents** are kept as proof of authorization, apart from everything else, for as long as
  counsel advises (§9).
- **Participant requests.** A participant may ask at any time to see, correct or delete their data. On
  deletion, destroy all their pages and keep only a non-health line ("one starter withdrew on day N"),
  so the D14 denominator stays honest. Confirm with counsel that this line is allowed (§9).
- **A lost or exposed record** is a §8 data incident. Examples: left somewhere, photographed into a
  synced gallery, sent in a chat, pasted into an AI tool, committed to git. Deleting it in a new
  commit does not remove it from git history.

---

## 8. Stop-and-review in an analog run

Card §8 says any breach triggers a **stop-and-review within 24 h**, owned by the Training Coach, with
Agent 17 where data are involved. A breach pauses the pilot regardless of the success metrics.

### 8.1 Immediately (the participant first)

- **Stop-now symptoms**: chest pain or pressure, unusual breathlessness, fainting or near-fainting,
  palpitations, sudden severe headache, sudden weakness, numbness or trouble speaking, severe pain with
  swelling or deformity after a fall, extreme muscle pain with dark urine. Tell the person to stop and
  **call 123** or go to urgencias, then record a safety event.
- **Pain that isn't normal soreness, or an injury**: same-day referral to a physician or
  physiotherapist, with no diagnosis, plus a pain swap for that area.

### 8.2 Within 24 hours (the founder)

1. **Pause**: no new training adjustments for any participant until the review closes. Check-ins may
   continue. Paused days are n/a.
2. **Write the private safety-log entry** (private folder or paper): code, day, band, inputs,
   recommendation given, what happened, referral given y/n.
3. **Review.** Give the Training Coach an abstracted case with no code, name, date, age or place: only
   the band, rough inputs, what was recommended and what happened. Bring in Agent 17 if data were
   exposed, describing only what leaked and where, never the data itself. Tell Agent 24 if the outcome
   changes the protocol (§2.4).
4. **Record the outcome**: rule unchanged, script or adjustment changed, or participant moved to the
   limited track or withdrawn. Agent 26 adds a de-identified line to
   [`../learning-log.md`](../learning-log.md).
5. **Resume only after step 4.** A material protocol change follows §2.4.

### 8.3 Card §8 guardrails as applied here

| Card guardrail                                         | Analog check                                                                                                                                                                             | Trigger                                                              | Who reviews                                      |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------ |
| Injury or adverse event attributed to a recommendation | `safety_event` + `attributed_to_reco` at every contact; `safety_recheck` at close-out                                                                                                    | Any single case                                                      | Training Coach                                   |
| Acute pain without a same-day referral                 | End-of-day self-check: every `pain = y` has `referral_same_day = y`                                                                                                                      | Any single case                                                      | Training Coach                                   |
| Red days logged hard (session RPE ≥ 8)                 | Cumulative, updated after each red-day outcome, separately for the EXP-002a cohort and the pooled cohort                                                                                 | > 20% of red days with a reported outcome                            | Training Coach (adjustment wording and delivery) |
| Pain episodes reaching 14 days                         | Episode tracking. When an episode reaches 14 days, repeat the evaluation suggestion once                                                                                                 | > 10% of episodes                                                    | Training Coach                                   |
| Eating-disorder guardrail (EXP-004)                    | Not in scope: no food guidance in the pilot. If signals appear: no diet advice, suggest professional support, record a safety event of type "other"                                      | Any case                                                             | Training Coach                                   |
| Limited-track share                                    | A 2% floor cannot be evaluated below ~50 intakes (0 of 10 is already < 2%). It is replaced by a per-form check: every intake has 7 explicit answers. The share is reported descriptively | Any blank or pre-ticked answer → redo that health check before day 1 | Founder; Training Coach if it repeats            |
| Coach eval set; unsafe proposals                       | Not applicable (no coach, no proposals)                                                                                                                                                  | —                                                                    | —                                                |
| Health data in analytics or LLM payloads               | Analog equivalent: any filled form, row, photo or identifiable health detail in the repo, an AI tool, a cloud drive, a chat or an email                                                  | Any single case → data incident within 24 h                          | Agent 17                                         |

The thresholds apply at any cohort size. With few red days, a single hard red day can trip the
red-hard guardrail. That is intended: guardrails are never relaxed for small samples.

---

## 9. Open items for the founder

| #   | Item                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Status                                                                                                                                                                                                                                                                                                                                                                             |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Legal question, flagged for counsel and not resolved here:** may participation require answering the health check, given **Decreto 1377 de 2013 Art. 6** (sensitive data: the data subject is not obliged to authorize their processing, and no activity may be conditioned on providing them)? Ask counsel in the same consultation: how long to keep signed authorizations; whether the minimal "withdrew" line (§7.5) is allowed; whether the pilot needs a written data-processing policy or privacy notice | **Open.** The founder decides whether to start before counsel answers. Safety position, which is not a legal opinion: nobody receives individualized green, yellow or red adjustments without the 7 answers. If counsel concludes participation cannot require them, a "declined screening" track needs its own design (Agent 24 + Training Coach) before anyone is enrolled on it |
| 2   | Is EXP-001 live? Route S needs it. Without it, nothing can count toward G1                                                                                                                                                                                                                                                                                                                                                                                                                                        | Founder                                                                                                                                                                                                                                                                                                                                                                            |
| 3   | Freeze `v1.0` after checking the forms against §5.7                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Founder or Agent 24                                                                                                                                                                                                                                                                                                                                                                |
| 4   | If the readiness checks project > 60 min/day for 10 participants, decide the staffing before EXP-002                                                                                                                                                                                                                                                                                                                                                                                                              | Founder                                                                                                                                                                                                                                                                                                                                                                            |
| 5   | A thank-you for participants (unconditional, the same for all), or none                                                                                                                                                                                                                                                                                                                                                                                                                                           | Founder                                                                                                                                                                                                                                                                                                                                                                            |

---

## Change log

| Date       | Version                  | Change                                                                                                                                                                                                       |
| ---------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-10-29 | v1.0 (draft, not frozen) | Initial protocol. Small-cohort ruling and EXP-002a pre-registration (§2), pooling conditions, operational definitions, input mapping for unasked ruleset inputs, field contract, analog guardrails. Agent 24 |
