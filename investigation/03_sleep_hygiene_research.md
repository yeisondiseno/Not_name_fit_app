# Sleep Hygiene Research & Mobile Application

**Project:** Not_name_fit_app
**Date:** August 11, 2026
**Scope:** Scientific literature on sleep hygiene and office-worker sleep problems, and how the findings translate into concrete mobile features for the existing `Sleep` module.

---

## 1. Purpose

This document captures the research reviewed in conversation and the resulting feature direction for the mobile app. It is the source document for `planing/sleep-module-plan.md`, which turns these findings into an implementation plan against the current codebase.

---

## 2. Research summary

### 2.1 Sleep hygiene — general evidence

- **Sleep regularity** (systematic review, 2025, 59 studies): timing irregularity (Sleep Regularity Index, social jetlag, night-to-night variability) is linked, with moderate-certainty evidence, to higher depression/anxiety symptoms, higher BMI, insulin resistance, hypertension, and cardiovascular events — independent of total sleep duration.
- **Sleep hygiene education for insomnia** (meta-analysis, 2025, 42 RCTs, n=4,245): produces a significant pre/post improvement in Insomnia Severity Index scores, but **education alone is not sufficient evidence-based therapy** — it needs to be combined with other techniques (e.g., CBT-I) to be reliable.
- **Non-pharmacological interventions** (network meta-analysis, 2024): combinations of sleep hygiene + stimulus control + relaxation outperform any single isolated intervention.

### 2.2 Office-worker–specific problems

- **Sedentary work → insomnia** (USF-led study, published January 2025, *Journal of Occupational Health Psychology*, >1,000 workers tracked over 10 years):
  - Sedentary work (~80% of the modern workforce) is associated with a **37% higher risk of insomnia-like symptoms**.
  - Non-traditional work schedules are associated with a **66% higher risk** of needing "catch-up sleep."
  - **90% of workers** who fall into the insomnia-like sleeper category keep symptoms for up to 10 years.
  - This finding belongs to **movement/activity**, not sleep logging — it is scoped to the app's **Exercise module**, not this plan.

- **Blue light and screen exposure:**
  - Blue light exposure in the 1–2 hours before bed suppresses melatonin production by **more than 50%**, delaying sleep onset and shortening total sleep time.
  - Effect is time-dependent: **daytime light exposure (especially morning) improves sleep quality**; **evening light exposure lowers sleep efficiency** and delays sleep onset/offset.
  - Daylight/window exposure during office hours correlates with better sleep and general health outcomes.

- **Work stress and cortisol:**
  - Chronic work stress flattens the cortisol awakening response (CAR), linked to burnout and fragmented sleep.
  - Workplace interventions targeting the CAR show measurable improvements in employees' sleep health.

### 2.3 Evidence-based solutions

| Problem | Evidence-backed solution |
|---|---|
| Sedentary work | Movement breaks during the workday — reduces insomnia risk and protects sleep long-term (USF, 2025) |
| Nighttime blue light | Avoid screens 1–2h before bed; warm-light filters; morning natural light exposure |
| Persistent insomnia | **CBT-I** (Cognitive Behavioral Therapy for Insomnia) — 7–7.7% improvement in sleep efficiency; digital delivery is as effective as in-person; workplace-adapted CBT-I shows comparable outcomes |
| Stress/burnout | Interventions that normalize morning cortisol improve sleep health |
| Irregular schedules | Prioritize sleep-timing regularity — as important as total duration |
| Isolated tips | Combine multiple practices (fixed schedule, light exposure, stimulus control, relaxation) rather than a single isolated tip |

---

## 3. Mapping to the mobile app

The app already has a `Sleep` module (`front/app/sleep/SleepScreen.tsx`, `front/src/repositories/sleepRepository.ts`, `front/src/ui/SleepLogForm.tsx`) that logs `hours` + `quality` (1–5) per day and feeds a rule-based recovery engine (`front/assets/rulesets/recovery_ruleset.json`, weight `sleep: 0.35`). The following mobile-native features were agreed on to extend it:

1. **Auto-calculated daily sleep hours from the phone.** Instead of (or in addition to) manual entry, estimate sleep duration using device data (Android Health Connect and/or on-device usage signals). *Out of MVP scope per §5 unless a wearable/Health Connect data source exists — see feasibility notes below.*
2. **Ask the user their desired wake-up time** (onboarding/profile setting).
3. **Recommend a bedtime** computed from `target_sleep_hours` (already stored) + desired wake time + a sleep-onset buffer.
4. **Use device permissions to set two alarms** — one to start the wind-down routine before bed, one to wake up — reusing the OS alarm/notification system rather than a custom in-app clock.
5. **Switch the phone into a sleep/night mode** driven by finding 2.1 (regularity — activate consistently at the recommended bedtime) and finding 2.2 (blue light — reduce blue-light emission / suggest Do Not Disturb around bedtime).
6. **Add a daily check-in question: "Did you get sunlight today?"** — directly operationalizes the morning/daytime light finding (§2.2).
7. **Movement/sedentary reminders are explicitly out of scope for the Sleep module** — they belong to the Exercise module and are not covered by this plan.

---

## 4. Platform feasibility constraints (must inform the plan)

These are hard OS-level constraints, not implementation preferences — they determine what "alarm" and "night mode" can actually mean in an Expo/React Native app:

- **The existing implementation plan already scopes the MVP to Android-only** (`planing/implementation-plan.md` §1: "No photo nutrition, wearables, iOS publish, or payments in MVP"). This significantly simplifies feasibility, since the hardest constraints below are iOS-specific.
- **Alarms:**
  - Android exposes `AlarmClock.ACTION_SET_ALARM`, an intent that opens the system Clock app pre-filled with a time; the user must confirm/save it there — it cannot be created silently in the background. Reachable from Expo via `expo-intent-launcher` (already compatible with the project's custom dev client, since Expo Go does not support it).
  - iOS has **no public API** to programmatically create alarms in the Clock app. Any iOS build must fall back to a local notification styled as a reminder.
  - A cross-platform fallback that works today without new native modules: schedule high-priority local notifications via `expo-notifications` (already integrated for push) as "bedtime" and "wake" reminders.
- **Night/sleep mode:**
  - True Do-Not-Disturb toggling on Android requires the user to manually grant Notification Policy Access (`ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS`); it cannot be silently enabled and needs a small native module (not in Expo's managed API surface as of SDK 57).
  - iOS Focus modes have no third-party control API at all — only Health/Screen Time-adjacent system apps can influence them, and Shortcuts personal automations (user-configured, not app-triggered) are the only workaround.
  - What is fully within the app's control on both platforms: an **in-app night mode** (warm color theme, dimmed UI, reduced haptics/sound) that activates automatically near the recommended bedtime. This should be the default deliverable; OS-level DND control is a stretch goal gated on Android-only distribution.
- **Auto-calculated sleep hours:**
  - Without a wearable or a sleep-tracking app already writing to Android Health Connect, there is no reliable on-device signal for "hours asleep." Screen-on/off or motion-based inference is possible but low-accuracy and privacy-sensitive (usage-access permission).
  - Recommended approach: treat Health Connect as an optional data source (best-effort, only present for users with a wearable/Fitbit/Pixel Watch/etc.), and keep manual entry as the reliable default — not a phased replacement.

---

## 5. Next document

See `planing/sleep-module-plan.md` for the phased implementation plan that applies this research to the current `Sleep` module code.
