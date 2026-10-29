# Accessibility review — Slice B Training UI (Agent 15)

```
Conformance target: WCAG 2.2 Level AA
Supporting: WAI-ARIA 1.2 / APG mapped to React Native
  (accessibilityRole, accessibilityLabel, accessibilityHint,
   accessibilityState, accessibilityLiveRegion, accessibilityViewIsModal)
Legal context: none stated (not EN 301 549 / Section 508 / EAA / ADA contract)
Scope: Slice B Expo React Native Training UI only
  Paths: front/app/training/*, front/src/navigation/TrainingStack.tsx,
         MainTabs Exercise tab when slice_b_guided_plan
  Surfaces: Training home, session 3-tap log (outcome → RPE → save),
            skip/replace/move sheets, band adjustment copy + Why?,
            week list + status, plan/deload, history, log-another,
            es-CO and en strings
  Shared widgets touched only where Slice B uses them:
            Button, TextField, SegmentedControl, Slider, BandPill,
            Sheet, ListRow, WorkoutLogForm
Out of scope: Slice A onboarding re-audit (A11Y-001…005 stay closed unless
  a Training screen reintroduced them — it did, via shared widgets; those
  were patched in place, not reopened as Slice A IDs)
Platform: React Native / Expo — not web DOM
Date / version: 2026-10-29
Method: static source audit + WCAG 2.x contrast from theme tokens
  (front/src/ui/theme/colors.ts). No TalkBack / VoiceOver device pass,
  no axe-core (not applicable to RN screens).
```

**Verdict: PASS-WITH-MODERATE.** All Critical and Serious Slice B findings are closed in source after in-place patches of the same class as Slice A (unique names, 3:1 non-text contrast, 48 dp targets, labels, live regions). Remaining Moderate / Low items do not block Slice B ship from an Agent 15 AA gate. This is an audit opinion, not a legal certificate. Device TalkBack / VoiceOver confirmation is still outstanding (does not reopen the code gate).

---

## 1. Ship gate

| Gate | Result |
| ---- | ------ |
| Slice B Training UI AA (Critical / Serious) | **PASS-WITH-MODERATE** |
| Block release on Critical / Serious | **NO — unblocked** |
| Device SR sign-off | Not run (recommended before store, not a code-gate fail) |
| Slice A A11Y-001…005 | **Not reopened** (shared widgets that Training reused were patched under B-IDs) |

### Issue count by severity (after patches)

| Severity | Open | Closed this pass | Ship impact |
| -------- | ---: | ---------------: | ----------- |
| Critical | 0 | 0 | — |
| Serious | 0 | 5 (A11Y-B-001…005) | — |
| Moderate | 3 | 12 (A11Y-B-006…017) | Do not block |
| Low | 3 | 0 | Do not block |
| **Open total** | **6** | | |

Open Moderate: A11Y-013 residual (focus ring / keyboard insets), A11Y-B-018 (session RPE anchors), A11Y-B-019 (duration field keyboard insets — same residual as 013). Open Low: A11Y-B-020, A11Y-B-021, A11Y-B-022.

---

## 2. What meets AA (post-patch)

- **Tab label:** `slice_b_guided_plan` on → `training:title` (“Training” / “Entreno”), not the old Exercise label.
- **Stack titles:** localized `title` per Training route; Session screen `setOptions` to the session name (no empty native title).
- **Band:** `BandPill` is color + icon + localized action label (`today:band_green|yellow|red` = Push/Moderate/Rest, not hue names). Grouped as one AT node.
- **Adjustment copy:** text describes the change (sets, RIR, minutes). Yellow copy no longer says “yellow” / “amarillo”. Why? sheet has a header, close control, and body that is not a diagnosis.
- **3-tap log:** outcome radiogroup named; radios named; skip warns it saves immediately; RPE radios 48 dp with `borderStrong` idle and `primaryOnSurface` selected ring; Save stays in the AT tree with a hint until RPE is set.
- **Exercise details:** each Load / Reps / RIR name includes the exercise name (en and es-CO).
- **Week status:** text “Logged / Pending / Unlogged” (and weekday + minutes). No color-only dots in this slice (PRD “session dots” are not built; text status still meets 1.4.1).
- **Deload / recovery:** `deloadWeek` / recovery session name + copy are text, not color.
- **Empty states:** rest day, light/limited, no plan, empty history — all have readable copy in both locales.
- **Sheets:** Why? and “you also had {name} today” have titles, close, and distinct actions (move / replace / keep).
- **1.4.3 body text:** foreground vs bg 16.4:1; muted 6.63:1; band pill text vs fill ≥ 4.5:1.
- **1.4.11:** idle fields/controls `borderStrong`; selected rings `primaryOnSurface` vs surface ≥ 3:1 (light 5.99:1, dark 9.42:1).
- **2.5.7 / 2.5.8:** no drag-only logging; RPE is discrete radios; targets 48 dp (`layout.touchTarget`). NumberStepper is **not used** on Training screens (duration/load/reps/RIR are `TextField`).
- **4.1.3:** skip/save success goes through `useLogAction` → Snackbar polite live region; duration errors are polite on `TextField`.

---

## 3. Findings (post-patch status)

### Serious — closed this pass

| ID | Sev | WCAG | Location | Issue | Fix applied |
| -- | --- | ---- | -------- | ----- | ----------- |
| **A11Y-B-001** | Serious | 2.4.6 / 4.1.2 | `TrainingWeekScreen`, `TrainingHomeScreen` missed cards | “Open session” / “Skip” repeated on every row | `accessibilityLabel` includes session name; visible label unchanged |
| **A11Y-B-002** | Serious | 2.4.6 / 3.3.2 / 4.1.2 | `SessionExerciseDetails.tsx` | Load / Reps / RIR unlabeled as “Load (kg)” on every exercise | `accessibilityLabel={`${name}, ${field}`}` |
| **A11Y-B-003** | Serious | 1.4.11 / 3.3.2 / 4.1.2 | `TextField.tsx` | Idle border `#E6E0D8` vs card **1.31:1**; input had no accessible name | `borderStrong`; `accessibilityLabel`; visible legend hidden from AT; error as hint + polite live |
| **A11Y-B-004** | Serious | 1.4.11 | `Slider.tsx` selected step | Light `primary` fill vs card **2.20:1** | 2 px `primaryOnSurface` ring (same pair as A11Y-003); child `Text` hidden |
| **A11Y-B-005** | Serious | 3.2.2 | Session skip radio; home/week Skip | Selecting skip saves and leaves the screen with no prior warning | `skipHint` on the skip radio and Skip buttons (en/es-CO) |

### Moderate — closed this pass

| ID | WCAG | Location | Issue | Fix applied |
| -- | ---- | -------- | ----- | ----------- |
| **A11Y-B-006** | 2.4.2 | `SessionScreen` + `TrainingStack` | Native title was generic “Today” / “Hoy” | `navigation.setOptions({ title: session name })` |
| **A11Y-B-007** | 1.3.1 / 4.1.2 / 2.5.8 brand | `SegmentedControl.tsx` | Unnamed group; radios relied on descendant text; horizontal minHeight 40 | `label` on radiogroup; radio `accessibilityLabel`; 48 dp; selected 2 px `primaryOnSurface` |
| **A11Y-B-008** | 4.1.2 / 1.4.1 | `BandPill.tsx` | Label not grouped; children could duplicate | `accessible` + `role="text"` + hide descendants |
| **A11Y-B-009** | 2.4.3 / 3.3.2 | Session Save; `WorkoutLogForm` Log | Disabled CTA dropped from AT tree | `keepAccessible` + `saveHint` / `logHint` |
| **A11Y-B-010** | 1.4.1 | `training.adjust.yellow` en/es | Copy said “yellow” / “amarillo” while the pill says Moderate / Moderado | “moderate recovery” / “recuperación moderada” |
| **A11Y-B-011** | 3.1.2 / 1.3.1 | `TrainingHistoryScreen` | Raw `done\|adjusted\|skipped\|replaced` in es-CO | Localized `outcome*` keys including `outcomeReplaced` |
| **A11Y-B-012** | 1.3.1 | Training screens | `h2`/`h3` without `accessibilityRole="header"` | Header role on page and section titles |
| **A11Y-B-013** | 1.3.1 | `Sheet.tsx` | Title not a header; handle could be noise | Header role; handle `accessible={false}`; `accessibilityViewIsModal` |
| **A11Y-B-014** | 4.1.2 | `Button.tsx`, `ListRow.tsx` | Named Pressable still exposed child text (Slice A A11Y-009 class, reintroduced by Training) | Child `Text` / spinner `accessible={false}` |
| **A11Y-B-015** | 2.4.6 | Why? buttons | Visible “Why?” / “¿Por qué?” without destination | Session: `whyTitle`. Home: `whyTitle` + hint `openSession` |
| **A11Y-B-016** | 4.1.2 | Session detail toggle | Disclosure had no expanded state | `accessibilityState.expanded` (Button now merges extra state) |
| **A11Y-B-017** | 2.4.6 | Home missed cards | Every card heading was “Unlogged session” | Heading is the session name; status + date stay in supporting text |

### Remaining open (do not block)

| ID | Sev | WCAG | Location | Issue | Fix |
| -- | --- | ---- | -------- | ----- | --- |
| **A11Y-013** | Moderate (residual) | 2.4.7 / 2.4.11 | Training Pressables; `focusRing` unused | No author focus ring (keyboard). Same leftover as Slice A; Training did not add a new pattern. | 2 px `focusRing` on focused Pressables |
| **A11Y-B-018** | Moderate | 3.3.2 | Session RPE `Slider` | Workout log has min/max anchors (“Very easy” / “All-out”); session RPE is numbers only | Pass `minLabel` / `maxLabel` (or RPE legend) on `SessionScreen` |
| **A11Y-B-019** | Moderate | 2.4.11 / 1.4.10 | `ScreenScroll` + duration/load fields | `automaticallyAdjustKeyboardInsets` still absent | Enable keyboard insets on Training `ScreenScroll` |
| **A11Y-B-020** | Low | 2.4.6 | Home Why? | Still navigates to the session (sheet is on the session). Hint documents it. | Open the Why sheet on home, or keep the hint |
| **A11Y-B-021** | Low | 2.4.2 | Training screens | Native header title and in-body `h2` often match (double announcement) | Hide visual `h2` when the stack title is shown, or `headerTitle: () => null` |
| **A11Y-B-022** | Low | 1.3.1 | `SessionScreen` while `row` is null | No loading / missing-session text; BandPill still renders default green | Explicit empty/loading copy |

Slice A leftovers **not** reopened: A11Y-004-R (stepper live value — NumberStepper unused here), A11Y-010-R / A11Y-011 (chips/segmented — segmented patched under B-007), A11Y-012 (Consent required — onboarding only).

---

## 4. Screen-by-screen

### MainTabs + TrainingStack

| Check | Result |
| ----- | ------ |
| Guided tab label Training / Entreno | **Pass** |
| Localized stack titles | **Pass** (`title`, `todayTitle` then session name, `weekTitle`, `planTitle`, `historyTitle`, `logAnother`) |
| Exercise tab when flag off | Out of scope (not Slice B UI) |

### Training home

| Check | Result |
| ----- | ------ |
| Session / rest / limited headings | **Pass** (header role) |
| Band not color-only | **Pass** (icon + Push/Moderate/Rest) |
| Adjustment copy + Why? | **Pass** (text + named Why) |
| Open / Logged CTA in tree | **Pass** (`keepAccessible`) |
| Recurring log named per activity | **Pass** |
| Missed rows unique names | **Pass** (heading = session; Skip/Move include name) |
| Skip warns before save | **Pass** (`skipHint`) |
| Nav rows unique | **Pass** (`ListRow` title + supporting) |
| Empty rest / limited | **Pass** |

### Session (3-tap)

| Check | Result |
| ----- | ------ |
| Native title = session name | **Pass** |
| Outcome group + unique radios | **Pass** |
| Skip 3.2.2 | **Pass** (hint) |
| Duration field named, 48 dp, 1.4.11 | **Pass** |
| RPE radios 48 dp, named, selected ring | **Pass** (anchors leftover B-018) |
| Save in tree + hint until RPE | **Pass** |
| Detail fields unique per exercise | **Pass** |
| Why sheet header / close | **Pass** |
| Already-logged status text | **Pass** |

### This week

| Check | Result |
| ----- | ------ |
| Status without color-only | **Pass** (Logged / Pending / Unlogged text) |
| Open / Skip / Move unique per row | **Pass** |
| Empty `noPlan` | **Pass** |

### My plan

| Check | Result |
| ----- | ------ |
| Deload week named in text | **Pass** (`deloadWeek` / “Semana de descarga”) |
| Week headings unique | **Pass** |
| Empty `noPlan` | **Pass** |

### History

| Check | Result |
| ----- | ------ |
| Empty copy | **Pass** (en/es-CO) |
| Outcome language | **Pass** (localized, not raw enum) |

### Log another + replace sheet

| Check | Result |
| ----- | ------ |
| Type radiogroup named | **Pass** (`typeLabel`) |
| Duration error announced | **Pass** |
| Log CTA in tree + hint | **Pass** |
| Sheet title includes planned session name | **Pass** |
| Move / replace / keep distinct | **Pass** |

---

## 5. WCAG 2.2 AA matrix (Slice B Training)

Legend: **P** pass · **F** fail (open, non-blocking Moderate) · **N/A** · **NR**

| SC | Name | Level | Slice B Training |
| -- | ---- | ----- | ---------------- |
| 1.1.1 | Non-text Content | A | P (icons unlabeled unless named; BandPill grouped) |
| 1.3.1 | Info and Relationships | A | P after B-007/012/013/017; residual loading B-022 |
| 1.3.2 | Meaningful Sequence | A | P (outcome → RPE → save; skip is an explicit outcome) |
| 1.4.1 | Use of Color | A | **P** band + copy + week status text |
| 1.4.3 | Contrast (Minimum) | AA | P |
| 1.4.10 | Reflow | AA | Residual keyboard overlap B-019 |
| 1.4.11 | Non-text Contrast | AA | **P** after B-003/004/007 (`borderStrong` / `primaryOnSurface`) |
| 2.4.2 | Page Titled | A | **P** after B-006 |
| 2.4.3 | Focus Order | A | **P** Save/Log stay in tree (B-009) |
| 2.4.4 | Link Purpose | A | N/A (no web links on these screens) |
| 2.4.6 | Headings and Labels | AA | **P** after B-001/002/015/017 |
| 2.4.7 | Focus Visible | AA | **F** A11Y-013 residual (keyboard) |
| 2.4.11 | Focus Not Obscured | AA | **F** B-019 / 013 keyboard |
| 2.5.7 | Dragging Movements | AA | P (no drag logging) |
| 2.5.8 | Target Size (Minimum) | AA | P (48 dp brand; WCAG 24 px met) |
| 3.1.2 | Language of Parts | AA | **P** after B-011 (es-CO outcomes) |
| 3.2.2 | On Input | A | **P** after B-005 skip hint |
| 3.3.2 | Labels or Instructions | A | P; session RPE anchors leftover B-018 |
| 3.3.8 | Accessible Authentication | AA | N/A on these screens |
| 4.1.2 | Name, Role, Value | A | **P** after B-001…016 |
| 4.1.3 | Status Messages | AA | P (Snackbar + duration error live) |

Unchanged N/A: 1.2.x time-based media, 2.4.1 skip link (RN app chrome), 2.4.5 multiple ways (app process), 2.3.1 flashing.

---

## 6. Component a11y specs (Training)

```yaml
component: SegmentedControl
role: radiogroup + radio
name: group label prop; each radio option.label
keyboard: activate to select (RN)
states.checked: accessibilityState.checked
hint: optional per option (skip uses skipHint)
contrast: selected 2px primaryOnSurface vs surface ≥ 3:1
touch: minHeight 48
descendants: hidden
```

```yaml
component: Slider (RPE)
role: radiogroup + radio
name: "{n}" or "{n}, {anchor}"; group = visible label
states.checked: accessibilityState.checked
contrast: idle borderStrong; selected primary fill + primaryOnSurface ring
touch: minHeight 48
gap: SessionScreen has no min/max anchors (A11Y-B-018)
```

```yaml
component: TextField
role: text field (native)
name: accessibilityLabel ?? visible label
error: accessibilityHint + polite live region; danger border + text (not color alone)
contrast: idle borderStrong ≥ 3:1 vs card
touch: minHeight 48
descendants: visible label hidden from AT
```

```yaml
component: BandPill
role: text
name: localized band action (Push / Moderate / Rest)
not-color-only: fill + icon + text
```

```yaml
component: Sheet
role: modal (RN Modal + accessibilityViewIsModal)
name: title as header
close: backdrop button labeled common:close
handle: decorative, hidden
```

```yaml
component: Button (Training usage)
role: button
name: label, overridable accessibilityLabel
states: disabled, busy, expanded (merged)
keepAccessible: Save / Log / Open-when-logged / recurring
descendants: hidden
touch: minHeight 48
```

---

## 7. Remediation backlog

| ID | WCAG | Owner | Action | Status |
| -- | ---- | ----- | ------ | ------ |
| A11Y-B-001 | 2.4.6 / 4.1.2 | Agent 15 | Unique Open/Skip/Move names | **closed** |
| A11Y-B-002 | 3.3.2 / 4.1.2 | Agent 15 | Exercise field names include exercise | **closed** |
| A11Y-B-003 | 1.4.11 / 3.3.2 | Agent 15 | TextField name + borderStrong | **closed** |
| A11Y-B-004 | 1.4.11 | Agent 15 | Slider selected primaryOnSurface ring | **closed** |
| A11Y-B-005 | 3.2.2 | Agent 15 | skipHint before save-on-select | **closed** |
| A11Y-B-006 | 2.4.2 | Agent 15 | Session native title = session name | **closed** |
| A11Y-B-007 | 1.3.1 / 4.1.2 | Agent 15 | SegmentedControl names + 48 dp | **closed** |
| A11Y-B-008 | 4.1.2 | Agent 15 | BandPill single AT node | **closed** |
| A11Y-B-009 | 2.4.3 / 3.3.2 | Agent 15 | Save/Log keepAccessible + hint | **closed** |
| A11Y-B-010 | 1.4.1 | Agent 15 | Yellow copy without color word | **closed** |
| A11Y-B-011 | 3.1.2 | Agent 15 | Localized history outcomes | **closed** |
| A11Y-B-012 | 1.3.1 | Agent 15 | Header roles on Training headings | **closed** |
| A11Y-B-013 | 1.3.1 | Agent 15 | Sheet header + modal + decorative handle | **closed** |
| A11Y-B-014 | 4.1.2 | Agent 15 | Hide Button/ListRow descendants | **closed** |
| A11Y-B-015 | 2.4.6 | Agent 15 | Why? accessible name | **closed** |
| A11Y-B-016 | 4.1.2 | Agent 15 | Detail toggle expanded | **closed** |
| A11Y-B-017 | 2.4.6 | Agent 15 | Missed heading = session name | **closed** |
| A11Y-013 | 2.4.7 | Agent 12 | Author focusRing on Pressables | open (residual) |
| A11Y-B-018 | 3.3.2 | Agent 12 | Session RPE min/max anchors | open |
| A11Y-B-019 | 2.4.11 | Agent 12 | Keyboard insets on ScreenScroll | open |
| A11Y-B-020 | 2.4.6 | Agent 12 | Home Why? opens sheet vs session | open |
| A11Y-B-021 | 2.4.2 | Agent 12 | Duplicate stack title + h2 | open |
| A11Y-B-022 | 1.3.1 | Agent 12 | Session loading / missing copy | open |

---

## 8. Patches applied this pass

Shared widgets (Slice B consumers; also used elsewhere):

- `front/src/ui/TextField.tsx` — name, `borderStrong`, error live
- `front/src/ui/SegmentedControl.tsx` — group/radio names, 48 dp, selected ring, option hint
- `front/src/ui/Slider.tsx` — selected ring, hide values
- `front/src/ui/BandPill.tsx` — single named node
- `front/src/ui/Sheet.tsx` — header, modal, decorative handle
- `front/src/ui/Button.tsx` — hide descendants, merge `accessibilityState`
- `front/src/ui/ListRow.tsx` — hide descendants
- `front/src/ui/WorkoutLogForm.tsx` — type group name, Log `keepAccessible` + `logHint`

Training screens + i18n:

- `front/app/training/SessionScreen.tsx`
- `front/app/training/SessionExerciseDetails.tsx`
- `front/app/training/TrainingHomeScreen.tsx`
- `front/app/training/TrainingWeekScreen.tsx`
- `front/app/training/TrainingPlanScreen.tsx`
- `front/app/training/TrainingHistoryScreen.tsx`
- `front/app/training/LogAnotherScreen.tsx`
- `front/src/i18n/locales/en/training.json` + `es/training.json` (`skipHint`, `saveHint`, `outcomeReplaced`, yellow copy)
- `front/src/i18n/locales/en/exercise.json` + `es/exercise.json` (`logHint`)

`TrainingStack.tsx` already had localized titles; no structural change. NumberStepper not present on these screens — no patch.

---

## 9. Testing record

| Method | Result |
| ------ | ------ |
| Date | 2026-10-29 |
| Reviewer | Agent 15 (static + token contrast; in-place patches) |
| Typecheck | `front` `tsc --noEmit` pass after dropping RN-invalid `accessibilityState.invalid` |
| Contrast | Light `borderStrong` `#7A7368` vs card **4.69:1**; dark `#8A8378` vs card **4.39:1**; `primaryOnSurface` vs card **5.99:1** / **9.42:1**; light `primary` vs card **2.20:1** (selected fill — ring is the 1.4.11 pair); idle `border` vs card **1.31:1** (no longer used on TextField) |
| TalkBack | **Not run** |
| VoiceOver | **Not run** |
| Keyboard | **Not run** (A11Y-013 still open) |
| Dynamic Type 200% | **Not run** (`allowFontScaling` default on `Text`) |
| Automated axe / Lighthouse | N/A (React Native) |

### Recommended device smoke (not a code-gate)

1. Tab: with flag on, TalkBack name is Entreno / Training.
2. Home: two missed sessions — Skip names differ; Why? speaks “Why it was adjusted”.
3. Session: skip radio hint, then snackbar; Done → RPE 7 → Save; detail Load speaks “Squat, Load (kg)” not two fields both “Load (kg)”.
4. es-CO: history outcome “Hecha como iba”, not `done`; yellow copy has no “amarillo”.
5. Week: status spoken as Logged/Pending/Unlogged, not a color.

---

## 10. Sign-off

| Item | Status |
| ---- | ------ |
| WCAG 2.2 AA Slice B Training UI (Critical / Serious) | **PASS-WITH-MODERATE** |
| Critical / Serious closed | **Yes** (A11Y-B-001 … A11Y-B-005) |
| Moderate leftovers | Open (013 residual, B-018, B-019) — **do not block** |
| Device SR evidence | Missing (recommended, not blocking) |
| Agent 15 Slice B ship gate | **Approved with moderate debt** |

Do not reopen FAIL unless a closed Critical/Serious regresses. Next Agent 15 pass can clear B-018/B-019/013 and attach TalkBack/VoiceOver notes.
