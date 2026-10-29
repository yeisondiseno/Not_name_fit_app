# Accessibility review — Slice A onboarding (Agent 15)

```
Conformance target: WCAG 2.2 Level AA
Supporting: WAI-ARIA 1.2 / APG mapped to React Native
  (accessibilityRole, accessibilityLabel, accessibilityState,
   accessibilityValue, accessibilityLiveRegion)
Legal context: none stated (not EN 301 549 / Section 508 / EAA / ADA contract)
Scope: Slice A Expo React Native onboarding, TRD §9.2 and §12.3
  Priority: Consent, HealthCheck, NumberStepper, YearPicker,
            WeekdayChips, ChipMultiSelect, OnboardingProgress, Blocked
  Also reviewed: AboutYou, Body, Week, PlanReveal, OnboardingScaffold,
            Button, Banner, Checkbox
Platform: React Native / Expo — not web DOM
Date / version: 2026-10-29 · retest of Agent 12 patches (same day as initial audit)
Method: static source audit + WCAG 2.x contrast from theme tokens
  (front/src/ui/theme/colors.ts). No TalkBack / VoiceOver device pass,
  no axe-core (not applicable to RN screens).
```

**Verdict: PASS-WITH-MODERATE.** All Critical and Serious findings (A11Y-001 … A11Y-005) are closed in source. Remaining Moderate / Low items do not block Slice A ship from an Agent 15 AA gate. This is an audit opinion, not a legal certificate. Device TalkBack / VoiceOver confirmation is still outstanding (does not reopen the code gate).

---

## 1. Ship gate (retest)

| Gate | Result |
| ---- | ------ |
| Slice A onboarding AA (Critical / Serious) | **PASS-WITH-MODERATE** |
| Block release on Critical / Serious | **NO — unblocked** |
| Device SR sign-off | Not run (recommended before store, not a code-gate fail) |

### Issue count by severity (after retest)

| Severity | Open | Closed this pass | Ship impact |
| -------- | ---: | ---------------: | ----------- |
| Critical | 0 | 1 (A11Y-001) | — |
| Serious | 0 | 4 (A11Y-002…005) | — |
| Moderate | 6 | 5 (A11Y-006, 007, 008, 010, 014) | Do not block |
| Low | 2 | 1 (A11Y-017 N/A) | Do not block |
| **Open total** | **8** | | |

Open Moderate: A11Y-009 (partial), A11Y-011, A11Y-012 (partial), A11Y-013, plus residuals A11Y-004-R (stepper live value) and A11Y-010-R (chip group name). Open Low: A11Y-015, A11Y-016.

### Retest of patched IDs

| ID | Previous | Retest | Evidence |
| -- | -------- | ------ | -------- |
| **A11Y-001** | Critical | **CLOSED** | `WeekdayChips` `a11yLabels` + `role="checkbox"` + `checked`. `WeekScreen` / `PlanReveal` pass `weekdayName.1`–`7`. Fallback is still the visual letter if a caller omits `a11yLabels`; both Slice A callers pass full names. |
| **A11Y-002** | Serious | **CLOSED** | `YesNoRow` name is `[question, Yes\|No, unanswered?].join(", ")`. HealthCheck passes `unansweredLabel` and `hint` “Question n of 7”. Visible text stays Yes/No. Question `Text` is `accessible={false}` so it is not a duplicate node. |
| **A11Y-003** | Serious | **CLOSED** | Light `borderStrong` `#7A7368` vs card **4.69:1**, vs bg **4.42:1**. Dark `#8A8378` vs card **4.39:1**, vs bg **4.95:1**. Selected controls use 2px `primaryOnSurface` ring vs adjacent surface **5.99:1** light / **9.42:1** dark. Idle checkbox boundary and selected outline meet 1.4.11. (Ring vs `primary` fill is 2.72:1 light / 1.10:1 dark — the *outer* edge vs surface is the 1.4.11 pair; not reopened.) |
| **A11Y-004** | Serious | **CLOSED** (residual Moderate A11Y-004-R) | ± controls: `role="button"`, names `` `${decrementLabel} ${label}` `` / increment, `disabled` + `accessibilityState.disabled` at min/max, visible opacity. `TextInput` `accessibilityLabel` includes unit; `accessibilityValue.text` is `"{n} {unit}"`. Visible label/unit `accessible={false}`. Did **not** add a live region or `adjustable` actions — activating Increase does not speak the new value until focus moves to the field. That leftover is Moderate, not Serious. |
| **A11Y-005** | Serious | **CLOSED** | `OnboardingStack`: localized `title` per route; `headerTitle: () => null`. `RootNavigator` Blocked `title: t("blockedTitle")` with `headerShown: false`. Residual: PlanReveal limited `h1` is `revealLimitedTitle` while stack `title` stays `revealTitle` — Low, not a 2.4.2 empty-title fail. |
| **A11Y-006** | Moderate | **CLOSED** | Consent policy `Pressable`: `role="link"`, `accessibilityLabel` = policy copy, `accessibilityHint` = `policyLinkHint` (“Opens in your browser” / “Se abre en el navegador”). Child `Text` `accessible={false}`. |
| **A11Y-007** | Moderate | **CLOSED** (residual hints) | `Button keepAccessible`: RN `disabled` is false when `keepAccessible`, `onPress` undefined, `accessibilityState.disabled` still set. Scaffold Continue always `keepAccessible`; hint when disabled on Consent, HealthCheck, PlanReveal. AboutYou / Week / Goal still omit `continueHint` — residual, not a tree-drop. |
| **A11Y-008** | Moderate | **CLOSED** | `Banner` has no `alert`. `live` opt-in → `accessibilityLiveRegion="polite"`. HealthCheck hint is static; referral Banner `live`. |
| **A11Y-009** | Moderate | **PARTIAL OPEN** | Hidden descendants on Checkbox, YesNoRow, WeekdayChips, ChipMultiSelect, NumberStepper labels, policy link. **`Button` label `Text` is still accessible** (duplicate risk on TalkBack). |
| **A11Y-010** | Moderate | **CLOSED** (residual A11Y-010-R) | Chips: `checkbox` + `checked`. Group `View` still unnamed (legend is a sibling `Text`). |
| **A11Y-014** | Moderate | **CLOSED** | None-apply is in `children` above Continue. When all seven are `false`, polite `Text` `healthCheckAllNo`. |

No Critical or Serious item remains open. Gate flips to **PASS-WITH-MODERATE**.

---

## 2. What meets AA (priority surfaces, post-patch)

- **Checkbox:** role, checked, 48px row, descendant text hidden, idle border ≥ 3:1, selected 2px `primaryOnSurface` ring.
- **YesNoRow:** radio names include the question + unanswered; 48px choices; selected ring.
- **WeekdayChips:** unique AT names from `weekdayName.*`; checkbox + checked; 48×48.
- **ChipMultiSelect:** unique option names; checkbox + checked; minHeight 48.
- **NumberStepper / YearPicker:** named ± buttons with field label; bounds disabled; unit in name and value; 48px targets; direct numeric input (2.5.7).
- **Button:** role, name, busy; Continue stays in the AT tree (`keepAccessible`).
- **Consent:** two named checkboxes; policy link + browser hint; Accept disabled-with-hint until both on; under-18 named button; localized stack title.
- **HealthCheck:** no preselection; radios named with question; None-apply above Continue; all-no live confirmation; static hint; live referral; Continue hint until complete.
- **Blocked:** `h1`, two-step native delete Alert, Sign out, isolated route, localized `title`.
- **OnboardingProgress:** “Step n of total” text; muted/bg 6.63:1.
- **1.4.3 body text:** unchanged pass. Disabled Continue text exempt.
- **2.5.7 / 2.5.8 / 2.3.1:** pass as before.

---

## 3. Remaining open findings (do not block)

### Moderate

| ID | Sev | WCAG | Location | Issue | Fix |
| -- | --- | ---- | -------- | ----- | --- |
| **A11Y-009** | Moderate (partial) | 4.1.2 | `Button.tsx` L87–95 | Label `Text` inside named `Pressable` is still accessible. Chips/checkbox/radios/policy already hide children. | `accessible={false}` on Button’s `Text` (and ActivityIndicator if it steals focus). |
| **A11Y-010-R** | Moderate | 1.3.1 | `ChipMultiSelect.tsx` / `WeekdayChips.tsx` wrap; `WeekScreen` `activitiesLabel`; PlanReveal `revealWeekdays` | Role/state closed. Group `View` has no `accessibilityLabel`; legend is a separate node. | `legend` prop on the group, or `accessibilityLabel` on the wrap. |
| **A11Y-004-R** | Moderate | 4.1.3 | `NumberStepper.tsx` | New value is on the `TextInput` `accessibilityValue` but not live-announced after ±. | Polite live region on the value, or TimeStepper `adjustable` + increment/decrement actions. |
| **A11Y-011** | Moderate | 1.3.1, 4.1.2 | `SegmentedControl.tsx`; AboutYou sex; Week minutes/equipment | Unnamed radiogroup; radios rely on descendant text; horizontal item height 40px. | Group + option `accessibilityLabel`; `minHeight: layout.touchTarget`. |
| **A11Y-012** | Moderate (partial) | 3.3.2 | Consent checkboxes | HealthCheck unanswered is now in the radio name. Consent still has no required cue on the checkboxes (Continue hint covers the CTA only). | “(required)” / hint on the two Consent checkboxes. |
| **A11Y-013** | Moderate | 2.4.7, 2.4.11 | Slice A Pressables; `focusRing` unused | No author focus ring. `ScreenScroll` still lacks `automaticallyAdjustKeyboardInsets`. | 2px `focusRing` on focused Pressables; keyboard insets for stepper fields. |

A11Y-007 residual (not a separate ID): AboutYou, Week, and Goal Continue stay in the tree but have no `continueHint` when disabled.

### Low

| ID | Sev | Issue | Fix |
| -- | --- | ----- | --- |
| **A11Y-015** | Low | Horizontal SegmentedControl 40px (2.5.8 still pass) | 48px minHeight |
| **A11Y-016** | Low | Consent under-18 not disabled while `loading` | `disabled={loading}` |
| (note) | Low | PlanReveal limited: stack title `revealTitle` vs `h1` `revealLimitedTitle` | Set `title` from limited state |

---

## 4. Screen-by-screen (priority, retest)

### Consent

| Check | Result |
| ----- | ------ |
| Two checkboxes, unique names | Pass (A11Y-012 required cue still open) |
| Policy URL | **Pass** (link + hint) |
| Accept gated + in AT tree | **Pass** (`keepAccessible` + `continueHintConsent`) |
| Under-18 | Pass (A11Y-016 loading) |
| Native title | **Pass** `t("consentTitle")` |
| 1.4.11 checkbox | **Pass** |

### HealthCheck

| Check | Result |
| ----- | ------ |
| Radio names include question | **Pass** |
| Unanswered announced | **Pass** |
| Hint “Question n of 7” | **Pass** |
| None-apply above Continue | **Pass** |
| All-no polite confirmation | **Pass** |
| Static hint / live referral | **Pass** |
| Continue in tree + hint | **Pass** |

### NumberStepper / YearPicker

| Check | Result |
| ----- | ------ |
| Role button, names include field | **Pass** |
| Disabled at min/max | **Pass** |
| Unit in name + `accessibilityValue` | **Pass** |
| Live announce after step | Residual A11Y-004-R |

### WeekdayChips / ChipMultiSelect

| Check | Result |
| ----- | ------ |
| Unique weekday AT names | **Pass** |
| Checkbox + checked | **Pass** |
| Group name | Residual A11Y-010-R |
| Selected ring 1.4.11 vs surface | **Pass** |

### OnboardingProgress

| Check | Result |
| ----- | ------ |
| Step n of total | Pass |

### Blocked

| Check | Result |
| ----- | ------ |
| Native title | **Pass** `t("blockedTitle")` |
| Copy, delete Alert, sign out | Pass |

---

## 5. WCAG 2.2 AA matrix (post-retest)

Legend: **P** pass · **F** fail (open, non-blocking Moderate) · **N/A** · **NR**

| SC | Name | Level | Slice A onboarding |
| -- | ---- | ----- | ------------------ |
| 1.1.1 | Non-text Content | A | P |
| 1.3.1 | Info and Relationships | A | P on priority widgets; residual group names A11Y-010-R / A11Y-011 |
| 1.3.2 | Meaningful Sequence | A | **P** (None-apply above Continue) |
| 1.4.1 | Use of Color | A | P (fill + ring + text + AT state) |
| 1.4.3 | Contrast (Minimum) | AA | P |
| 1.4.11 | Non-text Contrast | AA | **P** idle `borderStrong` and selected `primaryOnSurface` vs surface |
| 2.4.2 | Page Titled | A | **P** |
| 2.4.3 | Focus Order | A | **P** Continue in tree; None-apply order fixed |
| 2.4.4 | Link Purpose | A | **P** (policy name + link role) |
| 2.4.6 | Headings and Labels | AA | **P** on 001/002/004; SegmentedControl leftover A11Y-011 |
| 2.4.7 | Focus Visible | AA | **F** A11Y-013 (keyboard only; SR highlight NR) |
| 2.5.7 | Dragging Movements | AA | P |
| 2.5.8 | Target Size (Minimum) | AA | P |
| 3.3.2 | Labels or Instructions | A | P on HealthCheck/Consent CTA; Consent checkbox required leftover A11Y-012 |
| 4.1.2 | Name, Role, Value | A | **P** on blocking items; Button descendant A11Y-009 |
| 4.1.3 | Status Messages | AA | Referral + all-no **P**; stepper live leftover A11Y-004-R |

Unchanged N/A: 1.2.x, 2.4.1, 2.4.5 (process), 3.3.8 on these screens, 2.5.4.

---

## 6. Component a11y specs (current)

```yaml
component: Checkbox
role: checkbox
name: visible label
states.checked: accessibilityState.checked
contrast: borderStrong ≥ 3:1; selected ring primaryOnSurface vs surface ≥ 3:1
touch: minHeight 48
descendants: hidden
```

```yaml
component: YesNoRow
role: radiogroup + radio
name: "{question}, {Yes|No}[, unanswered]"
hint: "Question n of 7"
contrast: selected 2px primaryOnSurface ring
touch: minHeight 48
```

```yaml
component: NumberStepper
role: button (inc/dec) + text field
name: "{Increase|Decrease} {label}"; field "{label}, {unit}"
value: accessibilityValue.text "{n} {unit}"
states: inc/dec disabled at max/min
touch: 48×48
gap: no live announcement on step (A11Y-004-R)
```

```yaml
component: WeekdayChips
role: checkbox
name: weekdayName.* (via a11yLabels)
state: checked
touch: 48×48
gap: group name (A11Y-010-R)
```

```yaml
component: ChipMultiSelect
role: checkbox
name: option.label
state: checked
gap: group name (A11Y-010-R)
```

```yaml
component: Banner
static: no alert, no live
status: live=true → polite live region
```

---

## 7. Remediation backlog

| ID | WCAG | Owner | Action | Status |
| -- | ---- | ----- | ------ | ------ |
| A11Y-001 | 1.3.1 / 2.4.6 / 4.1.2 | Agent 12 | WeekdayChips `a11yLabels` = `weekdayName.*` | **closed** |
| A11Y-002 | 1.3.1 / 2.4.6 / 4.1.2 | Agent 12 | YesNoRow name includes question | **closed** |
| A11Y-003 | 1.4.11 | Agent 07/12 | `borderStrong` + selected ring ≥ 3:1 | **closed** |
| A11Y-004 | 4.1.2 / 2.4.6 | Agent 12 | Named ± buttons, unit, bounds | **closed** |
| A11Y-005 | 2.4.2 | Agent 12 | Localized `title` + hidden visual header | **closed** |
| A11Y-006 | 4.1.2 | Agent 12 | Policy link + browser hint | **closed** |
| A11Y-007 | 2.4.3 / 3.3.2 | Agent 12 | Continue `keepAccessible` + hints on Consent/Health/Reveal | **closed** |
| A11Y-008 | 4.1.3 | Agent 12 | Banner live only when `live` | **closed** |
| A11Y-010 | 4.1.2 | Agent 12 | Chips checkbox + checked | **closed** |
| A11Y-014 | 2.4.3 / 4.1.3 | Agent 12 | None-apply above Continue + all-no live | **closed** |
| A11Y-017 | 2.3.3 | — | No Slice A motion | **closed** (N/A) |
| A11Y-009 | 4.1.2 | Agent 12 | Hide Button label descendants | open (partial) |
| A11Y-010-R | 1.3.1 | Agent 12 | Chip group `accessibilityLabel` | open |
| A11Y-004-R | 4.1.3 | Agent 12 | Announce stepper value on ± | open |
| A11Y-011 | 1.3.1 | Agent 12 | SegmentedControl names + 48px | open |
| A11Y-012 | 3.3.2 | Agent 12 | Consent required on checkboxes | open (partial) |
| A11Y-013 | 2.4.7 | Agent 12 | `focusRing` + keyboard insets | open |
| A11Y-015 | 2.5.8 brand | Agent 12 | Horizontal segmented 48px | open |
| A11Y-016 | 3.2.2 | Agent 12 | Disable under-18 while loading | open |

---

## 8. Testing record

| Method | Result |
| ------ | ------ |
| Dates | 2026-10-29 initial · 2026-10-29 retest |
| Reviewer | Agent 15 (code review only) |
| Contrast retest | Light `borderStrong` `#7A7368` vs `#FFFFFF` 4.69:1; dark `#8A8378` vs `#211F1B` 4.39:1; selected ring `primaryOnSurface` vs card 5.99:1 / 9.42:1 |
| TalkBack | **Not run** |
| VoiceOver | **Not run** |
| Keyboard | **Not run** (A11Y-013 still open in source) |
| Dynamic Type 200% | **Not run** |
| Automated axe / Lighthouse | N/A (React Native) |

### Recommended device smoke (not a code-gate)

1. Consent: checkboxes once each, policy “link”, Accept disabled-with-hint then enabled.
2. HealthCheck: q5 Yes name includes the bone/joint question; None-apply then “All 7 answers set to no”; referral spoken once.
3. Body: Increase weight vs Increase height; at max, Increase disabled; field value includes kg/cm.
4. Week + PlanReveal: Tuesday ≠ Thursday; lunes ≠ miércoles.
5. Blocked: spoken title is the localized heading, not `Blocked`.

---

## 9. Sign-off

| Item | Status |
| ---- | ------ |
| WCAG 2.2 AA Slice A onboarding (Critical / Serious) | **PASS-WITH-MODERATE** |
| Critical / Serious closed | **Yes** (A11Y-001 … A11Y-005) |
| Moderate leftovers | Open (009 partial, 011, 012 partial, 013, 004-R, 010-R) — **do not block** |
| Device SR evidence | Missing (recommended, not blocking) |
| Agent 15 Slice A ship gate | **Approved with moderate debt** |

Do not reopen FAIL unless a closed Critical/Serious regresses. Next Agent 15 pass can clear Moderate debt and attach TalkBack/VoiceOver notes.
