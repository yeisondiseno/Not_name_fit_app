# Sleep section: UX flow and screen spec

| Field | Value |
|---|---|
| Owner | Agent 09 (UI/UX). Coaching rules, thresholds and copy belong to `training-coach` in [sleep-coaching.md](../.claude/skills/training-planning/references/sleep-coaching.md), which was being written in parallel when this spec was drafted |
| Date | 2026-11-23 · branch `feat/sleep_data` |
| Inputs | [app-flow.md](app-flow.md) §5, §8, §10 · [ui-ux-brief.md](ui-ux-brief.md) · [PRD.md](PRD.md) C8, FR-A11, FR-B16, FR-C02/03/10 · [08 evidence](../investigation/08_sleep_hygiene_recovery_evidence.md) §3, §10, §13, §14 · [ALGORITHM.md](../rulesets/ALGORITHM.md) · `feat/re-desing` Sleep code · `origin/feat/sleep` plan, code and threat model |
| Status | **Implemented (MVP) on `feat/sleep_data`, 2026-11-23.** PO decisions: D1 (7–9 h target, PRD updated), D2 (copy quality too), D5 ("Ritmo de sueño"), D8 (ruleset 1.2.0). See §11 for what shipped and what was deferred |

**What the user asked for, and what this spec delivers honestly:**

- **R1, ask for access to the alarm.** Android lets no app silently create or read the user's alarms. The app opens the system Clock with a daily wake alarm already filled in, and the user saves it there.
- **R2, control bedtime and wake time.** One fixed **wake** time every day, a target of at least 7 h, and a suggested time to be in bed. A wind-down reminder comes before bedtime.
- **R3, monitor sleep cycles.** "Ritmo de sueño" shows how long you slept, when you went to bed and got up, how regular that is, the nights and hours below target, and bedtimes estimated from 90-minute cycles. It never shows sleep stages.
- **R4, review physical wear.** "Desgaste físico" explains the engine's recovery index. It never recomputes the index.

**Formulas** (derived in render, never stored; the coach owns every constant): `bedtime = wake − target − buffer` · `windDownAt = bedtime − lead` (lead 45 min, 30–60) · `inBed = wake − bed` · hours asleep pre-fill = `inBed − buffer` · log date = wake date (day starts 04:00). `buffer` = 30 min by default, adjustable 15–60 in 15-min steps (coach `sleep-coaching.md` §2.2; resolved D13).

---

## 1. Assessment of existing screens

Severity: **C** = breaks an evidence or safety constraint · **H** = breaks a requirement or loses data · **M** = UX or accessibility defect · **L** = polish.

### 1.1 Redesign (`feat/re-desing`)

| # | Where | Issue | Sev | Fix |
|---|---|---|---|---|
| A1 | `SleepSetupBaselineScreen`, `sleepSteps.ts` | The setup sets `targetSleepHours` from the gap between usual bedtime and wake time, which is time in bed, and accepts anything from 3 to 14 h. A 00:30→06:00 habit saves a **5.5 h** target, so the index then scores chronic short sleep as "on target". The onboarding slider (5–10 h) and the API (`ge=3`) allow the same thing | C | Store the target separately, always between 7 and 9 h, and never derive it from habit (S2, D1) |
| A2 | Same | Bedtime and wake time are free-text `HH:MM` fields. Tested: `"10pm"` becomes `NaN`, passes the 3–14 h check and is persisted. `"22.30"` is silently read as 22:18 | H | Use the house `TimeStepper`, which cannot hold a malformed value (§6) |
| A3 | `DEFAULT_SLEEP_HOURS = 8`; SQLite `DEFAULT 8`; `?? 8` in `SleepScreen`, `TodayAccumulatedSection`, `useRecoveryIndex`, `computeScore`, `interpreter.py`, `recompute.py` | The fallback is 8 h, while the server default and 08 §13 #1 say 7.0. A user with no target gets a different index on client and server, and the "Objetivo: 8 h" hint implies everyone needs 8 h (08 §14) | H | Use 7.0 everywhere. The interpreters' fallback needs a ruleset bump (coach §4.2) |
| A4 | `useSyncLifecycle` → `registerPushTokenIfPossible` | `POST_NOTIFICATIONS` is requested with no explanation on every sync: first launch and every return to the app. This uses up the system prompt before any sleep feature asks | H | Ask only from a priming sheet after a user action (§2.3). Remove the call from sync |
| A5 | `SleepScreen`, `SleepLogForm` | Only hours are logged: no bed or wake time, no wake anchor, no suggested bedtime, no reminders. R2 and R3 are not met | H | Log sheet S4 |
| A6 | `SleepSetupBaselineScreen` | Quality is five stacked full-width buttons labelled "1"–"5", with no anchor words, no radio semantics and 3 pre-selected. The house `Slider` (a radiogroup with anchors) already exists | M | Use `Slider` with no default. Drop "usual quality": nothing reads it |
| A7 | Onboarding plus the Sleep-tab setup | Sleep is asked twice, and the second answer overwrites the target. The setup gate blocks the whole tab, and setup is write-once, so the schedule cannot be edited (coach §5) | M | Optional, editable 3-step setup that never gates the tab (§2.2) |
| A8 | `copySleepFromDate` | "Igual que ayer" upserts without asking, so it overwrites today's log. It also copies the subjective **quality** rating | M | Copy only the times, require a quality tap, and mark the night as copied (D2) |
| A9 | `sleep.json` | "Registrar sueño de hoy" is about **last night**. "Hora de acostarte" is ambiguous: in bed, or asleep? | M | "¿Cómo dormiste anoche?", "Hora para estar en la cama" |
| A10 | `TrendMini` | Plots `hours × 10` on a 0–100 scale, so anything over 10 h is clipped. No target line, no text alternative | M | Sleep-window chart with a list alternative (§4.1) |
| A11 | Load and save errors | Load errors are swallowed (`.catch(() => undefined)`). A failed setup save leaves the user stuck with no message. Errors are not announced | L | States table and live regions (§3.9, §6) |

### 1.2 Older attempt (`origin/feat/sleep`)

| # | Issue | Sev | Fix |
|---|---|---|---|
| B1 | The "bedtime alarm" is a real Clock alarm that rings at bedtime. The evidence calls for a quiet wind-down nudge 30–60 min *before* bed (08 §13 #10–11, `Kroese 2014`) | C | Wind-down notification only |
| B2 | When Clock fails, the wake fallback is a daily local **notification**. Its timing is inexact, Do Not Disturb silences it, and the foreground handler has `shouldPlaySound: false`. Users may oversleep believing an alarm is set | C | Never present a notification as a wake alarm. Fall back to manual instructions |
| B3 | The automatic warm "night mode" is framed as protecting sleep, and it keeps people in the app (08 §14) | C | Drop it |
| B4 | The `SET_ALARM` intent has no `EXTRA_DAYS`, so it creates a **one-time** alarm that must be set again every night | H | `EXTRA_DAYS` = all 7 days |
| B5 | Six stacked full-width buttons on one screen. This breaks Hick's law and the one-primary-button rule | M | One primary action per state (S1) |
| B6 | Notification permission is requested without explanation. There is no path for "don't ask again". `Alert.alert` shows raw English errors | M | Priming sheets and translated states |
| B7 | Quality defaults to 3. `Number(hours)` can store `NaN` | M | Steppers, no default |
| B8 | A Do Not Disturb settings link asks for special access, and the benefit is unclear | M | Out of MVP (D9) |
| B9 | The morning log asks "sunlight today?" before the day has happened | L | Deferred. Ask about yesterday morning instead, display-only (08 §13 #9) |

**Keep from `feat/sleep`:** the pure `computeRecommendedBedtime` (buffer as a parameter), intent hour/minute validation, the 120-character alarm-label cap, the Android-only and Expo Go guards, and the threat model's rule that lock-screen text carries no health data.

### 1.3 Engine (escalate, not a UI fix)

`scoreSleep` uses `|hours − target|`, so sleeping *more* than target lowers the score. With a 7 h target, a 9 h recovery night scores 33/100 on duration. This contradicts sleep extension (08 §6.4) and the 9 h target ceiling.

The UI must not compensate. The owner is the ruleset: it needs a semver bump and parity fixtures (TRD §6, coach §5).

---

## 2. End-to-end flow

### 2.1 Overview

```mermaid
graph LR
    OB["Onboarding: usual hours"] --> T0["Sleep tab"]
    T0 --> SU["Schedule setup, optional, 3 steps"]
    SU --> PR["Permission priming: reminder + Clock"]
    PR --> EV["Evening loop"]
    EV --> MO["Morning loop"]
    MO --> TD["Today"]
    MO --> WK["Weekly review"]
    WK --> EV
```

### 2.2 First-run schedule setup

```mermaid
graph TD
    A["Sleep tab, no schedule"] --> B["Card: Set your schedule, 1 min"]
    B --> S1["Step 1: wake time, every day"]
    S1 --> S2["Step 2: target 7 to 9 h + time to be in bed"]
    S2 --> S3["Step 3: wind-down reminder + wake alarm"]
    S3 --> D{"Each option"}
    D -- "Turn on reminder" --> P1["Notification priming, 2.3"]
    D -- "Set alarm in Clock" --> P2["Clock priming, 2.3"]
    D -- "Not now" --> H["Sleep tab: schedule shown, options off"]
    P1 --> H
    P2 --> H
    B -- "Later" --> L["Tab still works: target 7 h, no bedtime shown"]
```

### 2.3 Permission priming (explain before asking)

```mermaid
graph TD
    N0["Tap: turn on reminder"] --> N1{"POST_NOTIFICATIONS"}
    N1 -- granted --> N9["Schedule; snackbar with time"]
    N1 -- "can ask" --> N2["Priming sheet: what, when, once a night, off anytime"]
    N2 -- "Turn on" --> N3["System dialog"]
    N2 -- "Not now" --> N8["Reminder off; no re-ask this session"]
    N3 -- Allow --> N9
    N3 -- "Don't allow" --> N8
    N1 -- "blocked: don't ask again" --> N4["Sheet: off in phone Settings"]
    N4 -- "Open Settings" --> N5["Linking.openSettings"]
    N5 --> N6{"Re-check when app returns to foreground"}
    N6 -- granted --> N9
    N6 -- denied --> N8
    C0["Tap: set alarm in Clock"] --> C1["Sheet: Clock opens at 6:30 every day; tap Save there"]
    C1 -- "Open Clock" --> C2{"SET_ALARM resolves"}
    C2 -- yes --> C3["Clock pre-filled; user saves or cancels"]
    C3 --> C4["On return: Did you save it? Yes / Not yet"]
    C4 -- Yes --> C5["Status: alarm saved, per you"]
    C4 -- "Not yet" --> C6["Status: no alarm; button stays"]
    C2 -- "no handler" --> C7["Manual card: time + repeat every day"]
```

- The app cannot see what the user did in Clock, so the alarm status is self-reported and labelled that way.
- No exact-alarm permission is requested (D4). Do Not Disturb access is never requested (D9).

### 2.4 Evening loop

```mermaid
graph LR
    W["windDownAt: one notification"] --> X{"User"}
    X -- "Snooze 15 min, once" --> W2["Same text, no further snooze"]
    X -- "Reads / ignores" --> Y["Phone down: own if-then plan"]
    X -- "Taps" --> Z["Tonight card: plan + Good night; no feed, no logging"]
    LATE["App opened after bedtime, before 04:00"] --> LB["Calm banner; log prompts hidden"]
```

- **One nudge a night.** The coach (§2.4) asks for an easy snooze, so the notification has one action, "Posponer 15 min", usable once per night.
- **The text repeats the user's own if–then plan** from setup step 3 (`Kroese 2014`): charge the phone outside the bedroom, a warm shower, tomorrow's to-do list (`Scullin 2018`), or the user's own words.

### 2.5 Morning loop (under 30 s including the check-in)

```mermaid
graph LR
    A["Clock alarm: system app"] --> B["Morning reminder: wake + 30 min"]
    B --> C["Today: How did you sleep last night?"]
    C --> D["Log sheet: bed + wake pre-filled, hours derived"]
    D -- "Same as yesterday: times only" --> D
    D --> E["Quality 1-5: one tap"]
    E --> F["Save"]
    F --> G["Check-in sheet opens, FR-C03"]
    G --> H["Today: index + session"]
```

Pre-fill order: today's saved log → yesterday's times (on "Igual que ayer") → the schedule. Pre-filled values carry "Según tu horario. Ajusta si fue distinto." so users log the real night, not the intended one.

### 2.6 Weekly review and referral path

```mermaid
graph TD
    R0["Every 7 days: first open after the morning log"] --> R1{"3 or more nights logged?"}
    R1 -- No --> R2["Card: need 3 nights, you have N"]
    R1 -- Yes --> R3["Week card: average vs target, nights below, regularity, coach line, one suggestion"]
    R3 --> R4{"Quality 2 or less on 3+ nights, two weeks running?"}
    R4 -- Yes --> R5["Sleep-problems card: yes/no items"]
    R5 -- "Insomnia 3+ nights/week for 3+ months" --> R6["Referral: professional or CBT-I; no tips as treatment, no supplements"]
    R5 -- "Loud snoring with pauses, or daytime sleepiness" --> R6
    R5 -- "Low mood or hopelessness" --> R7["Existing safety-guardrail flow, urgent"]
    R5 -- "None" --> R3
```

The footer link "¿Problemas para dormir?" opens R5 at any time. The referral never diagnoses (08 §11, safety-guardrails §8).

---

## 3. Screen-by-screen spec

All screens use house components only: `Card`, `Text`, `Num`, `Button`, `Sheet`, `Slider`, `TimeStepper`, `NumberStepper`, `SegmentedControl`, `SwitchRow`, `BandPill`, `ScreenScroll`, `Stack`.

### S1 · Sleep tab home

- **L1**, one state card with at most one primary button; first match wins: (1) last night not logged, 04:00–17:00 → "¿Cómo dormiste anoche?" [Registrar] · (2) no schedule → "Configura tu horario (1 min)" [Configurar] · (3) from 2 h before the wind-down reminder → "Esta noche: en la cama a las {bedtime}", no button · (4) otherwise → last night's summary.
- **L2:** "Tu horario" card (wake · time to be in bed · reminder status · alarm status; each row edits in place) · "Tu semana" card → S5 · "Desgaste físico" row → S6.
- **L3:** "¿Problemas para dormir?" link → S8.

### S2 · Schedule setup

Three steps with "Paso n de 3" progress and Back on every step. Every value can be edited later from S1 and Profile.

1. **Wake time.** `TimeStepper` in 15-min steps. Default 06:00. Helper: "Todos los días, también el fin de semana." A separate free-day wake time, which the coach allows if the gap is shown, is not in the MVP.
2. **Target.** `NumberStepper` from 7 to 9 h in 0.5 h steps; the "−" button is disabled at 7. Pre-filled with `clamp(usual, 7, 9)`. Shows a live line with the time to be in bed, and a collapsed "Opciones por ciclos (estimación)" (§4.1).
3. **Reminders.** `SwitchRow` "Recordatorio para desconectarte", lead time 30/45/60 (`SegmentedControl`), if–then plan chips, secondary button "Poner alarma en Reloj", primary button "Listo".

### S3 · Priming sheets

| Sheet | Content | Buttons |
|---|---|---|
| Notifications | Two lines: why and when, "Una vez por noche" | [Activar] [Ahora no] |
| Clock | Time and "todos los días · toca Guardar" | [Abrir Reloj] [Ahora no] |
| Blocked | Notifications are off in the phone's Settings | [Abrir Ajustes] |
| Manual | Time and the steps to set the alarm by hand | [Entendido] |

### S4 · Log sheet ("Anoche")

- `TimeStepper` "Me acosté" / "Me levanté" with the derived "≈ {h} h {m} min en cama". `NumberStepper` "Horas dormidas (aprox.)" (0.25 h steps, pre-filled `inBed − buffer`). Quality `Slider` 1–5 with anchors and no default.
- [Igual que ayer] (ghost) copies the times only and marks the night `copied` (coach §2.6). [Guardar] is disabled until quality is chosen.
- Lenient validation: hours outside 3–12 show "¿Seguro? Revisa las horas" but still save. Reopening today's log shows "Editando el registro de hoy"; nothing is silently overwritten.

### S5 and S6

Ritmo de sueño and Desgaste físico are specified in §4.

### S7 · Weekly review card

In S1 and Today level 3, dismissible: average vs target, nights and hours below target, regularity, one coach line, and one suggestion. A schedule-change suggestion has [Aplicar], which opens S2 pre-filled.

### S8 · Sleep-problems sheet

Yes/no items for insomnia and apnea (coach §6 wording, STOP-Bang-style, no score shown), a mood item routed to the safety guardrails, the referral text and "Esto no es un diagnóstico". Links to Spanish digital CBT-I programmes stay pending until reviewed (08 §15).

### 3.9 States

| State | S1 Home | S4 Log | S5 Ritmo | S6 Desgaste |
|---|---|---|---|---|
| No schedule | State card 2; the tab is usable | Times default to 23:00 / 06:00 | "Configura tu horario para ver tu hora sugerida" | Works, because the index does not need a schedule |
| First 3 days | Normal | Normal | Bars for the nights so far, plus "Resumen desde 3 noches (llevas {n})" | The engine's `low_confidence` label "Estimación inicial" |
| Loading | Skeletons shaped like the cards | Spinner on the button; values kept | Skeleton bars | Skeleton rows |
| Offline | Logging, schedule, notifications and the Clock intent all work locally. A banner shows only while sync is pending | Saves locally | Works | Works; coach lines ship in the bundle |
| Error | — | Live-region text "No pudimos guardar. Intenta de nuevo." [Reintentar]; values kept | "No pudimos cargar tus noches" [Reintentar] | Same as S5 |
| Notifications denied | Reminder row reads "Apagado · Activar" and opens S3 | — | — | — |
| No Clock app, or alarm not confirmed | Alarm row reads "Sin alarma · Poner en Reloj", or shows the manual card | — | — | — |
| Night (after bedtime, before 04:00) | Calm banner; log button hidden | Not offered | Works | Works |

### 3.10 i18n keys to add

Keys go in `sleep.json`, es and en in the same PR, using flat keys as the file does today.

```
log.title log.bedtime log.wake log.inBed log.hoursSlept log.hoursHelper log.prefilledHint log.sameAsYesterday
log.copiedTag log.editing log.hoursConfirm log.saveError log.retry
schedule.cardTitle schedule.wake schedule.everyDay schedule.target schedule.inBedBy
setup.step setup.wakeTitle setup.wakeHelper setup.targetTitle setup.targetHelper setup.done setup.later
winddown.title winddown.lead winddown.plan winddown.plan.phoneOut winddown.plan.shower winddown.plan.todo
winddown.plan.other winddown.notifTitle winddown.notifBody winddown.snooze night.banner tonight.card tonight.goodnight
perm.notif.title perm.notif.body perm.notif.allow perm.notif.notNow perm.notif.blocked perm.openSettings
alarm.title alarm.body alarm.open alarm.confirmQ alarm.confirmYes alarm.confirmNo alarm.confirmed alarm.none
alarm.manual alarm.label
cycles.title cycles.subtitle cycles.window cycles.listAlt cycles.average cycles.nightsBelow cycles.hoursBelow
cycles.onTarget cycles.regularity cycles.needNights cycles.noRecord cycles.estimateTitle cycles.estimateOption
cycles.estimateNote
wear.title wear.subtitle wear.factor.sleep wear.factor.load wear.factor.checkin wear.factor.nutrition wear.adds
wear.subtracts wear.neutral wear.missing wear.renormalized wear.contextOnly wear.load.higher wear.load.similar
wear.load.lower
weekly.title weekly.needNights weekly.apply
problems.link problems.q.insomnia problems.q.apnea problems.q.mood problems.referral problems.notDiagnosis
coach.slot.<ruleId>   (copy owner: training-coach)
```

Remove: `setup.bedtime` with its "(HH:MM)", `setup.quality`, `setup.hoursError`, and `baselineHint` ("Objetivo: 8 h").

---

## 4. "Ritmo de sueño" (ciclos) and "Desgaste físico"

### 4.1 Ritmo de sueño (S5)

The coach advises against "ciclos" as the section name (§3); see D5. The header reads "Ritmo de sueño", with the subtitle "Duración, horario y regularidad. No medimos fases del sueño."

| Block | What it shows |
|---|---|
| Sleep window | **Bars:** 7 nights, with 14 behind a toggle. One horizontal bar per night, from in-bed time to wake time, labelled "7 h 40 min". Copied nights carry a "copiado" tag.<br>**Reference lines:** dashed, labelled lines at the wake time and at the time to be in bed.<br>**Missing nights:** the text "Sin registro" plus an icon, never shown as zero. |
| List alternative | "Lun 23 · 22:50 – 6:30 · 7 h 10 min dormidas · calidad 4". This is the default for screen readers; everyone else reaches it with "Ver como lista" |
| Average | "Promedio: 6 h 50 min · tu meta 7 h" |
| Below target | **Rule:** shown from 3 logged nights. Hours below = Σ max(0, target − hours).<br>**Copy:** "{n} de {m} noches bajo tu meta · {h} h por debajo esta semana".<br>**No offsetting:** surplus nights never cancel short ones, because a lie-in does not repay the week (08 §14, coach §4.2). If no night is below target, the copy is "Cumpliste tu meta todas las noches". |
| Regularity | **Rule:** shown from 3 logged nights. A night is on schedule if the wake time is within ±60 min of the wake anchor (coach §2.3).<br>**Copy:** "A tiempo {k} de {n} días", with ✓ / – per day. |
| Cycle estimate | **Visibility:** collapsed by default.<br>**Options:** 5 and 6 cycles. Bedtime = wake − (cycles × 90 min) − buffer, and an option is shown only if cycles × 90 min ≥ target.<br>**Example:** "22:30 · 5 ciclos ≈ 7 h 30".<br>**Tag:** "Estimación", with the coach's note "No es una medición de tu sueño". |

**Deliberately not shown:** stages (REM, deep, light) or a hypnogram; any "sleep score" or efficiency %; streaks or comparisons; a "smart alarm" that wakes you in light sleep (needs stage detection the phone lacks); microphone or accelerometer tracking (`Fino 2020`); snoring recordings.

A future Health Connect import (not in the MVP) brings duration and timing only. Stages, if imported at all, stay in a collapsed panel labelled "Estimación del dispositivo" and never feed the index, the summaries or any advice.

### 4.2 Desgaste físico (S6)

**Entry points:** the Today `RecoveryIndexCard` ("¿Por qué?") and the S1 row.

**Header:** "Desgaste físico". Subtitle: "Cómo se combinan tu sueño, tu entrenamiento y tu check-in hoy."

| Level | What it shows | Source |
|---|---|---|
| L1 | Today's index (`Num`), `BandPill` (icon + label + colour), the engine's sentence and its confidence | The stored `computeScore` output, read-only |
| L2 "Qué pesa hoy" | One row per factor, sorted by how much it moves the index: Sueño 35 % · Carga 30 % · Check-in 25 % · Alimentación 10 %. Each row has a direction word with an arrow ("Suma" ↑ / "Resta" ↓ / "Neutral" →) and the existing `explainScore` reason. A missing factor reads "Sin dato: registra {x}" and "Sin este dato, los demás pesan más" | `score.factors`, `explainScore` |
| L3 Sueño | Last night against the target, with quality. Then nights below target and regularity, tagged "Contexto: aún no cambia tu índice" | Logs; display-only |
| L3 Carga | In words only: "Últimos 3 días frente a tus 7: más alta / similar / más baja". The ratio itself is not shown | Inputs to the load factor |
| L3 Check-in | Energy, mood, soreness and any active pain area, linking to the existing pain flow | Check-in |
| L3 Coach | One line, chosen by rule id using the coach's pattern table (§4.1) | `coach.slot.<ruleId>` |

**Hook contract.** The UI passes these signals to the coach:

```
lastNightHours, target, quality, nightsBelow7d, hoursBelow7d, regularity7d, band, confidence,
loadTrend, chronicShort (FR-B16), copiedNights
```

The coach maps the signals to a rule id and its copy. The UI never decides thresholds.

**Deliberately not shown:** a recomputed or "adjusted" index, or a second fatigue score; injury-risk or "losing your gains" claims (08 §14); an "overtraining" label; HRV; a debt total "to repay"; alarm styling on red (the band stays calm terracotta).

---

## 5. Permission matrix (Android MVP)

| Permission / capability | Why | When asked | Fallback |
|---|---|---|---|
| `com.android.alarm.permission.SET_ALARM` | Needed to open Clock with a repeating wake alarm: `ACTION_SET_ALARM` with `EXTRA_DAYS` set to all 7 days and `EXTRA_SKIP_UI=false` | **Never prompted:** a normal permission, granted at install, with no dialog. The S3 Clock sheet explains the step before Clock opens | No Clock app → manual card. The app never posts a notification as a wake alarm |
| `POST_NOTIFICATIONS` (runtime, Android 13+) | One wind-down reminder a night, plus the existing morning reminder | Only through S3, after the user switches a reminder on. The notification channel must be created first | The row shows "Apagado · Activar". If blocked → open Settings, then re-check when the app returns |
| `SCHEDULE_EXACT_ALARM` | Not needed. A wind-down nudge can be a few minutes late | Not requested (D4) | Default `bestEffort` delivery. Measure the lag in beta |
| `USE_EXACT_ALARM` | — | Never declared. Google Play reserves it for alarm-clock and calendar apps | — |
| Do Not Disturb policy access | — | Not requested (D9) | A tip in the wind-down plan: "Activa No molestar en tu teléfono" |
| Health Connect sleep read | Optional source for duration and timing | Post-MVP, with its own priming sheet | Manual logging stays the default |
| iOS (out of MVP) | — | — | iOS 26 AlarmKit needs `NSAlarmKitUsageDescription` and `requestAuthorization()` |

Lock-screen text never carries health data: no hours, quality or band. The alarm's `EXTRA_MESSAGE` is the fixed translated string `alarm.label` ("Hora de levantarte").

---

## 6. Accessibility (WCAG 2.2 AA)

- **Time entry:** `TimeStepper` in 15-min steps (`accessibilityRole="adjustable"`, swipe actions; fixes A2). Speak times in the active locale via `Intl.DateTimeFormat` ("6:30 a. m."), not "06:30". Pre-fills keep taps low; a native picker can come later (D11).
- **Targets:** ≥ **48 dp** (app-flow §1.1), including stepper −/+, chips and chart rows; ≥ 8 dp apart (2.5.8).
- **Never colour alone:** bands = icon + label + colour; regularity ✓ / –; missing and copied nights in text; factor direction = word + arrow; chart reference lines dashed and labelled.
- **Screen readers:** the index, band and sentence are read as one unit. Every chart has a list alternative. Quality is a `radiogroup` with the anchors "Muy mala"–"Excelente". Status rows announce state ("Recordatorio: apagado"). Errors use `accessibilityLiveRegion="polite"`. Focus moves to the sheet title on open.
- **Text and motion:** layouts hold at 200 % text (cards stack, nothing clipped); times use `Num` (tabular); honour reduce-motion (no animated bars, no celebrations).
- **Night and errors:** the night banner meets AA in dark mode, with no forced warm theme (B3). Error text (3.3.1, 3.3.3) says what happened and how to fix it, and keeps the user's values.

---

## 7. Spanish copy drafts (tú, calm, no fear words)

Coach lines (`coach.slot.*`, bedtime, weekly, short and long nights, naps, referral) come from [sleep-coaching.md §6](../.claude/skills/training-planning/references/sleep-coaching.md). The UI strings are:

| Key | es-CO |
|---|---|
| setup.wakeTitle | ¿A qué hora te quieres levantar? |
| setup.wakeHelper | La misma hora todos los días, también el fin de semana. Es lo que más ordena tu sueño. |
| setup.targetTitle | ¿Cuántas horas quieres dormir? |
| setup.targetHelper | Tu meta parte de 7 h. Si sientes que necesitas más, súbela hasta 9. |
| schedule.inBedBy | Para dormir {{target}} h, la idea es estar en la cama a las {{time}}. |
| perm.notif.body | Te avisamos {{lead}} min antes de tu hora de dormir para que sueltes el celular. Una vez por noche; lo apagas cuando quieras. |
| perm.notif.blocked | Los recordatorios están apagados en los ajustes del teléfono. Puedes activarlos allí. |
| alarm.title | ¿Ponemos tu alarma en Reloj? |
| alarm.body | Abriremos tu app Reloj con una alarma a las {{time}} todos los días. Revísala y toca Guardar. |
| alarm.confirmQ | ¿Guardaste la alarma en Reloj? |
| alarm.manual | Abre tu app de reloj y crea una alarma a las {{time}} que se repita todos los días. |
| winddown.notifTitle | Empieza a desconectarte |
| winddown.notifBody | Tu plan para esta noche: {{plan}}. |
| winddown.snooze | Posponer 15 min |
| night.banner | Ya es tu hora de dormir. Lo que falte, mañana lo vemos. |
| log.title | ¿Cómo dormiste anoche? |
| log.prefilledHint | Según tu horario. Ajusta si fue distinto. |
| cycles.subtitle | Duración, horario y regularidad. No medimos fases del sueño. |
| cycles.hoursBelow | {{n}} de {{m}} noches bajo tu meta · {{h}} por debajo esta semana. |
| cycles.estimateNote | Estimación con ciclos promedio de 90 minutos. No es una medición de tu sueño. |
| wear.subtitle | Cómo se combinan tu sueño, tu entrenamiento y tu check-in hoy. |
| wear.contextOnly | Contexto: esto aún no cambia tu índice. |
| problems.notDiagnosis | Esto no es un diagnóstico. |

---

## 8. Acceptance criteria

| Req | Criteria |
|---|---|
| R1 Alarm | The S3 sheet always comes before any system UI. The intent opens Clock pre-filled with the wake time, repeating Monday to Sunday, labelled `alarm.label`. The user confirms on return, and the status is shown as self-reported. With no Clock handler, the manual card appears. No code path schedules a notification as a wake alarm. No exact-alarm permission is declared |
| R2 Bedtime / wake | Wake time and target are set only with steppers. The target cannot be saved outside 7–9 h in setup, Profile or the API. The time to be in bed = wake − target − buffer, computed in render, and matches the fixtures for `computeRecommendedBedtime`. One wind-down notification fires per night, with at most one snooze and no health data. `POST_NOTIFICATIONS` is never requested outside S3 |
| R3 Ritmo | Bed and wake times are logged every night. A pre-filled night saves in ≤ 10 s in QA, and the full morning loop takes < 30 s. Summaries appear from 3 nights, using logged nights only. Surplus nights never offset short ones. Cycle options are never shorter than the target and always carry "Estimación". No stage, score or efficiency figure appears anywhere |
| R4 Desgaste | The index, band and factors on S6 equal the stored engine output for that date (snapshot test). No component recomputes the score. Display-only lines carry `wear.contextOnly`. Coach copy is rendered only from `coach.slot.*` |
| Cross-cutting | One fallback of 7.0 on client and server. es and en complete. TalkBack passes on S1–S8. All targets ≥ 48 dp. The S8 referral never mentions melatonin or supplements |

---

## 9. Open decisions for the product owner

| # | Decision | Recommendation |
|---|---|---|
| D1 | PRD C8 sets the baseline to the *usual* hours (5–10). The evidence and the coach (§2.1) set the target ≥ 7 h | Store both: `usual_sleep_hours` as habit and coach context, and `target_sleep_hours = clamp(usual, 7, 9)`, editable. This moves scores for users who sleep < 7 h, so it needs fixtures and a backfill decision (coach §4.2) · **Resolved 2026-11-23:** PRD updated (FR-A23); target clamped to 7–9 h and backfilled in `0014`. |
| D2 | Should "Igual que ayer" stay a one-tap copy that includes quality (FR-C10)? | Copy the times only, require the quality tap, and mark the night as copied. It still fits within 30 s · **Resolved 2026-11-23 (PO): copy quality too.** No `copied` flag yet. |
| D4 | Exact delivery for the wind-down reminder | No `SCHEDULE_EXACT_ALARM` in the MVP. Measure lag in beta, and add an opt-in only if the median lag is > 10 min |
| D5 | Section name: "Ciclos" (the user's word) or the coach's "Ritmo de sueño" / "Horario y regularidad" | "Ritmo de sueño", with "ciclos" only inside the labelled estimate. Also consider the coach's "ocultar datos" option for users who feel tracking anxiety · **Resolved 2026-11-23:** "Ritmo de sueño". |
| D7 | Where "Desgaste físico" lives | One screen, entered from the Today index card and from the Sleep tab. No fifth tab |
| D8 | The `abs()` penalty for oversleeping and the 8 h fallback in the interpreters | Escalate to the ruleset owner (semver bump plus fixtures). Keep the summaries display-only until they are validated (08 §15) · **Resolved 2026-11-23:** ruleset 1.2.0 (`penalize_surplus: false`, 7 h fallback) with fixtures. |
| D9 | Do Not Disturb control and night mode | Drop both from the MVP; a copy tip replaces them |
| D10 | When to ask the insomnia and apnea screening items | Trigger on signals (quality ≤ 2 on 3+ nights, two weeks running) and keep a footer link that is always available. No recurring questionnaire |
| D11 | A native time picker in addition to `TimeStepper` | Not now: it would add a dependency. Revisit if QA finds too many taps |
| D12 | Default time of the morning reminder | Wake time + 30 min, editable |
| D13 | ~~Onset buffer: 15 or 30 min~~ **Resolved** | Coach-owned constant: 30 min default, 15–60 in 15-min steps (`Ohayon 2017`: normal latency plus brief waking; 15 min would leave most good sleepers short of 7 h). It also drives the hours-asleep pre-fill |
| D14 | ~~Alarm direction~~ **Resolved** | Coach §2.5 "Wake alarm" reworded: the app opens Clock pre-filled and repeating daily, the user saves it there, and alarm status is labelled self-reported. The app reads no alarms. Reading the next alarm (`AlarmManager.getNextAlarmClock()`) stays a labelled future spike |

The wind-down lead time (45 min) and the regularity window (±60 min) were settled by the coach and are no longer open.

**Schema dependencies** (owners: Agents 13/14 and the TRD): `sleep_logs` gains `bed_time`, `wake_time` and `copied` (nullable, backward compatible). Profile gains `wake_time`, `wind_down_enabled`, `wind_down_lead_min` and `wind_down_plan`, makes the sleep setup editable, and drops `sleep_quality_baseline`. `wake_alarm_status` is local only.

---

## 10. Platform verification

| Claim | Status |
|---|---|
| `ACTION_SET_ALARM` supports `EXTRA_HOUR`, `EXTRA_MINUTES`, `EXTRA_DAYS` (repeat days), `EXTRA_MESSAGE` and `EXTRA_SKIP_UI` (default false) | Verified (AlarmClock reference) |
| The caller needs `com.android.alarm.permission.SET_ALARM`, a normal permission | Verified (reference, old `app.json`) |
| On Android 14, `SCHEDULE_EXACT_ALARM` is denied by default for new installs targeting 13+. `USE_EXACT_ALARM` is only for alarm-clock and calendar apps. Inexact alarms fire within about 1 h | Verified (Android 14 changes page) |
| `POST_NOTIFICATIONS` is a runtime permission on 13+. An app targeting 33+ controls when the prompt appears | Verified (notification-permission page) |
| expo-notifications: no prompt until a channel exists; `get/requestExactAlarmPermissionsAsync` exist; `bestEffort` delivery is the default | Verified on the **latest** Expo docs. **To verify** on SDK 57 |
| iOS 26 AlarmKit lets third-party apps schedule alarms after authorization | Verified (Apple docs, WWDC25). **To verify:** whether an Expo module exists |
| Samsung, Xiaomi/HyperOS and Motorola Clock apps honour `EXTRA_DAYS` and `EXTRA_MESSAGE` | **To verify** on devices |
| Android 11+ package visibility: a `<queries>` entry may be needed to check that `SET_ALARM` resolves | **To verify** |
| expo `canAskAgain` after "don't ask again" on Android 13+ | **To verify** |
| `AlarmManager.getNextAlarmClock()`, which would let the app confirm the alarm without asking (D14) | **To verify** |
| `Intl` 12 h vs 24 h for `es-CO` on Hermes, and the device's 24 h setting | **To verify** |
| The build's target SDK (assumed ≥ 35) | **To verify** in the Expo config |
| Health Connect sleep permission and data shape | **To verify** (post-MVP) |

**Sources:** [Android AlarmClock](https://developer.android.com/reference/android/provider/AlarmClock) · [Android 14 exact alarms](https://developer.android.com/about/versions/14/changes/schedule-exact-alarms) · [Android notification permission](https://developer.android.com/develop/ui/views/notifications/notification-permission) · [Expo Notifications](https://docs.expo.dev/versions/latest/sdk/notifications/) · [expo PR #28830](https://www.Github.com/expo/expo/pull/28830) · [Apple AlarmKit](https://developer.apple.com/documentation/alarmkit/scheduling-an-alarm-with-alarmkit.md) · [WWDC25 session 230](https://developer.apple.com/wwdc25/230)

---

## 11. Implementation status (2026-11-23)

**Shipped:**

- **Index (D8):** ruleset 1.2.0 with `penalize_surplus: false`, and a 7 h fallback in both interpreters and `recompute.py`. The server activates the bundled version at startup. Parity fixtures cover a surplus night and a missing baseline.
- **Target (D1):** target clamped to 7–9 h everywhere: client writes, setup API (rejects values outside 7–9 with 422), profile API (clamps) and migration `0014`, which also clamps existing values. The setup is editable and returns `wake_time` and `target_sleep_hours`.
- **Nightly log:** `sleep_logs.bed_time` and `wake_time` added on the server (`0014`) and the client (v13). They sync both ways and malformed times get a 422. The log sheet uses `TimeStepper` and `NumberStepper` and is pre-filled from the schedule.
- **"Igual que ayer" (D2):** copies times, hours and quality.
- **S1, the Sleep tab:**
  - The schedule card shows wake time, the time to be in bed and the last coffee.
  - The wind-down reminder (30/45/60 min) has explain-first priming and a blocked-to-Settings path.
  - The wake alarm opens Clock (`expo-intent-launcher`), asks for confirmation on return, and falls back to a manual card.
  - "Ritmo de sueño" (D5) shows the 7-night list, summaries from 3 nights, regularity and a labelled cycle estimate.
  - "Desgaste físico" is a sheet: the engine's index, factor directions, display-only sleep context and one coach line. The coach line comes from `wearPattern`, which maps to the §4.1 pattern table.
  - A static referral sheet.

**Deferred** (each is a follow-up; nothing here contradicts the evidence):

- **Clock repeat:** `EXTRA_DAYS` is not sent, because intent-launcher cannot pass an `ArrayList<Integer>`. The sheet tells the user to turn on "Repetir". Fixing this needs a small native module.
- **Setup:** it is a single screen, not three steps. The first-run gate is kept behind `v3_sleep_setup`. The lead and plan chips, the snooze and the night banner are not built.
- **Week view:** the bar chart is not built; the list is the only view, which was already the screen-reader default. The weekly review card (S7) is not built either.
- **Screening:** the signal-triggered screening items (S8, D10) are not built.
- **Entry points:** there is no "¿Por qué?" link from the Today index card to "Desgaste físico" yet.
- **A4:** `useSyncLifecycle` still requests push permission on sync. Changing it touches the check-in reminders and needs its own decision.
- **Buffer:** the onset buffer is fixed at 30 min, with no user setting yet.

