# Sleep Module Plan — Bedtime Scheduling, Alarms, Night Mode & Sunlight Check-in

**Extends the existing `Sleep` module (offline-first logging + recovery index) with mobile-native sleep-hygiene features**

| Field | Value |
| --- | --- |
| **Product** | Not_name_fit_app — Sleep module extension |
| **Date** | August 11, 2026 |
| **Based on** | `investigation/03_sleep_hygiene_research.md`, `planing/implementation-plan.md`, `planing/TRD.md`, `planing/back-schema.md` |
| **Scope** | Modifies the existing `Sleep` pillar only. Movement/sedentary reminders are explicitly out of scope (belong to Exercise module). |
| **Platform** | Android-only, consistent with the existing MVP scope (`implementation-plan.md` §1) |
| **Repo status** | Sleep module already implemented: `front/app/sleep/SleepScreen.tsx`, `front/src/ui/SleepLogForm.tsx`, `front/src/repositories/sleepRepository.ts`, `back/app/db/models.py::SleepLog`, `front/assets/rulesets/recovery_ruleset.json` |

> **Document objective:** dictate the dependency-ordered steps to add (1) a recommended bedtime derived from a desired wake time, (2) device alarms for bedtime and wake-up, (3) an in-app night mode tied to the recommended bedtime, and (4) a daily sunlight check-in — without breaking the existing recovery-index parity contract.

---

## 1. Guiding constraints

| Constraint | Source | Rule |
| --- | --- | --- |
| Android-only, no new native modules that block Expo Go's *other* screens | `implementation-plan.md` §1 | Alarm/DND features route through `expo-intent-launcher` + a custom dev client build; degrade gracefully (button hidden or notification-only) when unavailable |
| No silent OS-level control | §4 of the research doc | Alarms open the system Clock app for user confirmation; DND requires explicit user-granted permission; never claim to set an alarm without user confirmation |
| Ruleset versioning | `TRD.md` §6, `implementation-plan.md` §1 | Any new factor or input to `recovery_ruleset.json` bumps `version` (semver) and adds fixtures before merge |
| Server is source of truth | `implementation-plan.md` §1 | New profile fields (`desired_wake_time`, `recommended_bedtime`) sync through the existing profile/notification-preferences sync path, not a bespoke channel |
| i18n day 1 | `implementation-plan.md` §1 | Every new string ships in `front/src/i18n/locales/{es,en}/sleep.json` in the same change |
| Movement reminders out of scope | `investigation/03_sleep_hygiene_research.md` §3.7 | Do not add sedentary-break logic here; file a note for the Exercise module instead |

---

## 2. Dependency overview

```mermaid
graph TD
    A[Step group A — Data model: wake time, bedtime, sunlight]
    B[Step group B — Bedtime recommendation]
    C[Step group C — Device alarms]
    D[Step group D — In-app night mode]
    E[Step group E — Sunlight daily check-in]
    F[Step group F — Auto-calculated sleep hours, best-effort]

    A --> B --> C
    B --> D
    A --> E
    A --> F
```

**Critical path:** A → B → C.
**Parallelizable after A:** D (once B lands) and E can proceed independently of C.
**F is a separately gated, best-effort track** (see §7) — do not block the rest of the plan on it.

---

## 3. Step group A — Data model: wake time, bedtime, sunlight

| Step | Task | Deliverable | Depends on |
| --- | --- | --- | --- |
| A1 | Add `desired_wake_time` to `UserProfile` | `back/app/db/models.py`: `desired_wake_time: Mapped[time | None]` on `UserProfile`; Alembic migration in `back/alembic/versions/` | — |
| A2 | Mirror field on the client | `front/src/domain/types.ts`: add `desiredWakeTime: string | null` to `LocalUser`; `front/src/repositories/userRepository.ts`: read/write mapping (`desired_wake_time` column, local SQLite) | A1 |
| A3 | Add `saw_sunlight` to `SleepLog` | `back/app/db/models.py`: `saw_sunlight: Mapped[bool | None]` on `SleepLog`; migration; keep `hours`/`quality` untouched for backward compatibility | — |
| A4 | Mirror sunlight field on the client | `front/src/domain/types.ts::SleepLog` gets `sawSunlight: boolean | null`; `sleepRepository.ts`: extend `sleep_logs` local table + `upsertSleepLog` signature; `mapRow` | A3 |
| A5 | Onboarding question for wake time | New step in `front/app/onboarding/OnboardingStepsScreen.tsx` asking desired wake-up time; also editable later from Profile | A2 |
| A6 | Sync contract update | `front/src/sync/*` and backend `logs`/profile sync payloads include the two new fields; bump sync schema version per existing sync-versioning convention in `back-schema.md` | A1–A4 |

**Exit gate:** new fields round-trip through local SQLite ⇄ backend sync without touching existing `hours`/`quality`/recovery fields.

---

## 4. Step group B — Bedtime recommendation

| Step | Task | Deliverable | Depends on |
| --- | --- | --- | --- |
| B1 | Recommendation function | `front/src/domain/sleepSchedule.ts` (new): `computeRecommendedBedtime(wakeTime, targetSleepHours, onsetBufferMin = 15)` — pure function, unit-testable | A |
| B2 | Surface recommendation in UI | `SleepScreen.tsx`: show recommended bedtime alongside the existing `baselineHint` (reuse the `Card`/`Text muted` pattern already used for the trend) | B1 |
| B3 | i18n strings | `front/src/i18n/locales/{es,en}/sleep.json`: `recommendedBedtimeHint` key | B2 |
| B4 | Recompute on change | Recalculate whenever `desiredWakeTime` or `targetSleepHours` changes (Profile edit or onboarding) — derived value in render, no `useEffect` sync per `.claude/rules/code-patterns.md` state-management rule | B1, A5 |

**Exit gate:** changing wake time or target sleep hours in Profile immediately reflects a new recommended bedtime on the Sleep screen, with no extra local storage of the derived value (compute-on-render).

---

## 5. Step group C — Device alarms (bedtime + wake)

| Step | Task | Deliverable | Depends on |
| --- | --- | --- | --- |
| C1 | Add `expo-intent-launcher` | `front/package.json` dependency; requires custom dev client rebuild (already used for `expo-notifications`) | — |
| C2 | Alarm helper module | `front/src/notifications/alarms.ts` (new): `openSetAlarmIntent(hour, minute, label)` wrapping `AlarmClock.ACTION_SET_ALARM` via `IntentLauncher.startActivityAsync`; Android-only guard mirroring the `isExpoGo` pattern in `push.ts` | C1 |
| C3 | Two buttons in `SleepScreen` | "Set bedtime alarm" (uses B1 output) and "Set wake alarm" (uses `desiredWakeTime`) — reuse existing `Button` component, `Sheet` pattern already in the screen | C2, B1, A2 |
| C4 | Fallback notification reminder | If `expo-intent-launcher` is unavailable (non-Android or old client), fall back to a local `expo-notifications` reminder at the same times, reusing the scheduling pattern from `back/app/modules/notifications/*` (`_next_local_reminder`) extended with `bedtime_reminder_time` / `wake_reminder_time` on `NotificationPreferences` | C2, B |
| C5 | Backend notification-prefs fields | `back/app/db/models.py::NotificationPreferences`: add `bedtime_reminder_enabled`, `bedtime_reminder_time`, `wake_reminder_enabled`, `wake_reminder_time`; migration; extend the scheduler in `back/app/modules/notifications/` following the existing `schedule_checkin_reminder` pattern | A6 |
| C6 | i18n + copy | New strings for both buttons and the fallback notification body, `es`/`en` | C3, C4 |

**Exit gate:** tapping "Set bedtime alarm" / "Set wake alarm" opens the Android Clock app pre-filled with the correct time (manual confirmation by design — never silent); when the intent path is unavailable, the user still gets a local notification at the same time.

---

## 6. Step group D — In-app night mode

| Step | Task | Deliverable | Depends on |
| --- | --- | --- | --- |
| D1 | Night-mode theme tokens | Extend `front/src/ui/theme/ThemeProvider` with a `night` variant (warm palette, reduced blue) alongside existing `system/light/dark`; matches `themeOverride` field already on `LocalUser` | B |
| D2 | Auto-activation window | Derived value (no `useEffect` polling loop beyond a single interval timer for clock-crossing, justified as external-system sync per code-patterns.md): active from `recommendedBedtime − 30min` to `desiredWakeTime` | D1, B1 |
| D3 | Manual override | Toggle in Profile to disable auto night mode, stored as `nightModeEnabled` on `NotificationPreferences`/local user prefs | D1 |
| D4 | Stretch: Android DND deep link | Button that deep-links to `ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS` with an explanatory sheet ("grant this so we can silence notifications during your wind-down"); do **not** attempt to toggle DND without this explicit, user-granted permission | C2 (reuses intent-launcher plumbing) |

**Exit gate:** UI visibly switches to the warm/dimmed palette inside the bedtime window without any additional local storage writes; D4 ships only if permission UX is validated manually on-device (per `code-patterns.md`, UI changes must be exercised in a real client before marking done).

---

## 7. Step group E — Sunlight daily check-in

| Step | Task | Deliverable | Depends on |
| --- | --- | --- | --- |
| E1 | Extend `SleepLogForm` | Add a boolean toggle "Did you get sunlight today?" next to the existing hours/quality fields, using the same `Slider`/field pattern already in the form | A4 |
| E2 | Persist through `sleepRepository` | `upsertSleepLog` accepts and stores `sawSunlight`; `copySleepFromDate` copies it too | A4, E1 |
| E3 | i18n | `sunlightQuestion` key, `es`/`en` | E1 |
| E4 | Optional: feed the recovery ruleset | Decision point — either (a) keep `saw_sunlight` as a display-only signal on the trend card, or (b) add it as a minor modifier inside the existing `sleep` factor in `recovery_ruleset.json` (bump `version`, add fixtures per `TRD.md` §6). **Default: (a) for this plan** — ruleset changes need their own calibration pass and are not required to deliver the user-facing check-in | E2 |

**Exit gate:** the sunlight answer is logged per day, visible in history, without altering the recovery score unless E4(b) is explicitly chosen and the parity tests are updated.

---

## 8. Step group F — Auto-calculated sleep hours (best-effort, separately gated)

This track is intentionally decoupled from A–E because its feasibility depends on device ecosystem, not just app code (see `investigation/03_sleep_hygiene_research.md` §4).

| Step | Task | Deliverable | Depends on |
| --- | --- | --- | --- |
| F1 | Spike: Health Connect availability | Time-boxed investigation of `react-native-health-connect` reading sleep sessions on a real Android device with and without a wearable; document accuracy/availability findings | — |
| F2 | Decision gate | If F1 shows reliable data only when a wearable/companion app is present, ship as an **optional** data source, not a replacement for manual entry — surface an "auto-filled from Health Connect, edit if needed" state in `SleepLogForm`, defaulting to manual entry when no data is available | F1 |
| F3 | Implementation (only if F2 approves) | `front/src/repositories/healthConnectRepository.ts` (new); wire into `SleepScreen`'s initial load, pre-filling `hours` before the user opens the log sheet | F2 |

**Exit gate:** F1's findings alone are a valid deliverable even if F3 is deferred — do not commit to auto-calculated hours before the spike confirms it is reliable enough to show without misleading the recovery score.

---

## 9. Out of scope for this plan

- **Movement/sedentary-break reminders** — belongs to the Exercise module per `investigation/03_sleep_hygiene_research.md` §3.7; not implemented here.
- **iOS alarm/DND control** — not technically possible via public APIs; no work item exists for it beyond the notification fallback already covered in C4.
- **CBT-I content / Coach-delivered sleep education** — separate initiative for `CoachScreen`, not part of this module's data/permissions work.

---

## 10. Suggested sequencing summary

1. **A** (data model) — foundation, must land first.
2. **B** (bedtime recommendation) — pure client-side logic, quick win after A.
3. **C** (alarms) and **D** (night mode) — can run in parallel once B lands.
4. **E** (sunlight check-in) — can run in parallel with B/C/D, only depends on A.
5. **F** (auto sleep hours) — spike first (F1), implement only if the decision gate (F2) passes; never blocks 1–4.
