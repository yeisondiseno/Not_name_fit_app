# Fatigue Monitoring: Scientific Literature & Mobile Application

**Project:** Not_name_fit_app
**Date:** August 11, 2026
**Scope:** Scientific literature on fatigue alerts and how to measure them (training load, subjective wellness, muscle soreness, HRV, neuromuscular tests), and how the findings translate into concrete features for the existing recovery/load/check-in code.

---

## 1. Purpose

The product goal is body recomposition and general health, gated on controlling muscle fatigue with sleep and nutrition as the two levers. This document captures the research reviewed in conversation on how fatigue is measured and alerted on in the sports-science literature, mapped against what the app's recovery engine (`front/assets/rulesets/recovery_ruleset.json`), load tracking (`WorkoutLog`), and check-in (`DailyCheckin`) already implement — so the gaps are explicit before any implementation plan is written.

---

## 2. Current implementation baseline (for context)

The app already has a rule-based recovery index (`sleep: 0.35, load: 0.3, checkin: 0.25, nutrition: 0.1`) with parity-tested TS/Python interpreters. Relevant to fatigue specifically:

- **Load**: `WorkoutLog` stores one row/day per user — `type`, `duration_min`, `rpe` (no sets/reps, no exercise-level breakdown, no muscle-group tagging). `scoreLoad` / `_score_load` compute an acute (3-day mean) vs chronic (7-day mean) ratio of `rpe × duration_min`, scored 100→0 between `ratio_low=0.7` and `ratio_high=1.5`. This is a fast-reacting ACWR variant — the ratio is never surfaced to the user, only folded into the composite score.
- **Check-in**: `DailyCheckin` captures three 1–5 scales — `energy`, `mood`, `soreness` — averaged with soreness inverted. This is effectively a trimmed Hooper Index, already in place.
- **Gap**: no muscle-group-specific data anywhere in the schema. Soreness is a single global scalar, not tied to which muscles were trained.

---

## 3. Research summary

### 3.1 Acute:Chronic Workload Ratio (ACWR)

The ACWR is the ratio of recent workload (acute, typically 3–7 days) to a longer rolling average (chronic, typically 7–28 days). A 2025 systematic review and meta-analysis of cohort studies confirms an association between extreme ratios and injury risk, with a "sweet spot" around **0.8–1.3** and elevated risk when the ratio reaches **≥1.5**. Debate remains open on individualized optimal thresholds and on distinguishing correlation from causation, but ACWR remains the most widely used quantitative load-monitoring metric in applied sport science.

### 3.2 Session-RPE (sRPE)

`RPE × session duration` continues to be validated as a practical internal-load measure across 2024–2025 studies (excellent reliability for the CR10 scale, ICC = 0.92), including in trained and recreationally trained populations. It is the input the app's ACWR-style calculation already uses.

### 3.3 Subjective wellness questionnaires (Hooper Index, DALDA, Perceived Recovery Status)

A systematic review found that **subjective self-reported measures consistently outperform objective measures** for early detection of impaired training response and overtraining. The Hooper Index — four 1–7 scales for sleep quality, stress, fatigue, and muscle soreness, taken before training — is one of the most effective strategies for early overtraining detection. DALDA is another widely used subjective battery.

### 3.4 Delayed Onset Muscle Soreness (DOMS)

DOMS peaks 24–72h after unaccustomed eccentric-heavy exercise. Current soreness levels predict future soreness and are used in research as an early-warning signal for injury and load intolerance. Critically, DOMS research tracks soreness **per session / per muscle group**, not as a single daily global scalar — which is how the app currently models it.

### 3.5 Heart Rate Variability (HRV)

Elevated coefficient of variation of RMSSD (not the raw daily value) is associated with accumulated fatigue and impaired recovery. The literature explicitly warns that **misinterpretation is common** when coaches or apps rely on isolated daily HRV values or proprietary "readiness scores" without trend context. Smartphone PPG-based HRV is reasonably validated at rest against ECG in trained individuals, but reliable everyday use still benefits from a dedicated wearable/chest strap.

### 3.6 Neuromuscular fatigue via jump testing (CMJ)

The countermovement jump is the most common field test for neuromuscular fatigue — high test-retest reliability and sensitivity to lower-limb function changes. Camera+AI-based smartphone apps (e.g., My Jump Lab) are scientifically validated against force plates. **Pure accelerometer-only jump apps have no published scientific validation** — a real reliability risk if implemented naively.

### 3.7 Nutrition and body recomposition

2024–2025 research confirms simultaneous fat loss and muscle gain (recomposition) occurs across trained and untrained populations. Optimal protein intake for hypertrophy: **1.6–2.2 g·kg⁻¹·d⁻¹**; hypertrophy-driving volume: **~10–20 sets per muscle group per week** near failure. Fatigue management is described as the limiting factor for sustaining that volume — directly connecting this research to the app's existing sleep and load tracking.

---

## 4. Mapping to the mobile app

| Research finding | Existing app hook | Gap / what's missing |
|---|---|---|
| ACWR sweet spot 0.8–1.3, risk ≥1.5 | `scoreLoad` already computes the ratio (3/7-day window) | Ratio is never surfaced as a standalone alert — only folded into the composite score |
| Session-RPE validated | `WorkoutLog.rpe × duration_min` already captured | None — already implemented correctly |
| Hooper Index (sleep/stress/fatigue/soreness) | `DailyCheckin.energy/mood/soreness` is a trimmed version | No separate "stress" scale; soreness is global, not per muscle group |
| DOMS predicts future soreness, tracked per muscle group | Single `soreness` scalar (1–5), no muscle-group tie | No link between a workout's muscle groups and subsequent soreness reports |
| HRV trend (not isolated daily value) as fatigue signal | Not implemented | Would require Health Connect (optional, wearable-dependent), same feasibility pattern as sleep-hours auto-calculation |
| CMJ jump test — camera+AI validated, accelerometer-only not validated | Not implemented | If pursued, must be camera-based to be scientifically defensible; accelerometer-only should be avoided |
| Nutrition/recomposition — protein & volume as fatigue-tolerance levers | `nutrition` factor (weight 0.1) exists at a coarse adherence level | No direct link surfaced between nutrition adherence trend and fatigue-tolerance messaging |

---

## 5. Feasibility constraints (must inform any plan)

- **Muscle-group tracking requires a schema change first.** `WorkoutLog` has no exercise- or muscle-group-level breakdown; any muscle-specific fatigue alert (the core ask — "controlar la fatiga muscular") is blocked until a `muscle_groups` tag (or similar) exists on workout logs.
- **HRV is optional/best-effort, not a baseline requirement.** Same constraint pattern already documented for auto-calculated sleep hours in `investigation/03_sleep_hygiene_research.md` §4 — reliable HRV needs a wearable or chest strap; phone-only PPG is validated only under controlled resting conditions, not passively throughout the day.
- **CMJ/jump testing should not be built accelerometer-only.** Published validation exists only for camera+AI implementations; a bare `expo-sensors` accelerometer approach would ship a fatigue signal with no scientific backing behind its accuracy.
- **Any new signal that changes the composite recovery score requires ruleset governance.** Per `TRD.md` §6, changes to `recovery_ruleset.json` need a semver version bump and updated TS/Python parity fixtures. Alerts that are purely informational (e.g., an ACWR-spike banner, a sustained-soreness notification) can ship as **display-only derived UI rules** without touching the ruleset — the same default chosen for the sunlight check-in in the sleep plan.

---

## 6. Next steps

No implementation plan has been created for this yet. If prioritized, a `planing/fatigue-monitoring-plan.md` should follow the same phased, dependency-graphed format as `planing/sleep-module-plan.md`, sequencing roughly: (1) surface the existing ACWR ratio and sustained-soreness as display-only alerts (no schema change), (2) add muscle-group tagging to `WorkoutLog` and per-group soreness follow-up, (3) gate HRV and camera-based CMJ testing as separately-tracked, best-effort spikes.
