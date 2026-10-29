# Accessibility review — Slice D Food + Slice E ProposalCard (Agent 15)

```
Conformance target: WCAG 2.2 Level AA
Supporting: WAI-ARIA 1.2 / APG mapped to React Native
  (accessibilityRole, accessibilityLabel, accessibilityHint,
   accessibilityState, accessibilityLiveRegion)
Legal context: none stated (not EN 301 549 / Section 508 / EAA / ADA contract)
Scope: Slice D Expo React Native — Food tab (FoodScreen, NutritionCheckin,
  weight opt-in/log, anchors card, referral Banner, adherence TrendMini)
        Slice E — ProposalCard on TodayScreenV2 and TrainingHomeScreen
  Shared widgets touched on these paths:
            Banner, Checkbox, NutritionCheckin, SegmentedControl, TextField,
            Button, TrendMini, Card, ProposalCard
Out of scope: Slice A/B/C full re-audit (shared widgets stay patched unless
  D/E reintroduced a regression — none on Critical/Serious class post-patch)
Platform: React Native / Expo — not web DOM
Date / version: 2026-10-29
Method: static source audit + WCAG 2.x contrast from theme tokens
  (front/src/ui/theme/colors.ts). No TalkBack / VoiceOver device pass,
  no axe-core (not applicable to RN screens).
```

**Verdict: PASS-WITH-MODERATE.** All Critical and Serious Slice D/E findings are closed in source after in-place patches (submit gating + `keepAccessible`, weight validation feedback, radiogroup names, referral banner grouping, color-only proposal copy, opt-in checkbox disabled while syncing). Remaining Moderate / Low items do not block Slice D/E ship from an Agent 15 AA gate. Audit opinion only — not a legal certificate. Device TalkBack / VoiceOver confirmation is still outstanding (does not reopen the code gate).

---

## 1. Ship gate

| Gate | Result |
| ---- | ------ |
| Slice D Food + Slice E ProposalCard (Critical / Serious) | **PASS-WITH-MODERATE** |
| Block release on Critical / Serious | **NO — unblocked** |
| Device SR sign-off | Not run (recommended before store, not a code-gate fail) |
| Slice A/B/C Critical/Serious IDs | **Not reopened** |

### Issue count by severity (after patches)

| Severity | Open | Closed this pass | Ship impact |
| -------- | ---: | ---------------: | ----------- |
| Critical | 0 | 0 | — |
| Serious | 0 | 5 (A11Y-DE-001 … DE-005) | — |
| Moderate | 5 | 2 (A11Y-DE-006 … DE-007) | Do not block |
| Low | 2 | 0 | Do not block |
| **Open total** | **7** | | |

Open Moderate: A11Y-013 (focus ring, shared), A11Y-DE-008 (Food page h1), A11Y-DE-009 (keyboard insets Food scroll), A11Y-DE-010 (proposal card live announce), A11Y-DE-011 (TrendMini chart not summarized). Open Low: A11Y-DE-012, A11Y-DE-013.

---

## 2. What meets AA (post-patch)

- **Food check-in:** section `h3` header; adherence and hydration radiogroups named; visible legends hidden from duplicate AT; Save gated until both answered; disabled Save stays in tree with `submitHintAdherence` / `submitHintHydration` (en/es-CO).
- **Referral Banner:** warning referrals on Food use grouped `alert` + single spoken message; polite live when `live` (disordered-eating / limited screening / obstetric copy).
- **Anchors card:** phase title with header role; protein and anchor lines are plain text (no color-only state).
- **Weight tracking:** opt-in checkbox 48 dp row; disabled while profile patch in flight; TextField uses `borderStrong` + error polite live; invalid save speaks and shows `weightLogError`; valid range 30–250 kg.
- **Adherence trend:** each bar has date + adherence label in `accessibilityLabel`; chart section title has header role.
- **ProposalCard:** title header role; reason body in text; review hint before actions; Accept shows `busy` when deciding; Dismiss disabled while busy; accept/dismiss use shared `Button` (descendant text hidden).
- **Proposal copy:** recovery reason uses “moderate or low recovery”, not yellow/red hue names (A11Y-B-010 class).
- **1.4.3 / 1.4.11:** unchanged token pass from Slices A/B/C on fields, radios, buttons.
- **2.5.8:** checkbox and save targets meet `layout.touchTarget` where applicable.

---

## 3. Findings (post-patch status)

### Serious — closed this pass

| ID | Sev | WCAG | Location | Issue | Fix applied |
| -- | --- | ---- | -------- | ----- | ----------- |
| **A11Y-DE-001** | Serious | 2.4.3 / 3.3.2 / 4.1.2 | `NutritionCheckin` Save | Save enabled with adherence only; hydration unanswered allowed silent save; disabled Save dropped from AT when adherence null | `canSubmit` gates adherence + hydration; `keepAccessible` + submit hints |
| **A11Y-DE-002** | Serious | 3.3.1 / 3.3.3 / 4.1.3 | `FoodScreen` weight Save | Out-of-range or non-numeric weight: `onPress` no-op with no feedback | `weightLogError` on field + polite live via `TextField` |
| **A11Y-DE-003** | Serious | 4.1.2 | `NutritionCheckin` SegmentedControls | Radiogroups unnamed; visible labels duplicated or orphaned in AT | `label` on groups; legend `Text` `accessible={false}` |
| **A11Y-DE-004** | Serious | 1.4.1 / 3.1.2 | `training.json` `proposalReasonRecovery` | Recovery proposal cited “yellow or red” days (color-only vs band UI) | en/es copy → moderate/low recovery wording |
| **A11Y-DE-005** | Serious | 4.1.2 / 2.4.3 | `FoodScreen` weight opt-in | Checkbox toggled during API opt-in (`optInBusy`) could race profile state | `Checkbox` `disabled` + `accessibilityState.disabled` while busy |

### Moderate — closed this pass

| ID | WCAG | Location | Issue | Fix applied |
| -- | ---- | -------- | ----- | ----------- |
| **A11Y-DE-006** | 4.1.2 | `Banner` (Food referral) | Icon + message read as separate nodes; warning not announced as alert | Single grouped node; `accessibilityRole="alert"` for warning; message `accessible={false}` on child |
| **A11Y-DE-007** | 1.3.1 | `TrendMini` (Food trend) | Chart title not a header | `accessibilityRole="header"` on title |

### Remaining open (do not block)

| ID | Sev | WCAG | Location | Issue | Fix |
| -- | --- | ---- | -------- | ----- | --- |
| **A11Y-013** | Moderate (residual) | 2.4.7 / 2.4.11 | Shared Pressables | No author focus ring (keyboard). Same as Slices A/B/C. | 2 px `focusRing` on focused Pressables |
| **A11Y-DE-008** | Moderate | 1.3.1 | `FoodScreen` | No in-body page `h1`; tab/stack title carries “Food” / “Comida” only | Visible or screen-reader `h1` matching tab purpose |
| **A11Y-DE-009** | Moderate | 2.4.11 / 1.4.10 | `ScreenScroll` on Food | `automaticallyAdjustKeyboardInsets` absent (A11Y-B-019 class) | Enable on nutrition stack scroll |
| **A11Y-DE-010** | Moderate | 4.1.3 | `ProposalCard` mount | New coach proposal not announced when card appears on Today / Training home | Polite live region on card title or post-sync toast |
| **A11Y-DE-011** | Moderate | 1.3.1 | `TrendMini` chart | No single summary of 7-day adherence trend (bars are per-day only) | Optional `accessibilityHint` or summary text under chart |
| **A11Y-DE-012** | Low | 4.1.2 | `ProposalCard` actions | Accept / Not now lack action-specific hints (review hint is sibling text) | `accessibilityHint` on buttons mirroring `proposalReviewHint` split |
| **A11Y-DE-013** | Low | 3.3.2 | `FoodScreen` weight Save | Save stays enabled with empty field (error only after tap) | Optional disable empty + `keepAccessible` + hint |

Slice A/B/C leftovers **not** reopened: Button/ListRow descendant hiding, SegmentedControl rings, TextField borders, Snackbar live region on successful saves.

---

## 4. Screen-by-screen

### FoodScreen (Slice D)

| Check | Result |
| ----- | ------ |
| Referral banner | **Pass** (post DE-006) |
| Daily food check-in | **Pass** (post DE-001, DE-003) |
| Anchors + guardrails copy | Pass (text-only guidance) |
| Weight opt-in + log | **Pass** (post DE-002, DE-005) |
| 7-day adherence trend | Pass per-bar labels; **Open** summary (DE-011) |
| Page `h1` | **Open** (DE-008) |
| Keyboard insets | **Open** (DE-009) |

### ProposalCard — TodayScreenV2 / TrainingHomeScreen (Slice E)

| Check | Result |
| ----- | ------ |
| Reason text | **Pass** (post DE-004) |
| Primary / secondary actions | Pass; busy/disabled states |
| Decision outcome feedback | Pass via existing `useLogAction` Snackbar (card unmount) |
| Proposal appearance announce | **Open** (DE-010) |
| Focus order | Pass (card inline in scroll; no trap) |

---

## 5. Component accessibility specs (Slice D/E additions)

```yaml
component: NutritionCheckin
roles:
  checkinTitle: header (h3)
  adherenceGroup: radiogroup named adherenceLabel
  hydrationGroup: radiogroup named hydrationLabel
  save: button; disabled until both groups answered
keyboard: native radio activation; Save Enter/Space
states:
  saveDisabled: keepAccessible + submitHintAdherence | submitHintHydration
contrast: SegmentedControl selected ring from Agent 09/B
touch: 48 dp vertical adherence options
```

```yaml
component: ProposalCard
roles:
  title: header
  accept: button; busy when decision in flight
  dismiss: button; disabled when busy
keyboard: Enter/Space on both buttons
contrast: Card border borderStrong; primary/secondary buttons from tokens
copy: reason strings must not rely on band hue names alone
```

```yaml
component: FoodWeightBlock
roles:
  optIn: checkbox; disabled while profile sync
  weightField: TextInput labeled weightLogLabel
  saveWeight: button
errors:
  invalidRange: weightLogError polite live + danger border
```

---

## 6. Remediation backlog

| ID | WCAG | Owner | Action | Status |
| -- | ---- | ----- | ------ | ------ |
| A11Y-DE-001 | 3.3.2 / 4.1.2 | Agent 15 | Nutrition check-in submit gate + hints | **closed** |
| A11Y-DE-002 | 3.3.3 | Agent 15 | Weight validation error | **closed** |
| A11Y-DE-003 | 4.1.2 | Agent 15 | Named radiogroups | **closed** |
| A11Y-DE-004 | 1.4.1 | Agent 15 | Proposal recovery copy | **closed** |
| A11Y-DE-005 | 4.1.2 | Agent 15 | Opt-in checkbox busy disabled | **closed** |
| A11Y-DE-006 | 4.1.2 | Agent 15 | Referral Banner grouping | **closed** |
| A11Y-DE-007 | 1.3.1 | Agent 15 | TrendMini header | **closed** |
| A11Y-013 | 2.4.7 | Agent 12 | Author focusRing | open |
| A11Y-DE-008 | 1.3.1 | Agent 12 | Food page h1 | open |
| A11Y-DE-009 | 2.4.11 | Agent 12 | Keyboard insets | open |
| A11Y-DE-010 | 4.1.3 | Agent 12 | Proposal mount announce | open |
| A11Y-DE-011 | 1.3.1 | Agent 12 | Trend summary | open |
| A11Y-DE-012 | 4.1.2 | Agent 12 | Proposal button hints | open |
| A11Y-DE-013 | 3.3.2 | Agent 12 | Empty weight save gate | open |

---

## 7. Patched files (this pass)

- `front/src/ui/NutritionCheckin.tsx` — submit gate, radiogroup labels, keepAccessible
- `front/app/nutrition/FoodScreen.tsx` — weight error state, checkbox disabled, field onChange
- `front/src/ui/Checkbox.tsx` — optional `disabled` prop + AT state
- `front/src/ui/Banner.tsx` — grouped alert/text + hide duplicate message
- `front/src/ui/TrendMini.tsx` — header role on title
- `front/src/i18n/locales/en/nutrition.json` + `es/nutrition.json` — submit hints, weight error
- `front/src/i18n/locales/en/training.json` + `es/training.json` — proposalReasonRecovery

---

## 8. Testing record

| Tool / scenario | Result |
| --------------- | ------ |
| axe-core / Lighthouse | N/A (React Native) |
| Token contrast pass | Pass (inherits Slices A/B/C) |
| Keyboard (external) | **Not run** (A11Y-013 open) |
| TalkBack / VoiceOver | **Not run** (recommended pre-store) |
| Manual: nutrition Save gated | **Pass** (code review) |
| Manual: invalid weight error | **Pass** (code review) |
| Manual: proposal recovery copy | **Pass** (en/es strings) |

---

## 9. Sign-off

| Criterion | Status |
| --------- | ------ |
| WCAG 2.2 AA target documented | Yes |
| Critical / Serious closed | **Yes** (A11Y-DE-001 … DE-005) |
| Block release | **No** |
| Device SR recommended | Yes, before store submission |
