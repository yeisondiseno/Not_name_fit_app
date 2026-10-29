# Accessibility review — Slice C Today v2 + check-in pain (Agent 15)

```
Conformance target: WCAG 2.2 Level AA
Supporting: WAI-ARIA 1.2 / APG mapped to React Native
  (accessibilityRole, accessibilityLabel, accessibilityHint,
   accessibilityState, accessibilityLiveRegion)
Legal context: none stated (not EN 301 549 / Section 508 / EAA / ADA contract)
Scope: Slice C Expo React Native — Today home v2 and daily check-in pain
  Surfaces: TodayScreenV2, NextActionCard, TodaySessionCard,
            TodayAccumulatedSection (plan progress + pillar summary + weight),
            CheckInScreen, CheckinPainFields
  Shared widgets used on these paths only where Slice C touches them:
            Button, YesNoRow, SegmentedControl, Slider, CheckinScales,
            RecoveryIndexCard, BandPill, ListRow, Card, ScreenScroll
Out of scope: Slice A/B full re-audit (shared widgets stay patched unless
  Slice C reintroduced a regression — none on Critical/Serious class)
Platform: React Native / Expo — not web DOM
Date / version: 2026-10-29
Method: static source audit + WCAG 2.x contrast from theme tokens
  (front/src/ui/theme/colors.ts). No TalkBack / VoiceOver device pass,
  no axe-core (not applicable to RN screens).
```

**Verdict: PASS-WITH-MODERATE.** All Critical and Serious Slice C findings are closed in source after in-place patches of the same class as Slices A/B (unique names, non-color-only status, submit gating + `keepAccessible`, native titles, hide duplicate AT nodes). Remaining Moderate / Low items do not block Slice C ship from an Agent 15 AA gate. Audit opinion only — not a legal certificate. Device TalkBack / VoiceOver confirmation is still outstanding (does not reopen the code gate).

---

## 1. Ship gate

| Gate | Result |
| ---- | ------ |
| Slice C Today v2 + check-in pain (Critical / Serious) | **PASS-WITH-MODERATE** |
| Block release on Critical / Serious | **NO — unblocked** |
| Device SR sign-off | Not run (recommended before store, not a code-gate fail) |
| Slice A/B Critical/Serious IDs | **Not reopened** |

### Issue count by severity (after patches)

| Severity | Open | Closed this pass | Ship impact |
| -------- | ---: | ---------------: | ----------- |
| Critical | 0 | 0 | — |
| Serious | 0 | 2 (A11Y-C-001 … C-002) | — |
| Moderate | 5 | 4 (A11Y-C-003 … C-006) | Do not block |
| Low | 3 | 0 | Do not block |
| **Open total** | **8** | | |

Open Moderate: A11Y-013 (focus ring, shared), A11Y-C-007 (CheckIn duplicate title), A11Y-C-008 (Today page heading), A11Y-C-009 (keyboard insets), A11Y-C-010 (check-in progress omits pain). Open Low: A11Y-C-011, A11Y-C-012, A11Y-C-013.

---

## 2. What meets AA (post-patch)

- **Today stack:** `TodayHome` native title = `today:title`; profile control named `profileA11y`; 48 dp hit target.
- **NextActionCard:** section `h2` with header role; sentence + primary CTA (when applicable); band/session copy uses text keys (not hue names); `Button` descendants hidden (Slice B class).
- **RecoveryIndexCard:** decision label + recommendation + score + confidence; band action text via `band_*` (Push / Moderate / Rest); low-confidence reason in copy; grouped card label when scored.
- **TodaySessionCard:** header role; rest / limited / planned states in text; `BandPill` single AT node + localized band action; adjustment copy from training keys (not color-only).
- **TodayAccumulatedSection:** plan progress line is text; week session icons named **`{session name}. {status}`** with distinct skipped / adjusted / logged / upcoming strings; pillar summary uses text trends (up/down/flat), not icons alone.
- **CheckIn:** modal native title = `checkin:title`; in-body `h1`; pain radiogroup with unanswered in name; area picker uses named vertical `SegmentedControl` (Slice B class); triage copy when area selected.
- **Submit gate:** Save disabled until scales **and** pain (and area when pain = yes); stays in AT tree with localized `submitHint*` (Slice B `keepAccessible` class).
- **Coach row:** `ListRow` combines title + supporting; offline `disabled` state; descendants hidden.
- **1.4.3 / 1.4.11:** unchanged token pass from Slices A/B (`borderStrong`, `primaryOnSurface` rings on radios/sliders).
- **2.5.7 / 2.5.8:** discrete sliders and radios; 48 dp targets on shared controls.

---

## 3. Findings (post-patch status)

### Serious — closed this pass

| ID | Sev | WCAG | Location | Issue | Fix applied |
| -- | --- | ---- | -------- | ----- | ----------- |
| **A11Y-C-001** | Serious | 3.3.2 / 2.4.3 / 4.1.2 | `CheckInScreen` + `CheckinScales` | Save enabled when all three sliders answered but pain unanswered or area missing; `onPress` no-op | `canSubmit` gates pain + area; `keepAccessible` + `submitHintScales` / `submitHintPain` / `submitHintArea` (en/es-CO) |
| **A11Y-C-002** | Serious | 1.4.1 / 4.1.2 | `TodayAccumulatedSection` week dots | Skipped/adjusted sessions spoke generic “Session logged” | Outcome-specific keys + session name prefix on each icon label |

### Moderate — closed this pass

| ID | WCAG | Location | Issue | Fix applied |
| -- | ---- | -------- | ----- | ----------- |
| **A11Y-C-003** | 4.1.2 | `CheckinPainFields` persistent block | Visible question `Text` duplicated radiogroup question in AT | Question `Text` `accessible={false}` |
| **A11Y-C-004** | 2.4.2 | `TodayStack` CheckIn | Empty native modal title | `title: t("checkin:title")` |
| **A11Y-C-005** | 2.4.3 / 3.3.2 | `CheckinScales` Save | Disabled submit dropped from tree (A11Y-B-009 class) | `keepAccessible` + `accessibilityHint` when gated |
| **A11Y-C-006** | 4.1.2 | `CheckinPainFields` pain Yes/No | Unanswered pain not in radio name | `unansweredLabel` + `checkin:unanswered` |

### Remaining open (do not block)

| ID | Sev | WCAG | Location | Issue | Fix |
| -- | --- | ---- | -------- | ----- | --- |
| **A11Y-013** | Moderate (residual) | 2.4.7 / 2.4.11 | Slice C Pressables; `focusRing` unused | No author focus ring (keyboard). Same as Slices A/B. | 2 px `focusRing` on focused Pressables |
| **A11Y-C-007** | Moderate | 2.4.2 | `CheckInScreen` | Native stack title and in-body `h1` both “Daily check-in” | `headerTitle: () => null` on CheckIn or hide visual `h1` |
| **A11Y-C-008** | Moderate | 1.3.1 | `TodayScreenV2` | No page-level `h1`; first header is NextAction `h2` (tab/stack title is “Today”) | Add visually hidden or visible `h1` matching tab purpose |
| **A11Y-C-009** | Moderate | 2.4.11 / 1.4.10 | `ScreenScroll` on Today / CheckIn | `automaticallyAdjustKeyboardInsets` still absent (A11Y-B-019 class) | Enable on Today stack scroll views |
| **A11Y-C-010** | Moderate | 4.1.3 | `CheckinScales` progress | Polite progress counts sliders only; pain gate not reflected in live text | Extend progress copy or second live hint when scales done, pain open |
| **A11Y-C-011** | Low | 4.1.2 | `CheckinPainFields` persistent `YesNoRow` | `value={null}` always — no `checked` after tap (actions are immediate) | Optional: brief polite confirmation on clear/still |
| **A11Y-C-012** | Low | 3.3.2 | Area `SegmentedControl` | No “required when pain is yes” on the group (submit hint covers Save) | `accessibilityHint` on radiogroup when pain yes and no selection |
| **A11Y-C-013** | Low | 1.3.1 | `TodayAccumulatedSection` weight card | Placeholder only — no data path yet | When weight ships, text status + chart a11y |

Slice A/B leftovers **not** reopened: Button/ListRow descendant hiding, SegmentedControl naming, BandPill grouping, Slider rings, TextField borders (Slice C does not add new violations there).

---

## 4. Screen-by-screen

### TodayScreenV2

| Check | Result |
| ----- | ------ |
| Native title (tab + stack) | Pass |
| Profile affordance | Pass (named button, decorative icon) |
| Next action primary path | Pass |
| Recovery index | Pass (text + grouped card) |
| Today session + band | Pass |
| Accumulated plan dots | **Pass** (post C-002) |
| Pillar summary | Pass (text trends) |
| Coach CTA | Pass; offline disabled |
| Page `h1` | **Open** (A11Y-C-008) |

### NextActionCard

| Check | Result |
| ----- | ------ |
| Header + body | Pass |
| CTA when `rest_day` / `day_closed` | Pass (no misleading button) |
| Session name in sentence | Pass (`plan` ns) |
| Touch target on CTA | Pass (Button 48 dp) |

### CheckInScreen + CheckinPainFields

| Check | Result |
| ----- | ------ |
| Native title | **Pass** (C-004) |
| Pain yes/no | **Pass** (C-006) |
| Persistent duplicate question | **Pass** (C-003) |
| Area picker | Pass (named vertical segmented) |
| Evaluation prompt | Pass (text + secondary button) |
| Submit completeness | **Pass** (C-001, C-005) |
| Duplicate h1 + title | **Open** (C-007) |

### TodaySessionCard

| Check | Result |
| ----- | ------ |
| Rest / limited / planned | Pass |
| Band not color-only | Pass (`BandPill` + `band_*`) |
| Adjustment in meta line | Pass (text) |

### TodayAccumulatedSection

| Check | Result |
| ----- | ------ |
| Plan progress text | Pass |
| Session status icons | **Pass** (C-002) |
| Pillar lines | Pass |
| Weight placeholder | Low (C-013) |

---

## 5. Component accessibility specs (Slice C extensions)

```yaml
component: NextActionCard
role: region (Card) + header + button
name: nextActionTitle; CTA from nextAction_*_cta keys
keyboard: CTA Enter/Space via Button
contrast: Card text tokens from Agent 07
touch: primary Button min 48 dp
```

```yaml
component: CheckinPainFields
role: YesNoRow radiogroups + SegmentedControl radiogroup
name: pain question includes unanswered when null; persistent question only on radiogroup
keyboard: radio Space; segmented arrows N/A (vertical full-width radios)
fix-class: hide duplicate visible legend Text (A11Y-C-003)
```

```yaml
component: TodayAccumulatedSection (week dots)
role: list of image icons
name: "{sessionName}. {sessionDotSkipped|Adjusted|Done|Upcoming}"
not-color-only: icon + spoken status (1.4.1)
```

```yaml
component: CheckinScales (Slice C usage)
role: Slider groups + button
submit: canSubmit from parent; keepAccessible + hint when disabled
live: polite progress for slider count only (residual C-010)
```

---

## 6. Remediation backlog

| ID | WCAG | Owner | Action | Status |
| -- | ---- | ----- | ------ | ------ |
| A11Y-C-001 | 3.3.2 / 4.1.2 | Agent 15 | Pain + area gate on Save | **closed** |
| A11Y-C-002 | 1.4.1 / 4.1.2 | Agent 15 | Unique dot labels + outcomes | **closed** |
| A11Y-C-003 | 4.1.2 | Agent 15 | Hide persistent question duplicate | **closed** |
| A11Y-C-004 | 2.4.2 | Agent 15 | CheckIn native title | **closed** |
| A11Y-C-005 | 2.4.3 / 3.3.2 | Agent 15 | Save keepAccessible + hints | **closed** |
| A11Y-C-006 | 4.1.2 | Agent 15 | Pain unanswered in radio name | **closed** |
| A11Y-013 | 2.4.7 | Agent 12 | Author focusRing | open |
| A11Y-C-007 | 2.4.2 | Agent 12 | Dedupe CheckIn title vs h1 | open |
| A11Y-C-008 | 1.3.1 | Agent 12 | Today page h1 | open |
| A11Y-C-009 | 2.4.11 | Agent 12 | Keyboard insets ScreenScroll | open |
| A11Y-C-010 | 4.1.3 | Agent 12 | Pain in check-in progress live | open |
| A11Y-C-011 | 4.1.2 | Agent 12 | Persistent pain confirmation | open |
| A11Y-C-012 | 3.3.2 | Agent 12 | Area required hint on group | open |
| A11Y-C-013 | 1.3.1 | Agent 12 | Weight trend when implemented | open |

---

## 7. Patches applied this pass

- `front/app/today/CheckInScreen.tsx` — `canSubmit` / `submitHint` wiring
- `front/src/ui/CheckinScales.tsx` — `canSubmit`, `keepAccessible`, submit hints
- `front/src/today/CheckinPainFields.tsx` — hide duplicate text; pain `unansweredLabel`
- `front/src/today/TodayAccumulatedSection.tsx` — outcome-specific dot labels + session name
- `front/src/navigation/TodayStack.tsx` — CheckIn modal title
- `front/src/i18n/locales/en/checkin.json` + `es/checkin.json` — unanswered, submit hints
- `front/src/i18n/locales/en/today.json` + `es/today.json` — `sessionDotSkipped`, `sessionDotAdjusted`

No change required on `NextActionCard.tsx` or `TodaySessionCard.tsx` for Critical/Serious class (already aligned with Slice B patterns).

---

## 8. Testing record

| Method | Result |
| ------ | ------ |
| Date | 2026-10-29 |
| Reviewer | Agent 15 (static + token contrast; in-place patches) |
| Typecheck | `front` `tsc --noEmit` **pass** after patches |
| Contrast | Inherited from Slices A/B token audit (no new failing pairs on Slice C surfaces) |
| TalkBack | **Not run** |
| VoiceOver | **Not run** |
| Keyboard | **Not run** (A11Y-013 open) |
| Automated axe / Lighthouse | N/A (React Native) |

### Recommended device smoke (not a code-gate)

1. Today: week dots — skipped session speaks “{name}. Session skipped”, not “logged”.
2. Check-in: answer sliders only — Save focusable, hint says answer pain first.
3. Check-in: pain Yes, no area — hint says select area.
4. es-CO: submit hints and dot statuses localized.
5. Persistent pain: TalkBack does not read the question twice.

---

## 9. Sign-off

| Item | Status |
| ---- | ------ |
| WCAG 2.2 AA Slice C (Critical / Serious) | **PASS-WITH-MODERATE** |
| Critical / Serious closed | **Yes** (A11Y-C-001, A11Y-C-002) |
| Moderate leftovers | Open (013, C-007…C-010) — **do not block** |
| Device SR evidence | Missing (recommended, not blocking) |
| Agent 15 Slice C ship gate | **Approved with moderate debt** |

Do not reopen **FAIL** unless a closed Critical/Serious regresses. Next pass can clear C-007…C-010 and attach TalkBack/VoiceOver notes.
