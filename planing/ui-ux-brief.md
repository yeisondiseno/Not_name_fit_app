# UI/UX Brief — Not_name_fit_app

**Experience & Visual Design Brief (MVP) — v3**

| Field             | Value                                                                                                                                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Product**       | Not_name_fit_app — Recovery and body composition coach for Latin America                                                                                                                          |
| **Date**          | December 1, 2026 (v4 delta, §19) · November 11, 2026 (v3; supersedes v1 of July 22, 2026). v3 changes are marked **[v3]** and summarized in the box below. v4 changes are marked **[v4]** and live only in §19 |
| **Author / role** | Brand Strategy + UI/UX (design pipeline, agents 01–07)                                                                                                                                            |
| **Based on**      | `investigation/01_reporte_investigacion.md`, `investigation/02_plan_de_negocios.md`, `planing/PRD.md` v3, `planing/app-flow.md` v3, `planing/TRD.md`, `.claude/agents/01-brand-strategist.md` (+ 02–07, 09) |
| **Roadmap phase** | MVP (months 2–6), Android-first. v3 test cohort is **real clients in Colombia, in person, no A/B** (PO 2026-11-11); US is **design target / descriptive only**; **no iOS decision**, see §1.1 |
| **Repo status**   | The v2 flow is built (`front/src/ui/`, `front/app/`). **v3 is not built**; this brief is the design input for it. Component status (exists / new) is in §8.4                                      |

> **[v3] What changed in this version (Agent 09, November 2026).** Onboarding is now consent + one data step (sex, date of birth, weight, height, units); everything else moved into per-block mini-onboardings (Training, Food, Sleep). Navigation is `Today · Training · Food · Sleep`. Today is a **daily routine list**. Strength is a **guided, step-by-step session** with per-set logging and a rest timer. New surfaces: walk form, complementary checklist, rest confirmation, mesocycle closing card, place/equipment change, inventory picker, Units in Profile. Units, example foods and emergency numbers follow the **device region**, copy follows the **locale**; nothing assumes kg, cm or one country. Touch targets are **≥ 48 dp** (was 44). New: §1.1 platform/cohort risk, §8.4 component status, §10 rewritten, §12 and §13 extended, §18 contradictions with app-flow/PRD. Brand, color, typography, spacing and the recovery-band rules (§2, §4, §5, §6) are **unchanged** except the touch-target token.

> **[v4] December 1, 2026.** Fat-loss pivot. The delta is **§19 only** (component inventory, copy principles, accessibility). It supersedes the tab line in §10 and the Today hierarchy in §8.3 / §10.2 where §19 says so. Color, type and spacing tokens are unchanged. Flows are in `planing/app-flow.md` v4.

> **Purpose of this document.** This brief defines _how the app looks and feels_: brand foundation, experience principles, color, typography, spacing/layout, the component system, and the screen-by-screen UI/UX. It is the design source of truth that sits between the product docs (PRD/app-flow/TRD) and implementation. It resolves the brand direction from Agent 01 into concrete, buildable decisions for Agents 03–07 (color, typography, components, spacing, screen assembly). Every decision traces back to the research: _low friction, offline-first, honest about uncertainty, es and en with equal weight, wellbeing-safe, on mid-range phones._ **[v3]** The v1 wording "Spanish-first, Colombia, kg" no longer holds as an assumption: see §1.1.

---

## 1. Design north star

The product's core value is **one clear daily decision** — _"push hard today"_ or _"rest today"_ — expressed through the **recovery index (0–100)** and its **three semantic bands**. **[v3]** That decision now reaches the user as a **daily routine**: the list of what today holds (strength, core and mobility, walk, or rest), adjusted by the band. The index is the _why_ behind the list. Every visual and interaction decision serves that decision-first experience:

- The **Today** screen answers _"what do I do today, and why?"_ before showing any data: the routine list is the primary level, the index and its sentence explain it (§10.2).
- The minimum daily loop (sleep + check-in + session outcome) closes in **< 30 s** (the guided session itself lasts as long as the workout) and the app works **offline** (only the AI Coach and its proposals need a network).
- The tone is a **calm, warm, trustworthy coach** — not an aggressive "hustle" tracker, not a cold clinical dashboard.

> **Naming status:** the product still has **no final name** (Agent 01, Phase 0 is open). The wordmark slot is a placeholder; the design system must accept the final name later without rework. All references here use `Not_name_fit_app` as a placeholder.

### 1.1 Platform and cohort assumptions — locked cohort, open iOS **[v3]**

v1 of this brief assumed **Android, Colombia, es-CO, kg/cm, a 44 px touch target**. **PO decision 2026-11-11** (`lean/learning-log.md` addendum; PRD A-022 / Q-V3-02 / Q-V3-11 closed): the **real-client test stays in Colombia** (es-CO, Android mid-range). The **US** (English copy, imperial units, US example foods and emergency numbers) is a **design target and descriptive cohort only** — built in the UI, **not** the measured cohort for EXP-003, G1 or G2. **No iOS platform decision** is taken now (NFR-10: React Native ready for iOS without a rewrite; iOS not published). A-022 remains deferred/descriptive until evidence exists. What this brief does:

- **Stays platform-neutral where it can.** Every screen in §10 is specified without a native-only pattern. `Sheet`, `Button`, date entry and the rest timer are specified by behavior, not by the Android widget.
- **Keeps what is Android-specific in one place.** The list below is what would change if the PO later picks iOS, so that decision does not reopen the whole brief.

| Area | Assumed today (Android) | If iOS is chosen (to design then) |
| ---- | ----------------------- | --------------------------------- |
| Back navigation | Hardware/gesture back; every step has an in-screen Back too | No hardware back: the in-screen Back and swipe-back must be the only path; confirm the session-exit sheet works with swipe-back |
| Date of birth | Platform date dialog | Inline/compact date picker; same field, same range, same spelled-month display |
| Rest timer | Countdown in app, vibration at the end | iOS suspends the app in the background: the timer must be computed from timestamps, and the end-of-rest cue needs a local notification and a haptic; vibration patterns differ |
| Screen reader | TalkBack | VoiceOver: re-verify `adjustable` stepper actions, live regions, focus order after sheets |
| Text scaling | Android font scale | iOS Dynamic Type steps; re-verify the 200 % layouts (§12) |
| Chrome | Material list rows, Android elevation, snackbar | Safe areas and home indicator, native-feel sheets, shadow elevation (the §6.3 helper already covers both) |
| Permissions | Notification permission is a runtime prompt on Android 13+ | Same prompt, different timing rules; ask in context (morning check-in, rest timer), never at first launch |
| Touch target | 48 dp | 48 dp also satisfies the 44 pt iOS guideline, so no token change |

- **Cohort (R9, locked).** Real-client metrics are read on **Colombia only**. US data is **descriptive only** and is never pooled with the Colombian cohort. Imperial units + English copy ship as a **design target** (device-region defaults) but are **not exercised** by the measured cohort (Colombia defaults to metric). The **positioning line in §2.2 ("Latin American athletes")** stays the brand direction; any US segment pivot is an Agent 26 call with evidence, not a design reopen.
- **Region is not language.** An es-speaking user on a US device gets Spanish copy, imperial units, US example foods and 911/988; an English user on a Colombian device gets English copy, metric units, LatAm example foods and 123. Design and copy must never couple the two (§13).

---

## 2. Brand foundation (from Agent 01)

The visual/UX language must express this brand core. These are direction, not decoration.

### 2.1 Personality & archetype

- **Aaker personality:** primary **Sincerity** (honest, warm, wellbeing-first, transparent about uncertainty); secondary **Competence** (reliable, knowledgeable coach).
- **Jung archetype:** **The Caregiver** (protects recovery, prevents burnout/injury) with a secondary **Sage** (translates signals into understanding). Explicitly **avoid the Hero/"hustle"** archetype the fitness sector overuses.

### 2.2 Positioning

> "For Latin American athletes who train consistently, [name] is the recovery coach that turns your sleep, training, and daily check-in into one clear decision — push hard or rest today — because it detects accumulated fatigue before a plateau or injury does."

### 2.3 Brand attributes → design implications

| Attribute                  | What it means visually / experientially                                    |
| -------------------------- | -------------------------------------------------------------------------- |
| **Trustworthy**            | Legible, stable, no false precision; ranges + confidence when data is thin |
| **Calm**                   | Generous breathing room, muted-but-warm palette, restrained motion         |
| **Supportive**             | Rest framed as a _good_ outcome; never punish a red day visually           |
| **Clear**                  | One number, one decision, one sentence; strong hierarchy                   |
| **Motivating (not pushy)** | Encouraging copy, no shaming, no aversive notifications                    |
| **Warm-human (LatAm)**     | Humanist type, warm neutrals, informal-professional _tú_ in Spanish        |

**Era reference:** contemporary wellness / **calm-tech**. **Avoid:** clinical/cold medical look, aggressive gym/hustle aesthetic, falsely precise tech-bro dashboards.

### 2.4 Voice & wellbeing guardrails (design-relevant)

- **Address:** informal-professional **tú** in `es`; standard **you** in `en`.
- **Canonical lexicon:** _índice de recuperación · descanso / carga · check-in · coach_. Avoid clinical/diagnostic wording.
- **Wellbeing is a positioning pillar, not a disclaimer:** non-aversive language, healthy ranges, no reinforcement of extreme goals, no body/food shaming; honesty about uncertainty ("estimación de baja confianza").
- **Tone by surface:** reassuring in notifications, encouraging-not-pushy in the Coach, **calm in red-band messages**.
- Every decision must hold in **both `es` and `en`** — verify tone and string length survive translation. **[v3]** `es` is neutral Latin American Spanish (_tú_, no Colombia-only idioms) because it can be shown on a US device; the PRD still names the locale `es-CO`.
- **[v3] Training and food guardrails (copy and visuals):** no guilt, no streak or "you broke it" language; **rest and recovery days are progress** and are shown with a positive/neutral state, never as a miss; a skipped or partial session is neutral; no "burn", "earn", "make up", "good/bad food" wording and **no kcal anywhere** in walk or food surfaces; no body or weight shaming. Full rules and es/en samples in §13.1.

---

## 3. Experience principles (UX laws)

Anchored to the research (§4, §6), PRD §5, and `app-flow.md` §1.

1. **Decision over dashboard.** Today answers "push or rest?" first; raw data is secondary.
2. **Minimum friction > completeness.** Close the day in a few taps ("Same as yesterday", "Didn't train today"). Users who spend >10 min/day logging are 3× more likely to churn (research §4.3). Every screen and tap must justify itself.
3. **Offline-first / Doherty threshold (<400 ms).** The index is computed locally and updates optimistically after a log; never block on the network.
4. **Fitts's Law.** Primary actions and log shortcuts are large and bottom-reachable (thumb zone); touch targets **≥ 48×48 dp** **[v3: was 44; matches `theme.layout.touchTarget` and PRD NFR-08]**. In a guided session, hands are sweaty or holding weights: the set row and the rest-timer controls are the largest targets in the app (§10.4).
5. **Hick's Law.** The check-in is 3 short scales; Today is not overloaded; **[v3]** Today has **one primary CTA** (the first pending routine item) and each guided-session screen shows one thing to do.
6. **Jakob's Law.** Familiar mobile patterns (bottom tabs, bottom sheets, pull-to-refresh) — don't reinvent.
7. **Honesty about uncertainty.** Missing data ⇒ low-confidence estimate, never a fake exact number.
8. **Wellbeing, `es` and `en` with equal weight.** Non-aversive copy, healthy ranges; both locales shipped from day 1. **[v3]** No assumption of one country: units, example foods and emergency numbers come from the device region (§13).
9. **Accessibility by default.** AA contrast, legible text, meaning never carried by color alone.
10. **[v3] Ask at the moment of need, never twice.** The first launch asks 4 data points; each block (Training, Food, Sleep) asks only what it needs, the first time it is opened. A question already answered (health check, goal, units) is read, never re-asked. Safety screens are never skippable; everything else says "Skip" in plain words.
11. **[v3] Say what we assumed.** Plans, anchors and loads state their assumptions in the user's own units and terms ("dumbbells of 10, 15 and 20 lb", "based on 3 meals a day") so an estimate never reads as a promise.

---

## 4. Color system (Agent 03)

Colors live as **semantic tokens** in `front/src/ui/theme/colors.ts` (typed TS, consumed via `useTheme()`), with **key-identical light and dark maps**. Dark mode is **first-class** (users log at night). Components never hardcode hex.

**Brand palette:** triadic harmony — **cyan** `#4CE0ED` (primary) · **magenta** `#ED4CE0` (secondary) · **lime** `#E0ED4C` (tertiary). Energetic yet wellbeing-safe; distinct from the recovery-index bands (§4.1).

### 4.1 The recovery-index band system (product-critical)

The single most important color decision. The index maps to three bands, each carrying a decision:

- 🟢 **Green — "push hard today":** a **calm, confident** positive. Avoid neon/toxic green — it is reassurance, not a video-game reward.
- 🟡 **Yellow — "moderate load / listen to your body":** caution without alarm.
- 🔴 **Red — "rest today or light session":** must read as **supportive rest guidance, NOT error/danger**. Use a **warm terracotta/coral**, semantically and visually distinct from the destructive `danger` red. A rest day is a healthy outcome — **never punish it visually**.

**Hard rules for bands:**

- **Never rely on hue alone.** Every band pairs **color + icon + text label** (≈8% of men have red/green deficiency; the whole product hinges on these three states).
- Keep `bandGreen` ≠ `success` and `bandRed` ≠ `danger`, both visually and semantically. "Rest" must never look like "error".
- **Brand colors ≠ band colors.** Never tint the logo or chrome with a band color. `tertiary` (lime) ≠ `bandYellow` — different semantic roles.
- Band fills behind text must meet AA contrast against their `onBand*` foreground.

### 4.1.1 Brand palette & 60-30-10 rule

Apply the **60-30-10** proportion across brand-colored UI (neutrals carry a subtle primary cyan tint for cohesion):

| Share | Token | Role in UI |
| ----- | ----- | ---------- |
| **60%** | `primary` | Main CTAs, active tabs, slider thumb, trend bars, user chat bubbles, focus ring, pillar shortcut icons, **subtle cyan tint in neutrals** (`backgroundMuted`, `border`) |
| **30%** | `secondary` | Secondary buttons (border + text), Coach CTA, segmented-control selection, assistant chat bubble border, nutrition chip active state |
| **10%** | `tertiary` | One accent per screen max — latest trend bar, coach messages-remaining meta, sparing highlights |

Use `*OnSurface` tokens for text/icons on light `background`/`card` (darker derivatives of the same hue, WCAG ≥ 4.5:1). Use base `primary`/`secondary`/`tertiary` for fills; use `onPrimary`/`onSecondary`/`onTertiary` for text on those fills.

### 4.2 Semantic token map (locked — WCAG validation in §4.3)

**Brand primary is vibrant cyan — it is NOT the same as the green band.**

| Token                  | Light     | Dark      | Purpose                                               |
| ---------------------- | --------- | --------- | ----------------------------------------------------- |
| `background`           | `#FFFFFF` | `#0F1417` | Screen canvas (dark ≠ pure black → avoid OLED smear)  |
| `backgroundMuted`      | `#F0FCFD` | `#141A1E` | Secondary surface (primary cyan tint)                 |
| `card`                 | `#FFFFFF` | `#1A2127` | Cards (dark card **lighter** than canvas → elevation) |
| `foreground`           | `#111827` | `#ECEFF2` | Primary text                                          |
| `foregroundMuted`      | `#5B6472` | `#A7B0B8` | Secondary text                                        |
| `foregroundFaint`      | `#9AA3AF` | `#6C767E` | Hints, meta                                           |
| `primary`              | `#4CE0ED` | `#4CE0ED` | Brand cyan — CTAs, active chrome                      |
| `primaryPressed`       | `#3BC4D0` | `#3BC4D0` | Pressed state                                         |
| `onPrimary`            | `#04211F` | `#04211F` | Text/icon on primary fill                             |
| `primaryOnSurface`     | `#087880` | `#4CE0ED` | Primary hue on light/dark surfaces                    |
| `secondary`            | `#ED4CE0` | `#D945D4` | Brand magenta — supporting accents                    |
| `secondaryPressed`     | `#D43BC8` | `#C038BE` | Pressed state                                         |
| `onSecondary`          | `#2A0428` | `#2A0428` | Text/icon on secondary fill                           |
| `secondaryOnSurface`   | `#B832A8` | `#ED4CE0` | Secondary hue on surfaces                             |
| `tertiary`             | `#E0ED4C` | `#CAD643` | Brand lime — sparing highlights                       |
| `tertiaryPressed`      | `#C8D43B` | `#B5C03A` | Pressed state                                         |
| `onTertiary`           | `#2A2E04` | `#2A2E04` | Text/icon on tertiary fill                            |
| `tertiaryOnSurface`    | `#6B7514` | `#E0ED4C` | Tertiary hue on surfaces                              |
| `bandGreen`            | `#2E9E6B` | `#4CB98A` | "Push hard today"                                     |
| `onBandGreen`          | `#FFFFFF` | `#04211A` | Text on green band                                    |
| `bandYellow`           | `#D9A400` | `#E7BE3A` | "Moderate / listen to your body"                      |
| `onBandYellow`         | `#3A2E00` | `#241C00` | Text on yellow band                                   |
| `bandRed`              | `#C4553B` | `#E07A62` | "Rest today" — warm terracotta (reassuring)           |
| `onBandRed`            | `#FFFFFF` | `#2A0F08` | Text on red band                                      |
| `success`              | `#2E9E6B` | `#4CB98A` | Real success feedback (distinct role from bands)      |
| `warning`              | `#D9A400` | `#E7BE3A` | Real warning feedback                                 |
| `danger`               | `#DC2626` | `#F87171` | **Destructive/errors ONLY** — never the rest band     |
| `info`                 | `#2563EB` | `#60A5FA` | Informational                                         |
| `border`               | `#E0F7FA` | `#243038` | Hairlines (primary cyan tint in light)                |
| `borderStrong`         | `#C8EFF4` | `#2E3A42` | Stronger separators                                   |
| `focusRing`            | `#4CE0ED` | `#4CE0ED` | Focus indicator (≥ 3:1)                               |

> Palette hex values are **locked**. Agent 03 must still produce a full WCAG report (§4.3) in both themes with **no FAIL** before release.

### 4.3 Accessibility validation (non-negotiable)

| Combination                      | Min ratio | Standard            |
| -------------------------------- | --------- | ------------------- |
| Body text on surface             | 4.5:1     | WCAG AA             |
| Large text (≥ 18px bold / 24px)  | 3:1       | WCAG AA             |
| UI elements / icons / focus ring | 3:1       | WCAG AA (SC 1.4.11) |
| Aspirational body text           | 7:1       | WCAG AAA            |

- Validate **every real pair** in light AND dark: `foreground/background`, `foregroundMuted/card`, `onPrimary/primary`, `onSecondary/secondary`, `onTertiary/tertiary`, each `*OnSurface/background|card`, each `onBand*/band*`, `danger/background`, `focusRing/surface`, `border/adjacent`.
- Simulate **protanopia, deuteranopia, tritanopia**: confirm the three bands stay distinguishable **with their icons/labels** even with hue removed; confirm `tertiary` ≠ `bandGreen` when both appear (trend + band pill). In trend charts, distinguish series by **shape/label, not hue**.

### 4.4 Dark mode (designed, not auto-inverted)

- Dark canvas near `#0F1417` (never pure black).
- Elevation via **luminance steps** (card lighter than canvas) + `elevation`, not heavy shadows (Android shadows are weak/harsh).
- Slightly reduce band saturation and lift lightness so bands stay legible on dark.
- Follow the OS via `useColorScheme()` with an **in-app override stored in Profile**.

---

## 5. Typography (Agent 04)

Type lives in `front/src/ui/theme/typography.ts`, loaded via `expo-font` / `@expo-google-fonts`, consumed through `useTheme()` and a shared `<Text>` wrapper. The **recovery-index number** is the product-critical typographic surface.

### 5.1 Family selection

- **Humanist sans**, approachable and legible on **mid-range Android at small sizes / low DPI**, with full **Latin + Spanish diacritics** and a strong **tabular figure** set.
- Defaults (validate with Agent 01): **Plus Jakarta Sans** (display / index number, headings) + **Inter** (body / UI). A single family across weights is acceptable and often preferable (smaller bundle, faster cold start < 3 s).
- **Never exceed two families**; a second family needs a bundle-size justification.

### 5.2 Type scale (base 16px, ratio ≈ 1.2, + oversized index step)

| Token     | Size (px) | Usage                                            |
| --------- | --------- | ------------------------------------------------ |
| `index`   | 64        | Recovery-index number on Today (tabular figures) |
| `display` | 34        | Screen hero                                      |
| `h1`      | 28        | Screen titles                                    |
| `h2`      | 22        | Section headers                                  |
| `h3`      | 18        | Card titles                                      |
| `bodyLg`  | 17        | Emphasized body                                  |
| `body`    | 15        | Default body on mid-range screens                |
| `label`   | 13        | Labels                                           |
| `meta`    | 12        | Timestamps, meta                                 |
| `micro`   | 11        | Sparingly; **never below 11 for real text**      |

**Line heights:** `tight 1.1` (index/display) · `snug 1.25` (headings) · `normal 1.4` (labels) · `body 1.5` (paragraphs).

**Weights:** map "semi/bold" to the **loaded font family** (e.g. `Inter_600SemiBold`), not bare `fontWeight` — on Android `fontWeight` alone is unreliable.

### 5.3 Numeric surfaces — tabular figures (mandatory)

The index number, logged hours/RPE, durations, and history values **must not jitter** as digits change:

- Apply `fontVariant: ["tabular-nums"]` on numeric `<Text>`.
- **Right-align** numbers in columns/history rows.
- Keep unit + number in the same `<Text>` to avoid awkward wraps.
- Provide a **`<Num>`** helper (tabular figures + display/body family) for the index and all logged values.

### 5.4 Accessibility & Dynamic Type

- Keep `allowFontScaling` **on** for body/labels (respect OS font scale).
- Cap the giant index with `maxFontSizeMultiplier` (≈ 1.3) so layout doesn't break, but never disable scaling for readable text.
- Body target **15px**; minimum real text **11px**; line-height ≥ 1.4 for body.
- Verify Spanish accents and `¿ ¡` render in **every weight** before locking.

---

## 6. Spacing, layout & elevation (Agent 06)

Spatial tokens live in `front/src/ui/theme/spacing.ts` on an **8pt rhythm** (4pt half-step), matching the identity grid.

### 6.1 Tokens

**Spacing:** `xs 4 · sm 8 · md 12 · lg 16 (default screen H-padding) · xl 20 (card padding) · 2xl 24 · 3xl 32 · 4xl 48`.

**Radius:** `sm 8 · md 12 · lg 16 (cards) · xl 24 (sheets / recovery-index card) · pill 999`.

**Layout:** `screenPaddingH 16 · tabBarHeight 56 (+ bottom inset) · touchTarget 48 · contentMaxWidth 640`. **[v3]** `touchTarget` is **48** (v1 said 44; `front/src/ui/theme/spacing.ts` already uses 48 and PRD NFR-08 requires ≥ 48 dp). Gap between adjacent targets ≥ `sm` (8). The guided-session set row and rest-timer buttons use `touchTarget × 1.25` (60) as a comfortable minimum, not a requirement.

**zIndex:** `base 0 · sticky 10 · tabBar 20 · banner 30 (offline/sync) · sheet 40 · modal 50 · toast 60`.

### 6.2 Principles

- **Space communicates intent:** proximity ⇒ relationship, separation ⇒ contrast, proportion ⇒ hierarchy, rhythm ⇒ predictability, **breathing room ⇒ calm** (wellbeing brand).
- **Internal ≤ external:** a component's inner padding ≤ the gap to its siblings (document exceptions inline).
- **No magic numbers** in components — everything derives from tokens.

### 6.3 Safe areas, keyboard & elevation

- `SafeAreaProvider` + `useSafeAreaInsets()`; never hardcode status-bar / home-indicator offsets.
- The tab bar reserves `tabBarHeight + insets.bottom`; scroll content adds bottom padding so nothing hides behind it.
- Logging forms and the Coach input use `KeyboardAvoidingView` (with `keyboardVerticalOffset`).
- Portrait-locked MVP (confirm in `app.config.ts`).
- Elevation via a **cross-platform helper** (iOS `shadow*` + Android `elevation`); prefer **luminance steps** in dark mode.

### 6.4 Breakpoints (device size via `useWindowDimensions()`)

| Range             | Behavior                                                |
| ----------------- | ------------------------------------------------------- |
| `small < 360`     | Tighten H-padding to `md` (12); single column           |
| `regular 360–599` | Default (`screenPaddingH` 16)                           |
| `large ≥ 600`     | Cap at `contentMaxWidth`, center; may show 2-col trends |

---

## 7. Layout recipes

Reusable screen skeletons (extract to `front/src/ui/layout/` when reused 3+ times):

| Recipe         | Composition                                                                     |
| -------------- | ------------------------------------------------------------------------------- |
| `ScreenScroll` | `SafeAreaView` + `ScrollView`, `screenPaddingH`, bottom inset + tab-bar padding |
| `Stack`        | Vertical `View` with `md`/`lg`/`2xl` gap tokens                                 |
| `Row`          | `flexDirection: row`, aligned, gap                                              |
| `TodayScreen`  | **[v3]** Header (avatar, date, one-line decision + `BandPill`) → **RoutineList** (level 1, the only primary CTA) → `RecoveryIndexCard` + Sleep/Food rows + Coach action (level 2) → accumulated data (level 3) |
| `PillarScreen` | Header (title + status) → primary "log today" → trend/history below             |
| `Sheet`        | Bottom sheet for quick logging (`radius.xl` top corners, drag handle)           |
| `WizardScreen` | **[v3]** One question per screen for onboarding and the mini-onboardings: progress label, title, content, **sticky bottom action bar** (Continue; Back always present in the header). Exists as `OnboardingScaffold` (`front/src/onboarding/`); reuse, do not fork |
| `StepScreen`   | **[v3]** Guided-session screen: sticky header (exercise and set progress, pause), scrollable content, **sticky bottom action bar** holding the one next action. Content never sits under the bar (`bottom inset + bar height` padding) |

---

## 8. Component system (Agent 05)

The accessible catalog lives under `front/src/ui/`, driven by the theme and consumed via `useTheme()`. Style via `StyleSheet` + tokens — **no Tailwind/CSS/className, no hardcoded hex/sizes**. Follow `.claude/rules/code-patterns.mdc` (arrow functions, import order, component body order, no `switch-case`, no `useEffect` for derived state, files ≤ 250 lines).

### 8.1 Product-defining components

| Component                   | Purpose                                                                                                             |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| **`<RecoveryIndexCard />`** | Today hero: big `<Num>` 0–100 + band color + one-sentence recommendation + **confidence** indicator. See §8.3       |
| **`<BandPill />`**          | Green/Yellow/Red status with **icon + label + color** (never hue alone); reused on Today, history, notifications    |
| **`<CheckinScales />`**     | The ~15 s daily check-in: 3 short scales (energy, mood, soreness) as big, thumb-friendly segmented controls/sliders |
| **`<SleepLogForm />`**      | Hours + quality (1–5) with one-tap **"Same as yesterday"**                                                          |
| **`<WorkoutLogForm />`**    | Type (strength/cardio/sport/other) + duration + **RPE 1–10**, with **"Didn't train today"**. **[v3]** Now the **free log** only ("Log another activity"); plan sessions use the guided session (§10.4) |
| **`<NutritionCheckin />`**  | "How did you eat today?" short scale + optional hydration (lightweight — no calorie counting/photo in MVP)          |
| **`<TrendMini />`**         | Simple 7–14 day trend (bars/dots), no heavy charts; distinguish by shape + label, not hue                           |
| **`<CoachChat />`**         | Chat bubbles + input + **daily cap** state + **offline** fallback (index stays visible)                             |
| **`<PillarShortcut />`**    | Quick "log now" shortcuts on Today, surfaced by what's missing today                                                |

### 8.2 Shared primitives

`<Button>` (primary/secondary/ghost/destructive; **≥48 dp targets**; loading/disabled), `<TextField>` (label + error + helper, RHF-friendly), `<SegmentedControl>` / `<Slider>` (scales/RPE), `<Card>`, `<Sheet>` (bottom sheet for logging), `<Skeleton>`, `<EmptyState>`, `<Toast>` / `<Banner>` (incl. **offline banner** + sync status), `<TabBar>` icons. Plus `<Text>`, `<Num>`, `<Logo />` from Agents 02/04.

> **Compose, don't fork:** reuse `<Card>` everywhere; never create `<TodayCard>`/`<SleepCard>` variants.

### 8.3 `<RecoveryIndexCard />` — special rules (product core)

- Number via `<Num>` (tabular); band via `<BandPill>` (color + icon + label); a **one-sentence** natural-language reason ("you've had 3 nights below your baseline sleep").
- **Honesty about uncertainty:** when inputs are insufficient, show a **range / low-confidence** state, not a fake exact number.
- **Rest is a good outcome:** the red "rest today" band uses supportive copy + terracotta color — **never alarm styling**.
- **Offline-first:** renders from the locally computed index; if the server reconciles a different value later, update **calmly** (no error UI).
- **Never tint the logo or chrome with a band color** (bands carry state meaning).
- Visual hierarchy on Today **[v3, replaces the v1 hierarchy]**, per app-flow §5:
  - **Level 1:** the **routine list** (one row per item, one primary CTA). The decision stays visible at this level as one line in the Today header: `BandPill` + the one-sentence reason (e.g. "Yellow day: same loads, a little less volume").
  - **Level 2:** `RecoveryIndexCard` (number, band, sentence, confidence; medium weight, no longer the hero), Sleep and Food rows, Coach action, check-in entry (until Q-V3-09 is decided).
  - **Level 3:** accumulated data (plan progress, weight trend, per-pillar summary), confidence note, timestamps.
- The v1 "index number is the hero" rule is retired for Today; the card keeps every other rule above (honesty, rest-as-good, calm updates, no tinted chrome).

### 8.4 v3 component catalog — what exists in `front/src/ui/` and what is new **[v3]**

Status was checked against the repository on November 11, 2026. **No code is specified here**: this is the design contract each component must meet. File location follows the existing split: generic pieces in `front/src/ui/`, feature compositions in `front/src/today/`, `front/src/training/`, `front/src/onboarding/`. Files stay ≤ 250 lines (`code-patterns.mdc`), so the larger ones (`InventoryPicker`, the guided session) are built from the parts below, not as one file.

**A. Exists and is reused as is**

`Button` · `Card` · `Text` · `Num` · `Banner` · `SyncStatusBanner` · `Snackbar` · `Skeleton` · `EmptyState` · `SegmentedControl` (radio group; also the unit toggle, minutes/steps toggle, sex, goal, days, minutes, RIR) · `Slider` (session RPE) · `TextField` · `TimeStepper` (Sleep baseline) · `SwitchRow` (yes/no inventory items, weight tracking) · `Checkbox` (consent) · `WeekdayChips` (training weekdays, recurring activities) · `BandPill` · `BandMeter` · `RecoveryIndexCard` · `CheckinScales` · `SleepLogForm` · `NutritionCheckin` · `WorkoutLogForm` (free log) · `TrendMini` · `CoachChat` · `PillarShortcut` · `OnboardingProgress` · layout `Row`, `Stack`, `ScreenScroll` · `OnboardingScaffold` (`front/src/onboarding/`, the `WizardScreen` recipe) · `ProposalCard` (`front/src/training/`, **coach** proposals only).

**B. Exists but must change**

| Component | Change | Why |
| --------- | ------ | --- |
| `ListRow` | Replace the boolean `done` with a `status` (`pending`, `inProgress`, `done`, `adjusted`, `partial`, `skipped`, `rested`, `locked`); add a trailing status slot (icon **and** text label). Keep `emphasized` for the one primary item | Base of the routine item row; the routine has more states than done/not done |
| `NumberStepper` | It already sets an `accessibilityValue` text; verify the `adjustable` role and increment/decrement accessibility actions and add them if missing; add hold-to-repeat and optional tap-to-type. The `unit` prop stays display-only | Weight, height, reps and minutes steppers in both unit systems (§12) |
| `YesNoRow` | Generalize to N options (Yes / No / **Prefer not to say**; Yes / No / **Doesn't apply**) keeping the radiogroup semantics and the "unanswered" announcement | Food F4 and P1 rows |
| `ChipMultiSelect` | Add an **exclusive** option ("None"), an **Other** chip with a 40-character text field, and the option to hide options excluded by an earlier answer | Food F1, F2, F3; pain-area picker |
| `Sheet` | Add a non-dismissable mode (no backdrop tap, no drag) for safety messages; keep `accessibilityViewIsModal` and focus return | "Pain" and "Why?" sheets must be dismissable, the in-session safety stop must not |
| `RecoveryIndexCard` | Add a medium-weight variant for Today level 2; no change to number, band, sentence, confidence rules | Index is no longer the hero (§8.3) |
| Session dots (inside `TodayAccumulatedSection`) | Extract to `SessionDots`; add `partial` and `replaced` to the existing `done / adjusted / skipped / upcoming`; every dot keeps icon + accessible name | Outcome now includes `partial` and `replaced` |
| `YearPicker` | Retire from onboarding and Profile (it only captures a year) | Replaced by `DateOfBirthField` |

**C. New components**

| Component | Purpose and contract | Built on |
| --------- | -------------------- | -------- |
| `RoutineList` | Today level 1. Ordered list of today's items; the first pending item carries the only primary CTA; renders the "Day closed" header and the "Set up your training" card when the Training setup is not done (§10.2) | `Card`, `RoutineItemRow`, `SetupTrainingCard` |
| `RoutineItemRow` | One routine item: kind icon + title + supporting line + status (icon **and** text). Kinds `strength`, `complementary`, `walk`, `rest`, `lightActivity` | `ListRow` (modified) |
| `SetupTrainingCard` | "Set up your training" card with one primary CTA; also the Locked state of the Training tab | `Card`, `Button` |
| `DateOfBirthField` | Required date field: spelled-month display in the active locale (e.g. "March 4, 1990" / "4 de marzo de 1990"), opens the platform date picker, range = plausible adult-and-older window, no default selected, inline error | `TextField`-style field + platform picker |
| `UnitNumberField` | Numeric field with an **editable unit**: variants `weight` (lb or kg), `height` (ft + in, or cm), `load` (unit of the item), `plain`. Stepper ±, tap-to-type to 0.1, the unit is shown inside the same text node as the number, and a `UnitToggle` (a `SegmentedControl` instance) sits on the data screen and in Profile → Units | `NumberStepper` (modified), `SegmentedControl`, `Num` |
| `InventoryPicker` | The equipment inventory (§10.3, T8): one block per item type, weights as removable chips in the user's unit with "Add weight", pair/single toggle for dumbbells, bar weight default (45 lb or 20 kg, editable), plate chips with quick-add suggestions, yes/no switches for bench, pull-up bar, chair/step and sturdy table, a fixed "Bodyweight" row, a live **coverage summary** (pulling tool, days covered) | `ChipMultiSelect` (modified), `UnitNumberField`, `SwitchRow`, `Card` |
| `AdjustmentNote` | The line "Adjusted for yellow: 2 sets removed, RIR 2–3" plus a "Why?" link that opens a `Sheet`; shown on the session overview and on every adjusted exercise | `Text`, `BandPill`, `Sheet` |
| `GuidedExercise` | Content of one exercise screen: name, `MediaSlot`, technique cues (3), sets × reps, suggested load, RIR target, tempo, the `SetRow`, secondary actions (Skip for now, Substitute, Ask the coach). Not called `ExerciseScreen`: that name already belongs to the v1 Exercise tab fallback in `front/app/exercise/` | `StepScreen` recipe, `SetRow`, `Card` |
| `MediaSlot` | Reserved area for a technique video or animation. **Q-V3-01 (is there a video, who makes it) is open**, so the slot must collapse to a static image, then to the 3 text cues, without moving anything else | `Card`, `Text` |
| `SetRow` | The log of one set: `LoadStepper`, reps stepper, state actions (**Done**, **I can't**, **Pain**, **Equipment**), and the **RIR** control that appears only when required (last effective set, or reps below the minimum); the set type label (Warm-up, Finding your weight, Working set) | `LoadStepper`, `NumberStepper`, `SegmentedControl`, `Button` |
| `LoadStepper` | Stepper whose steps are **the loads the user's inventory can actually make** (or the gym's ladder), not a fixed increment: − and + jump to the previous or next available load; "Other weight" opens type-in so a missing weight never blocks logging. Barbell loads show the total and a small "bar + plates" caption | `UnitNumberField`, `Num` |
| `RestTimer` | Countdown started by "Done": large tabular countdown, **Skip**, **+15 s**, the next set shown below, vibration/haptic and a visible state change at the end, computed from a timestamp so it survives backgrounding (§10.4, §12) | `Num`, `Button`, `Banner` |
| `WalkForm` | Minutes **or** steps of this walk (§10.6) | `SegmentedControl`, `UnitNumberField` (`plain`), `Button` |
| `ChecklistItem` | A complementary exercise row with two explicit outcomes, **Done** or **Skip**, plus 2–3 expandable cues | `ListRow`, `Button` |
| `RestConfirmation` | The one-tap "Rest done" surface (§10.7) | `Card`, `Button` |
| `ReferralCard` | One calm card for referral and safety messages (health check, pain triage, Food branches, in-session stop): icon + title + short text + region-keyed number when relevant. Tone token `info`/neutral, **never `danger`**, never a band color | `Card`, `Text`, `Icon` |
| `ClosingProposalCard` + `ReviewMetricRow` | The mesocycle closing card: summary card on Today and Training, full review screen with the user's own numbers, the proposed change, [Accept] [Not now] (§10.9). Reuses the Accept / Not now layout of `ProposalCard` | `Card`, `Button`, `ReviewMetricRow` |
| `PlanRevealCard` | Plan reveal content (name, days, weeks, phase, week structure, one "why" line, assumptions line, weekday picker). Today it is inline in `app/onboarding/PlanRevealScreen.tsx`; extract it and add the assumptions line and the weekday picker | `Card`, `WeekdayChips` |

**D. New icons needed** (the current `AppIcons` set has no equivalent; Agents 02/05 choose them, all must read at 24 dp and have an accessible name): rest item (distinct from `bandRed` leaf and the Sleep moon), walk, skip, partial, locked, timer, pain, swap/substitute, ruler/units. Do not reuse a band icon for a non-band meaning.

**E. Retired or replaced by v3** (stay in code until the replacement ships, as app-flow §5.1 notes for `nextAction.ts`): `NextActionCard`, `TodaySessionCard`, `YearPicker`, onboarding screens `BodyScreen`, `GoalScreen`, `HealthCheckScreen`, `WeekScreen`, `SleepBaselineScreen`, `PlanRevealScreen` (their content moves into the mini-onboardings, §10.3), and the feature-flag fallbacks `app/exercise/ExerciseScreen.tsx` (v1 Exercise tab, used when the guided flag is off), `NutritionScreenV1`, `TodayScreenV1` and `TodayScreenV2`. Whether to delete the fallbacks is a build decision, not a design one.

---

## 9. Identity & logo direction (Agent 02)

- **Type:** a **combination mark** (symbol + wordmark) once the name lands. The symbol must work standalone as the app icon and read at **48×48**.
- **Must communicate:** recovery/balance, trust, clarity, human warmth. **Avoid:** clinical/cold, aggressive gym/hustle, tech-bro dashboards.
- **Concept territories** (not final): a recharging energy arc, a rising-then-cresting wave (load → rest), a balance/equilibrium point, sun↔moon (activity↔sleep), concentric rings closing the sleep→recovery→training→nutrition loop, an upward-then-settling pulse line, a leaf/sprout (regeneration).
- **In-app `<Logo />`** via `react-native-svg`, colored from **theme tokens** (never hardcoded hex). **Never tint the mark green/yellow/red** — those are reserved for recovery bands.
- **Native assets** (app icon, adaptive icon foreground/background, splash, notification silhouette, Play Store graphics) duplicate hex literally with a `// synced with front/src/ui/theme/colors.ts` note (native pipelines can't read runtime tokens). Notification icon = flat white silhouette on transparent.
- The wordmark uses the display font from Agent 04, loaded via `expo-font`.

---

## 10. Screen-by-screen UI/UX (from `app-flow.md` v3) **[v3: rewritten]**

Navigation shell: **bottom tabs `Today · Training · Food · Sleep`** (es: `Hoy · Entreno · Comida · Sueño`; four items, Hick's law). **Profile** opens from the avatar at the top right of Today. **Coach** is an action row in Today, plus contextual entries from the session screen and from a proposal card. The check-in is a bottom sheet, not a tab. v1's `Today · Sleep · Exercise · Nutrition` shell is retired.

### 10.0 Conventions that apply to every screen below

Each screen below lists only what is **specific** to it. Everything here is the default; a screen that deviates says so.

| State | Rule |
| ----- | ---- |
| **Loading** | A `Skeleton` with the shape of the final content (rows for lists, a card for cards). No full-screen spinner. Anything computed on device (plan, index, closing review) targets < 400 ms; if it takes longer, keep the skeleton and the Back control live. |
| **Empty** | An `EmptyState`: one sentence on what will appear and **one** action that creates the first item. Never a blank area, never blame ("You haven't logged anything"). |
| **Error** | Inline, next to the field or card that failed, specific and calm, with a retry. Never lose what the user typed. Error color is `danger` **only** for destructive or failed actions, never for rest, skipped, partial or a red band. Error always has an icon + text. |
| **Offline** | Everything local keeps working: onboarding after the code, every mini-onboarding, plan generation, the guided session, logs, the closing review. Only the Coach, proposal generation and the first verification code need a network. A `Banner` appears **only** while sync is pending. A control that needs a network is **disabled with the reason in text** ("Coach needs a connection"), never hidden. |
| **Navigation** | Back is always available in the header of every wizard and step screen. Closing a wizard keeps the progress (saved per screen, server is the source of truth, local cache offline) and resumes at the saved screen. |
| **Primary action** | One primary `Button` per screen, in a sticky bottom bar on wizard and step screens (thumb zone, above the keyboard). Secondary actions are `secondary` or `ghost`. |
| **Safety screens** | Health check, Food F3/F4 and the in-session stop have **no Skip**. Optional screens use the plain words "Skip" or "Not now". |

### 10.1 Entry, consent and the data screen

**Welcome → Email or phone → One-time code** are unchanged from v1 (passwordless, email-first, a single path: the server decides whether the person is new or returning; there is no "log in vs register" choice). After the code the app routes only on the server response (onboarding state), never on a local flag.

**Consent screen** (exists: `ConsentScreen`). One screen, both locales: the data-use paragraph, a link to the privacy policy in the active locale, two required checkboxes (health-data consent; "I confirm I am 18 or older"), the **"I agree and continue"** button disabled until both are checked (with the existing hint "Requires both consents"), and the existing secondary **"I'm under 18"** action, which routes to Blocked. No card, no paywall.
- States: Loading (none, static) · Error: if the consent record cannot be saved, keep the user on the screen with "We couldn't save this. We'll try again; you can continue" and queue it (the consent timestamp and policy version must exist before any health data is reachable) · Offline: saved locally, synced on reconnect.

**Data screen — "About you"** (replaces the v1 three goal/days/sleep cards and the "Skip for now" pattern; **there is no Skip here**). Target ≈ 30 s. app-flow allows one screen or two short ones; this brief recommends **two short screens**, because a date picker, a sex control, a unit toggle and two steppers do not fit one 360 dp screen at normal font size without scrolling the primary action away. They map to the existing `AboutYouScreen` and `BodyScreen`; progress label "1 of 2", "2 of 2".

| Screen | Content (top to bottom) |
| ------ | ----------------------- |
| **1 of 2 · About you** | **Biological sex**: `SegmentedControl`, vertical, two options (female, male), **nothing preselected**; a short helper: "We ask because it changes safety and nutrition rules." **Date of birth**: `DateOfBirthField` (see below). Continue is disabled until both are set. "Prefer not to say" is **not** offered in v3 (Q-V3-12 is open; if the PO adds it, it becomes a third option in the same control, with no layout change). |
| **2 of 2 · Your body** | **Units**: a two-option `SegmentedControl` at the **top** ("lb · ft in" / "kg · cm"), **preselected from the device region** (US → imperial, anywhere else → metric; no location permission). Helper: "We picked this from your device. You can change it any time in Profile → Units." Then **Weight** and **Height** as `UnitNumberField`s in the selected unit: weight in lb or kg, height as **ft + in** (two linked steppers under one label) or **cm**. Continue enabled once both are inside their plausible range. |

- **Switching the unit on this screen** converts the number shown in the field to the new unit (display only) and keeps the field editable; nothing is re-asked. After saving, the value is stored as typed with its unit (PRD FR-A19).
- **Stepper behavior:** tap ± for one step, hold to repeat, tap the number to type it (to 0.1). Default and range per unit come from Agent 04 (`limits.ts` today only has kg/cm constants and needs imperial ones); the screen shows sensible starting values, not blank fields.
- **Date of birth** is a required field showing the date **spelled out in the active locale** ("March 4, 1990" / "4 de marzo de 1990"), never as 03/04/1990, so US and Latin American date orders cannot be confused. Tapping opens the platform date picker. The window is a plausible range (oldest allowed set by Agent 04); the picker opens near a sensible default year and **no date is selected until the user picks one**. The picker does **not** stop the user from choosing a date that makes them under 18: the gate is the Blocked screen, not a disabled control, and no inline hint tries to steer the answer.
- **Age is never asked separately**, here or anywhere else.
- States: Loading (none) · Error: inline under the field ("Choose a date", "Enter a weight between {min} and {max} {unit}") with `accessibilityState` invalid and a live announcement · Offline: step saved locally, resumes at the same screen on any device once synced.

**Blocked screen** (exists: `BlockedScreen`; v3 adds the date-of-birth trigger). Shown when the computed age on today's date is under 18 (the exact birthday is evaluated), or after "I'm under 18". Calm, adult-to-adult, no shame, no countdown to turning 18.
- Content: title "This app is for adults" / "Esta app es para adultos"; body "We can't create a plan for anyone under 18. The safest next step is a qualified coach, with a guardian involved." (existing copy, kept); two actions: **Delete my account** (`secondary`, existing double confirmation) and **Sign out** (`ghost`).
- **Never echo the date of birth** or any health value on this screen; no health answers are stored for a Blocked user.
- **No "edit my date" action** (it would turn the gate into a retry loop). The only way back is to delete the account and start again. A user who mistyped therefore pays friction, which is a **deliberate product choice for the PO to confirm** (see §18).
- States: Loading: the Delete button shows its loading state · Error: if the server delete fails the app still wipes the device and says "We removed your data from this phone. We couldn't reach our servers; try deleting again when you're online." (today the failure is silent) · Offline: same as Error, with the retry wording.

### 10.2 Today: the daily routine

Anchor screen. The day starts at **04:00 local**. Three levels (app-flow §5):

| Level | Content | Rules |
| ----- | ------- | ----- |
| **Header** | Avatar (Profile), the date, and **one line** with `BandPill` + the one-sentence reason (decision-first stays visible) | The line is the only place the band appears above the routine. Never tints chrome with a band color |
| **1 · Routine** | `RoutineList`: one `RoutineItemRow` per prescribed item, in the fixed order **Strength, Complementary, Walk, Rest** | The **first pending prescribed item** holds the **only primary CTA** on the screen (Von Restorff). Other rows are tappable rows, not filled buttons |
| **2 · Secondary** | `RecoveryIndexCard` (medium weight), **Sleep** and **Food** rows (log shortcuts, not routine items), Coach row, check-in entry | Sleep and Food rows read "Set up (about 90 s)" until their mini-onboarding is done. Check-in entry stays here until Q-V3-09 is decided (see below) |
| **3 · Accumulated** | Plan progress (`SessionDots`), weekly walk-day count, weight trend (only if opted in), per-pillar summary; closing-review card when due | Compact rows, muted text; each taps into its tab; no streaks, no "you broke your streak" |

**Routine item kinds** (what each row shows; **which kind appears on which day is decided only by app-flow §5.1** — day kinds `strength`, `complementary`, `walk`, `rest`, the band, and the weekly walk-day count; this brief does not restate or alter that rule):

| Item | Row title and supporting line | Opens | Notes |
| ---- | ----------------------------- | ----- | ----- |
| **Strength** | "Strength · {session name}" · "~{n} min · {type}" (type = normal, deload, yellow, red, minimal, limited) and the adjustment text when not green | Guided session overview (§10.4) | Locked with "Set up your training" until the Training mini-onboarding ends. On a red band it is the **red session**, not a Rest row |
| **Complementary** | "Core and mobility · 10–15 min" | Checklist (§10.5) | Never counted as a strength session |
| **Walk (full)** | "Walk · {target}" with the level's target in minutes (or steps of this walk), e.g. "Walk · 30 min" | Walk form (§10.6) | Prescribed on complementary and walk days. With `ed_signals` the row reads "Move if you feel like it" and shows **no target** |
| **Walk (short, optional)** | "Short walk · {target}" with `ghost` styling and an "Optional" tag | Walk form, prefilled with the short target | On strength days only; **never the primary CTA**, never keeps the day open, disappears once the weekly goal is reached, never on a red band |
| **Rest** | "Rest day" or "Rest today" · "Rest is part of the plan" | Rest confirmation (§10.7) | Appears for a planned rest day and for **rest by band**. In both cases the copy is the same calm line |
| **Light activity** (ActiveLimited) | "Light activity today: {suggestion}" | Walk or mobility log | Replaces Strength; no day kinds, no levels, no weekly goal for these users |

**Row states** (every status is **icon + text label + tone**, never color alone; the same set feeds `SessionDots`):

| Status | Icon (new set, §8.4 D) | Label | Tone |
| ------ | ---------------------- | ----- | ---- |
| Pending | outlined circle | "To do" | neutral |
| In progress | partial ring | "In progress · resume" | primary |
| Done | check | "Done" | success |
| Adjusted | check + adjust mark | "Done · adjusted" | success |
| Partial | half-filled circle | "Partly done" | neutral-positive, **not** warning |
| Skipped | skip mark | "Skipped" | neutral muted, **never danger** |
| Rested | rest icon (not the band leaf, not the Sleep moon) | "Rested" | success: a completed state of equal weight to Done |
| Locked | lock | "Set up first" | muted |

- **"Set up your training" card** (`SetupTrainingCard`) replaces the whole routine list until the Training mini-onboarding is done: title "Set up your training", one line ("A few questions and your first plan is ready — about 3 minutes"), one primary CTA **"Set up my training"** that opens §10.3. The Strength row never shows as a locked list item in this state, so no second CTA competes.
- **Day closed:** when every prescribed item is done, adjusted, skipped or rested, the header reads **"Day closed. See you tomorrow"** and no CTA remains. The optional short walk never keeps a day open.
- **ActiveLimited:** the routine shows the light-activity row (and Rest); a medical-clearance confirmation in Profile restores the full routine.
- **Weekly walk row** (level 3): a **count up**, not a countdown: "3 walk days this week" with a muted "Goal: up to 5 · every walk counts" (the goal text and numbers come from app-flow §5.1; with `low_ea_signals` it reads "Goal: up to {n}"). The markers **only grow**: one filled marker per walk day, **no empty placeholder slots**, so it can never read as "2 left". No red or amber, no "behind". At week's end only the two neutral variants of app-flow §5.1 appear. With `ed_signals` the whole row, the goal and the end-of-week copy are **absent**. A walk of ≥ 10 min (or the steps equivalent) counts on **any** day, including the rest day, so the row also offers a quiet **"Log a walk"** action that opens the form with no prescribed target.
- **Check-in placement (Q-V3-09, open).** The check-in sheet is unchanged. Until the PO decides, keep a check-in shortcut in level 2 **and** keep the "next: check-in" continuation after saving sleep. If it moves inside Strength, a user with no strength day (or on a rest day) has no check-in entry: design the level-2 shortcut as the fallback in that case. Not decided here.
- **Loading:** skeleton rows in the shape of the routine, then the rest. **Empty (first day):** the index shows "available after your sleep and check-in" and the routine still shows today's items; the Sleep row is the nudge. **Error:** if today's plan cannot be read, an `EmptyState` "We couldn't load today. Your logs are safe." with a retry. **Offline:** all rows work; Coach row is disabled with "Coach needs a connection"; the sync `Banner` only while pending; a pending closing-review card still works.
- **Legacy:** `NextActionCard` and `TodaySessionCard` stay until `RoutineList` replaces them (§8.4 E).

### 10.3 Training mini-onboarding

Shown the first time the user opens the Training tab or taps a Strength, Complementary or Walk row. **Strength stays locked until it ends.** It is a `WizardScreen` flow: one question per screen, progress label ("Step n of N", N computed for the user's path, so it shrinks when the health check and goal are already known), Back always present, progress saved per screen, resumes where it stopped, works offline. Target: plan and today's routine visible **in under 3 minutes from first open**, so every screen is one decision.

```
T1 Health check ─▶ T2 Goal ─▶ T3 Experience ─▶ T4 Strength days + minutes ─▶ T5 Pain
   (read or ask)   (read or ask)                                                │
                                                                                 ▼
T9 Plan reveal ◀─ T8 Inventory (home only) ◀─ T7 Place ◀──────────────── T6 Other activity
```

| # | Screen | Content and controls | Specific rules and states |
| - | ------ | -------------------- | ------------------------- |
| **T1** | **Health check (PAR-Q)** | Seven `YesNoRow`s (the §4.2 wording, same screen as in Food), **no pre-selected answer**, Continue disabled until all seven are answered. The existing **"None of these apply to me"** button stays as a **fill action only**: it sets all seven rows to No **visibly**, announces "All 7 answers set to no" (live region), leaves every row editable, and does **not** advance; Continue still needs its own tap. (This is the UI/UX answer to Q-V3-13; the Training Coach confirms.) | **Read-or-ask:** if Food already holds the record, T1 is **skipped silently** (no screen, no repeated question). **No Skip.** Any Yes → the **limited path** (below). Error: "We couldn't save your answers. They're kept on this phone" · Offline: saved locally. Copy uses the referral phrasing of safety-guardrails §8, es and en |
| **T2** | **Goal** | Five options as a vertical `SegmentedControl` with a one-line plain description each: build muscle, recomposition, fat loss, health, performance. **Nothing preselected.** | **Read-or-ask** (skipped if Food set it). No "ideal body" imagery, no before/after, no weight in the descriptions. Fat loss gets the same visual weight as the others |
| **T3** | **Experience** | Three options (novice, intermediate, advanced) with a plain-language descriptor each (descriptors and thresholds owned by the Training Coach; the designer does not invent them) | Required |
| **T4** | **Strength days and minutes** | **"How many days a week can you do strength training?"** options **2 · 3 · 4** only (es: "¿Cuántos días a la semana puedes hacer entrenamiento de fuerza?"). Helper: "We add short core and mobility days, walks and one full rest day on top." Once an option is picked, a **one-line preview of the whole week** appears ("3 strength · 2 core and mobility + walk · 1 walk · 1 rest", from app-flow §5.1). Then **minutes per strength session** (the options of the existing `WeekScreen`) | The question counts **strength days only**; the user is **never asked total active days**. The minutes question applies to strength sessions only (complementary is fixed at 10–15 min, walks follow the level). Days above 4 are never offered. Copy never says "training days" for this question |
| **T5** | **Pain or injury** | `YesNoRow` "Do you have any pain or injury right now?"; if Yes, the area as `ChipMultiSelect` (shoulder, elbow/wrist, lower back, hip, knee, ankle, other), and a `ReferralCard`: "We'll avoid movements that load it, and a recovery specialist reviews your plan before it's created." | Q5 Yes in T1, or any area here, means a `physio-recovery` review **before the first plan**. How that review reaches an offline-first, on-device plan is not defined (§18); the screen shows a neutral pending state, never a blocking spinner |
| **T6** | **Other activity** | One of: none, running, team sport, CrossFit, physical job. For each recurring activity: weekdays (`WeekdayChips`), minutes, usual effort (easy / moderate / hard) | Each selected activity needs ≥ 1 weekday, minutes and effort before Continue. Plain "Skip" is not needed: "None" is an option |
| **T7** | **Place** | Two large options with icon + text: **Gym** and **Home**. Helper: "One place per plan. You can change it later in Profile." | One place per plan; no mixed mode in the test |
| **T8** | **Equipment inventory** (home only) | `InventoryPicker` (below). A gym user sees a one-line confirmation ("Full gym: machines, barbells, dumbbells, bench, pull-up bar") and **no inventory** | See below |
| **T9** | **Plan reveal** | `PlanRevealCard`: plan name, strength days per week, weeks in the mesocycle (test: 4), phase, **the week structure** (one row per weekday: day → session name or day kind → ~minutes), one "why" line, the **assumptions line in the user's own units**, a **strength-weekday picker** (`WeekdayChips`, preselected from the days chosen). CTA **"Start my plan"** → Today | The user picks **only the strength weekdays**; every other day is generated (no swap UI in the test). Complementary and walk days are labeled **"Easy day"** / **"Día suave"** and are never called "rest"; there is exactly one **Rest day**. Loading: skeleton card, no blocking wait (on-device generation). Error: "We couldn't build a plan with this equipment" with the specific reason and a button back to T8 or T4 · Offline: fully works. "Start my plan" sets the Training setup as complete |

**T8 — the equipment inventory (`InventoryPicker`).**

| Block | How it is entered |
| ----- | ----------------- |
| **Bodyweight** | A fixed, non-editable row ("Always available") so the user sees it counts |
| **Bands** | Chips light / medium / heavy (multi-select) |
| **Dumbbells** | The **exact weights** as removable chips in the user's unit, typed with "Add weight" (`UnitNumberField`, `load`); a "pairs / single" switch. **Adjustable dumbbells** are an open point (§18): the minimum-equipment rule mentions them but the inventory has no entry, so the designed fallback is "Adjustable: lowest, highest and step", which generates the same chips |
| **Kettlebell** | Exact weights, same chip entry |
| **Barbell and plates** | Bar weight (default **45 lb** or **20 kg** by unit, editable) and the plates available as chips; **quick-add suggestions** per unit (US: 2.5, 5, 10, 25, 35, 45 lb, flagged as an **unvalidated market assumption**, Q-V3-14; the metric set is not defined in app-flow and is for the Training Coach to give) |
| **Bench · Pull-up bar · Chair or step · Sturdy table** | `SwitchRow` yes / no |

- **Unit rule for equipment:** each weight is shown **exactly as typed, with its unit** ("10 lb"), even if the user later switches Units to metric; at most a small converted value sits in secondary text. This resolves, in the design, the app-flow wish that an American dumbbell set "does not turn into rounded kg values" (§1.5), and it is flagged in §18 because §1.5 also says "convert for display".
- **Live coverage summary** under the picker, updated as items change (a `Card` with text + icon, never color alone): "Pulling: yes (pull-up bar)", "Your equipment covers up to {n} strength days".
- **Validation messages (neutral, no blame, no purchase suggestion):**
  - *No pulling tool:* "With this equipment we can build a 2-day plan with a lighter stimulus. If you have a pull-up bar, a sturdy table, bands or a dumbbell, add it above." The app **does not suggest buying equipment** (Q-V3-05 is open): the copy only invites the user to add what they already have.
  - *Equipment does not cover the days asked:* "Your equipment covers {n} strength days. Use {n} days?" with **[Use {n} days]** and **[Edit my equipment]**; asking for 4 and getting 3 is **always confirmed** by the user. For 4 → 3 the message adds that the plan still includes core and mobility and walks, with the same one-line week preview.
- States: Loading (none; local) · Empty: the first time every block is empty, the summary says what is missing in plain words · Error: a weight outside a plausible range is flagged inline ("Enter a weight between {min} and {max} {unit}") · Offline: fully local.

**Limited path (any health-check Yes).** After T1 the user does **not** get a plan: a `ReferralCard` (the safety-guardrails referral wording for the triggering answer; Q6 gets the obstetric wording; no region number needed unless the copy calls for one), a one-paragraph description of light activity (walk or easy cycling 20–40 min, mobility), and a clearly secondary link "My doctor cleared me" (opens Profile → Health check). The mini-onboarding ends with the **light-activity summary** instead of T9. The user then sees the light-activity row on Today, never a Strength row and never a walk level. Whether the goal is still asked for these users is not specified (§18).

### 10.4 Guided strength session

A `StepScreen` flow, **one thing to do per screen**, designed for use with gloves, sweat and one hand free. It works fully offline and can be exited and resumed.

**S0 · Session overview** (opened from the Strength row)
- Header: session name, **session type tag** (normal, deload, yellow, red, minimal, limited) as icon + text, ~minutes, the place.
- `AdjustmentNote`: "Adjusted for yellow: 2 sets removed, RIR 2–3" with a **"Why?"** link opening a `Sheet`. When confidence is low the session says so ("estimate: we're missing your check-in") with a link to log it.
- Sleep line when relevant: "Short on sleep this week: we kept your volume steady".
- Exercise list: name, sets × reps, a swap icon where a substitution already applies. **Optional check-in step** as the first row ("Check-in · 15 s · optional") while Q-V3-09 is open.
- **Primary CTA "Start session"** (or "Resume session" if one is in progress); secondary "Training somewhere else today?" opens the one-off place change (§10.10); "Ask the coach about this session" (disabled with a reason offline).
- States: Loading: skeleton · Error: "We couldn't open this session" + retry (logs untouched) · Offline: fully works.

**S1 · Exercise screen** (`GuidedExercise`, one per exercise)
- Sticky header: "Exercise 2 of 5 · Set 1 of 3", pause control, set progress as text, never color only.
- Content order (also the screen-reader order): exercise name → `MediaSlot` → **3 technique cues** → prescription ("3 × 8–10") → **suggested load** ("Suggested: 20 lb in each hand", labeled **estimate** until the user has history) → **RIR target** in plain words ("Leave 2 reps in reserve") → tempo → the `SetRow`.
- **Set type label** on the set: *Warm-up* (the two approach sets at ~50 % and ~75 % on the first loaded exercise), *Finding your weight* (probe sets, up to 3, "These help us find a good starting weight and don't count against you"), or *Working set*.
- **Secondary actions** (ghost, in a quiet row): "Skip for now" (moves the exercise to the **end of the session**, never deletes it), "Substitute", "Ask the coach".
- `MediaSlot` collapses to static image then to the cues if no video exists (Q-V3-01).

**S2 · Logging a set** (`SetRow`, sticky above the action bar)
- `LoadStepper` (loads the inventory can make; "Other weight" to type), reps `NumberStepper` (or seconds for timed exercises), both with the unit/number in one text node.
- **RIR control** (`SegmentedControl`: 0 · 1 · 2 · 3 · 4+) **appears only when required**: on the last effective set of the exercise, and on any set below the minimum reps. Label "How many reps did you have left?" with a plain explainer sheet. Save is disabled until a required RIR is chosen.
- The four outcomes as large buttons, each icon + text: **Done** (primary), **I can't**, **Pain**, **Equipment taken or missing**.
- Optional (under "More", collapsed): pain flag with area, real rest.
- A set cannot be saved without load, reps and a state.

**S3 · Rest timer** (`RestTimer`, replaces the set row after **Done**)
- Large countdown in tabular figures (`<Num>`), below it "Next: Set 2 · 20 lb". Controls: **Skip rest** and **+15 s**, both ≥ 48 dp and the largest controls on screen. Durations by exercise type as in app-flow §6.3 (heavy compound 150 s, light compound/bands/bodyweight 120 s, isolation 75 s, core or timed 45–60 s, unilateral 90 s after both sides).
- **End of rest** is signaled by vibration/haptic **and** a visible change **and** an announcement (§12), never by color or sound alone. The countdown is computed from a start timestamp so it stays correct when the app is backgrounded or the screen locks. No part of the session is lost if the timer is ignored: it is advisory, never a lock.
- **Reduce motion:** no ring or progress animation, numeric countdown only.

**S4 · "I can't"** (a `Sheet`)
- "Let's make this easier." Options: a **lower load** (the next available weight down), or an **easier version** of the exercise (the ladder). If still not possible, the same sheet offers **Substitute**. No guilt wording; the set is recorded as "couldn't", which is a data point, not a failure.

**S5 · Pain** (a `Sheet`, then a screen if needed)
- Stops that exercise, asks the area (the same list as the check-in), shows the short triage `ReferralCard` (no diagnosis), and offers pain-free substitutes. The area is marked active (persists until cleared, §5.4).
- **Safety stop:** pain in **two different exercises**, or a stop-now symptom, **ends the session** on a dedicated full screen (non-dismissable `Sheet` mode or a screen) with the safety message and the **emergency number of the device region** as a **copy key** (US 911 and 988, Colombia 123, elsewhere "your local emergency number"; **US numbers are to be verified before copy ships**). The number is shown as large text with a tap-to-call button where the platform supports it; the message wording never contains a hardcoded number.

**S6 · Substitution** (`Sheet`)
- Substitutes filtered by **same pattern and main muscle, available equipment, no load on an active pain area, not already used in the session**, with a plain reason line for each ("Same movement, no barbell needed"). Planned sets, reps and RIR are kept; the substitute shows "1–2 probe sets" and "This won't count toward progression of {original}". Default **"Today only"**; after the second time, a one-time offer "Make this change for the rest of this block?".
- **If no substitute exists**, the sheet says so in words ("No equivalent with your equipment") and offers an alternative ("Use {alternative}" or "Skip for now"). **An exercise is never dropped silently.**

**S7 · Pausing and leaving**
- Back/close opens a `Sheet`: "Pause your session? Your sets are saved." **[Keep going] [Pause] [End session]**. Pause keeps the session resumable offline; the Strength row shows "In progress · resume".

**S8 · Closing screen**
- Summary: sets completed of planned, exercises done, real duration.
- **Session effort (RPE 1–10)** with the existing `Slider`, **real duration** (prefilled stepper, minutes), **place** (prefilled, one tap to change).
- The **outcome is computed, not asked**: `done`, `adjusted` (when the session was adjusted), or **`partial`** when fewer than 60 % of the effective sets were done. A partial result reads in neutral words: "Partly done. It counts as half a session this week, and every set you did counts toward your progress." No warning color, no streak language.
- Optional, collapsed: a 👍/👎 per exercise ("How did these feel?"), off the critical path.
- CTA **"Save and finish"** → Today with the Strength row updated. No score, no grade, no confetti: the screen confirms and returns.
- States: Offline: saved locally, queued · Error: "We couldn't save this yet. It's kept on your phone" and it retries on sync.

### 10.5 Complementary checklist

- Title "Core and mobility · 10–15 min"; the exercises as `ChecklistItem` rows, each with two explicit outcomes, **Done** or **Skip**, and 2–3 expandable cues. Progress as text ("3 of 6").
- "Finish" is enabled when every exercise is resolved (done **or** skipped; skipping is neutral and never pushes the day into an alert state). It is **never** counted as a strength session, and the screen does not use strength-session language (no RIR, no loads).
- Eligibility, count per week and what ActiveLimited users get are defined only by app-flow §5.1 and FR-C14; this screen does not restate them.
- States: Loading: skeleton rows · Empty: not applicable (the item only exists when prescribed) · Error: retry, logs untouched · Offline: fully works.

### 10.6 Walk form (and walk settings)

`WalkForm`, opened as a `Sheet` from the Walk row, the short-walk row, "Log a walk" (any day, including the rest day), or the Training week view.
- **Title:** "Log a walk".
- **Control 1:** a two-option `SegmentedControl`, **"Minutes" · "Steps"**: which one the user will type. The choice is stored with the entry (the log records which one was entered).
- **Control 2:** one numeric field. Label **"Minutes of this walk"** or **"Steps of this walk"**, never "steps today".
- **Estimate (inside the form only):** under the field, the other value as a labeled estimate: "About 3,000 steps" when minutes were typed, "About 30 min" when steps were typed, with helper "Estimate for a brisk walk, about 100 steps a minute." The estimate is shown **only here**: never on Today, never in totals, never used to estimate or complete the **steps of the day**.
- **Prefill:** when the walk is prescribed (full or short) the field starts at that level's target; otherwise empty. With `ed_signals` there is **no target, no prefill and no helper that mentions a goal**: it is a plain log.
- **A walk counts as a walk day at ≥ 10 min (or ≈ 1,000 steps)** (app-flow §5.1). If the entry is smaller the form still saves it, with the neutral line "Logged. Walks of 10 minutes or more count as a walk day." The line is hidden under `ed_signals`.
- **Forbidden in the form, the confirmation, the weekly row and both locales:** kcal, "burned", "earned", "make up", "extra", a countdown. Confirmation is a `Snackbar`: "Walk logged".
- States: Loading: none · Error: "Enter a number greater than 0" inline · Offline: saved locally.

**Walk settings** (Profile → Goal and training → Walking; the levels of app-flow §5.1):
- A vertical `SegmentedControl` of the **offered** levels with their minutes. Level 2 is the default for every goal. **Level 3 is hidden, not shown locked**, whenever app-flow's C2 conditions apply, and a locked-looking hint must not exist; the single exception is the explicit line app-flow specifies when Food setup is incomplete: "Finish setting up Food (about 90 s) to see more options" (opens the Food mini-onboarding).
- Choosing level 3 (where offered) shows the short confirmation "40–45 min, 5 days. You can go back to 30 any time." in neutral words, with no weight or fat-loss claim.
- With `ed_signals` the whole screen is replaced by a single line: "Move if you feel like it".
- **C1 and C2 are pending PO decisions** (Q-V3-03, Q-V3-08): the conservative option applies in the design (level 2 default, level 3 hidden) until the founder decides.

### 10.7 Rest confirmation

- A `RestConfirmation` card (from the Rest row, or inline on Today): title "Rest day" (a planned rest day) or "Rest today" (rest by band), same body and same visual treatment, body "Rest is part of the plan. This is when your body adapts." One button **"Rest done"**; an undo `Snackbar` after tapping.
- The row then shows **"Rested"** with the same positive weight as "Done" (§10.2).
- A **red band never stacks a walk**; the screen does not mention a walk. No guilt or "treat" language, no "you earned it".
- Rest by band does not consume the planned rest day and nothing is rescheduled; the screen does not explain that (the "Why?" link goes to the index sentence).
- States: Offline: saved locally · Error: none expected (one local write).

### 10.8 Training tab (main view)

Header with today's item (the same routine row), then in order: **This week** (the seven day kinds, session names and `SessionDots`; complementary and walk days labeled **"Easy day"**, one **Rest day**), **My plan** (weeks, sessions, why), **History and progress per main lift**, **Proposals** (badge when a coach proposal or the closing review is pending), **Log another activity** (the existing free-log form, with the "You also had {session} today" sheet). The weekly walk row (count up, §10.2) sits under This week.
- First open → §10.3. Before it ends the tab shows `SetupTrainingCard` and nothing else. For ActiveLimited users it shows the light-activity card instead of a session.
- States: Loading: skeleton card + rows · Empty: History says "Your first session is {day}" · Error: retry, logs untouched · Offline: fully works.

### 10.9 Mesocycle closing and the proposal card

At the end of the 4-week test mesocycle (or when the user has 2–3 weeks of data, in the test), the **decision function** produces a **proposal built from the user's own numbers**. It is a **system card, not a coach proposal**: separate component, separate analytics series, not counted toward the one-pending coach proposal.

**Placement.** A summary `ClosingProposalCard` appears in Today level 3 and in Training → Proposals ("Your 4-week review is ready", one secondary button "See my review"). It does **not** carry Accept/Not now itself, so Today keeps exactly **one primary CTA**. The decision happens on the review screen.

**Review screen** (`StepScreen`-style, scrollable, sticky action bar):
1. **Headline** by decision (examples; copy owned by the Training Coach): keep ("Your plan is working. Let's build on it."), add volume to a stalled muscle, raise load or effort first, cut volume or a reactive deload ("Let's lighten the next block"), reduce days or minutes, replace an exercise.
2. **Your numbers** — at most **four** `ReviewMetricRow`s, only those that drove the decision, each as a label, a value and a plain sentence, **no grading** (no red, no "only", no "failed"): sessions done of planned (and partial), lifts that progressed, average reps in reserve vs the target, yellow or red days per week, pain events (area, shown only to the user), substitutions by reason. A **"More details"** expander lists the rest of the inputs.
3. **What we suggest** — the change as a short before/after list (sets, exercise, days, minutes), each line saying whether it **needs your OK** (days, minutes, place or equipment, volume, a main compound, phase or goal always do).
4. **Why** — one or two sentences that cite the numbers above in the user's words.
- **Actions:** **[Accept]** (the only primary button) and **[Not now]** (`secondary`). Accept → generate the next block on device → confirmation "Your next block starts {day}". Not now → "We'll keep your current plan for another block" and the plan repeats unchanged. (In the user test, someone who reaches only 2–3 weeks sees the card and decides, but does not live the next block.)
- **Not enough data variant:** when there were fewer than 4 sessions with per-set logs the card says so plainly ("We didn't have enough set details to suggest changes, so we'll repeat your plan") and offers a single **[Got it]**.
- **Hand-off:** a proposal that changes **days, minutes, steps, cardio or adds a sport** must have passed the `nutrition-coach` check **before it is shown**; the card never displays an unresolved one. What the user sees when that check cannot complete offline is not defined (§18).
- States: Loading: skeleton while the function runs on device · Error: "We couldn't prepare your review. Your plan keeps going." with a retry · Offline: works (the function is local), with the caveat above.
- Whether a dismissed ("Not now") closing card stays revisitable is not specified (§18).

### 10.10 Place or equipment change in the middle of a cycle

| Case | Surface | Rule shown to the user |
| ---- | ------- | ---------------------- |
| **One-off** ("I train at home today", up to 2 times a week) | Link on the session overview, a `Sheet` with two options (use home equipment today / use gym today) | "Your plan stays as it is. We'll swap exercises for what you have today. These sets won't count toward progression of the original exercise." After the 2nd use in a week the sheet suggests the persistent change instead |
| **Persistent** (≥ 3 sessions elsewhere, or the user confirms) | A one-tap proposal card (review-screen layout of §10.9, **needs the user's confirmation**) | "Your last sessions were at home. Rebuild the rest of this block for home equipment?" Before/after list of replaced exercises (by pattern); unchanged ones keep their load if the weight exists, otherwise the closest lower weight; replaced ones start with probe sets. Notes: "First session after the change: a little lighter while we recalibrate." **[Accept] [Not now]** |
| **Fewer than 2 weeks to the closing** | No proposal | Only substitutions until the closing; no screen |
| **Equipment not enough for the days** | Proposal card | "Your equipment covers {n} strength days. Change to {n}?" with the same confirmation and the hand-off rule of §10.9 |

- **Profile → Goal and training → Place and equipment** reopens the picker (`InventoryPicker`) and, on save, the confirmation dialog **"This builds a new plan from next week. Your history is kept."** How this Profile path relates to the persistent-change proposal (two mechanisms for one user action) is unclear in the sources (§18).
- States: Loading: skeleton · Error: retry, plan untouched · Offline: one-off works; the persistent rebuild is a local function too, only its hand-off is the open point.

### 10.11 Food: mini-onboarding F1–F6 and the Food tab

Opened the first time the user opens Food or taps a Food row; target ≈ 90 s, **6 screens** on the common path (plus the shared health check and goal **only if missing**, with the **same screens** as §10.3 T1 and T2, never a second wording). `WizardScreen` flow, Back always, progress saved per screen, resumes at the saved screen. **Food stays locked until F4 is done**: anchors, the weight-rate target and weight tracking stay hidden until then. **No calories, no macros, no daily protein total anywhere.** Language is body-neutral: no "good/bad" foods, no "burn" or "earn".

| # | Screen | Controls | Specific rules and states |
| - | ------ | -------- | ------------------------- |
| **F1** | **Foods you do not eat** | `ChipMultiSelect` (modified): *None* (**exclusive**), Vegetarian, Vegan, No dairy, Gluten-free, Peanut or tree-nut allergy, Fish or shellfish allergy, Egg allergy, Soy allergy, Halal, Kosher, **Other** (free text, 40 characters) | Required ("None" continues). Helper: "We only use this to choose example foods. With a serious allergy, follow your doctor's advice." The app never prescribes around an allergy |
| **F2** | **Your day of eating** | Meals per day: `SegmentedControl` 2 · **3 (preselected)** · 4 · 5 or more. Then **optional** liked proteins as chips (options excluded by F1 are **hidden**) | Meals required; liked proteins have a plain **"Skip"** link. With 2 meals, the card later suggests a third protein serving |
| **F3** | **Health and medication** | Only if Q4 was Yes: "Which of these applies to you?" (diabetes, kidney, heart or blood pressure, lung, digestive or liver, cancer treatment, other). Always: a checklist (weight-loss medication, weight-loss surgery, a diet prescribed by a doctor or dietitian, breastfeeding or pumping — shown **only if sex is female and Q6 is not Yes** — and an **exclusive "None of these"**) | Required, **no Skip**; no "Prefer not to say" (None is the neutral answer). The weight-loss-medication option lists brand names as examples only in the helper |
| **F4** | **How food feels** | Intro: "A few quick questions so we never give advice that could hurt. Your answers are private." Rows **E1–E4**, each **Yes · No · Prefer not to say** (`YesNoRow`, modified to N options); **P1** only if sex is female, age 18–50 and Q6 is not Yes: **Yes · No · Doesn't apply** | **No Skip**; every row must be answered; Continue disabled otherwise; "Prefer not to say" is a valid answer and is gated like a Yes but its copy is neutral, and the app **never asks the user to justify it**. One privacy line. Error/Offline as §10.0 |
| **F5** | **Track your weight?** | Two buttons: **"Yes, I'll log it"** and **"Not now"**, **neither preselected** | Optional. Helper: "Optional. We show a weekly average, never a single day. You can turn it off any time in Profile." **Not shown** where tracking is locked by the branch table |
| **F6** | **Your anchors** (reveal) | A card: phase line from the goal, **protein context once** ("About {g} g of protein per meal for you"), then, in this order, the **hand portion** ("a palm"), the **cooked** weight (**oz with imperial, g with metric**), the household measure (cups imperial, ml metric) and the grams in small text; at most **3 example foods**, filtered by F1 and F2 and taken from the **US set when the device region is US**, otherwise the LatAm set; the weight-rate target **only if the branch table allows it** (percentage first, then the amount in the user's unit as a range, e.g. "about 0.8 to 1.6 lb for you"); **one extra anchor** for the goal; the **assumptions line** ("Based on 3 meals a day and no food restrictions") | **No calories, no macros, no daily protein total.** The reference weight used for protein is never shown. The US example set is currently **international reference figures, not yet verified against USDA FoodData Central**: the design must be able to show a portion **without** its protein grams until verified, and no US numeric copy ships before that |

- **Safety branches.** Depending on the branch table (under 18 is Blocked; any health-check Yes; pregnancy/postpartum/breastfeeding; diabetes; kidney disease; weight-loss medication; surgery, cancer, digestive/liver or prescribed diet; eating signals; low energy availability; BMI under 18.5 with fat loss or recomposition), F6 changes what it shows and hides (e.g. no gram numbers, no weight-rate target). **One `ReferralCard` at a time**, by priority: **eating signals > low energy availability > clinical exclusions > obstetric or lactation > limited screening**; the other flags are kept and listed in Profile → Health check. The card is calm (`info`/neutral, never `danger`), with the referral wording from the nutrition-planning references. For an E3 "Yes" the card also shows the **region-keyed crisis resource** (US 988 call or text, to be verified; otherwise "your local emergency number") as copy keys, with tap-to-call.
- **Weight UI** (when tracking is on and allowed): the **weekly average**, never a single weigh-in as progress; trend appears after 2 weeks as a range with the phase band; entries typed in lb or kg to 0.1; "Day-to-day swings of a couple of pounds (about 1 kg) are normal" in the user's unit. Where the table says "average only", no target band is drawn.
- **Food tab main view:** adherence ("How did you eat today?" 3-point scale, `NutritionCheckin`), "Your anchors for {phase}", body weight (optional), hydration (optional, one tap), adherence this week. **Re-screening:** Profile → Food → "Redo these questions" reruns F3 and F4 and the branch table immediately.
- States: Loading: skeleton card · Empty: an anchors card that says "Set up Food to see your anchors" with one CTA · Error: retry, answers kept · Offline: fully local.

### 10.12 Sleep: mini-onboarding and tab

**Sleep mini-onboarding** (first time the Sleep block is opened; the index baseline). One short screen, `WizardScreen`: **usual bedtime** and **usual wake-up** (`TimeStepper`, exists), and **how well you usually sleep** (1–5, existing scale pattern). A computed line shows the result in plain words ("About {h} h {m} min a night"), handling bedtime after midnight.
- It is **not a safety screen**: this brief proposes a plain **"Skip for now"** with the honest consequence line "Your index will show low confidence until you set this" (the specs say only that the index shows low confidence until the baseline exists and that the Sleep log still works; whether Skip is allowed is the PM's call, §18). No sleep prescription is shown before the health check exists.
- States: Loading: none · Error: retry, answers kept · Offline: fully local; editable later in the Sleep tab and in Profile.

**Sleep tab** (`PillarScreen`, mostly unchanged): hours + quality (1–5) with **"Same as yesterday"** in one tap, editable the same day; the 7–14 day trend vs the baseline (`TrendMini`); the baseline; the morning reminder. After saving the morning log from Today the **check-in sheet opens next** (subject to Q-V3-09).

### 10.13 Coach

Unchanged in structure from v1: chat in the user's language, daily message cap with a clear limit state (the future upsell basis), offline fallback "Coach unavailable, but your index is still here." The index, plan and band adjustment never depend on the LLM. **[v3]** New entry points: from a session ("Ask the coach about this session", disabled with the reason when offline) and from a proposal card. Grounding includes the plan, the last session outcome, food anchors and the weight trend (if opted in) as **status/counts only**; the screen never shows health answers or pain details the coach was not given. Wellbeing safeguards apply (no diagnosis; refer to a professional on acute pain).

### 10.14 Profile (progressive profiling) — with Units

Opens from the avatar. Every answer collected anywhere is editable here; **no Profile data blocks daily use**.

| Section | Content |
| ------- | ------- |
| **About you** | Date of birth (`DateOfBirthField`; saving a date under 18 follows the same Blocked rule), biological sex, weight, height |
| **Units [v3]** | `UnitToggle`: imperial or metric (default from the device region, **always editable**). A live preview line ("Right now: 165 lb · 5 ft 9 in"), and the reassurance "Your entries keep the unit you typed them in. Only how we show body weight, height, loads and food portions changes." Changing it never asks for data again and never rounds stored history. Walking has no unit setting |
| **Health check** | Current status (cleared / limited and why), **"My doctor cleared me"**, "Redo health check"; other Food flags listed here |
| **Goal and training** | Goal, experience, strength days, weekdays, minutes, **place and equipment** (the `InventoryPicker` with weights), other activity, **Walking** (levels), pain areas (clear them here) → on save the plan-regeneration confirmation |
| **Sleep** | Baseline hours (bedtime, wake-up) |
| **Food** | Weight tracking on/off, "Redo these questions" |
| **Notifications** | Morning check-in, session reminder on training days, evening food reminder (off by default), band alerts |
| **Language and theme** | `es` / `en` and light / dark / system. **Language is independent of Units and of region** |
| **Privacy and data** | Policy, export, delete account |
| **Account** | Email or phone, log out |

- **Region is read-only here**: the device region sets the default units, the example-food set and the emergency number; there is no user-facing "country" control, and the language switch never changes units.
- States: Loading: skeleton rows · Offline: edits save locally with the existing "Saved on this phone, we'll sync it" `Snackbar` · Error: inline, retry.

---

## 11. Motion & feedback

- **Calm-tech motion:** subtle, purposeful, fast (align with the <400 ms Doherty threshold). No flashy, celebratory, or aggressive animation — especially never a "reward" burst on a green day or a punishing shake on red.
- Optimistic updates: the index animates to its new value calmly after a log.
- **Respect reduce-motion** (`AccessibilityInfo.isReduceMotionEnabled`): keep essential feedback, drop decorative animation.
- **[v3] Guided-session motion:** moving between exercises and sets is a short, direction-consistent slide/fade (≤ 200 ms), never a celebration; **no confetti, trophy or "streak" animation** on a completed set, session, week or closing review; a finished session returns to Today with a calm state change. The rest timer has **no ring animation under reduce-motion** (numeric countdown only); its end cue is haptic + visible state + announcement, not motion. Rest and rested states get the same restrained treatment as done.

---

## 12. Accessibility (WCAG 2.2 AA on mobile) **[v3: extended]**

PRD NFR-08 asks for WCAG 2.x AA, touch targets ≥ 48 dp, color never the only signal, and steppers, sliders, the date picker, the rest timer and yes/no lists operable with screen readers; Agent 15 reviews. This brief targets **2.2 AA** (the v1 text said 2.1).

**Foundations (unchanged except the target size)**

1. Contrast per the Agent 03 report (light + dark), no FAIL.
2. Every interactive element has `accessibilityRole` + `accessibilityLabel`; icon-only buttons always labeled; decorative icons hidden from the screen reader.
3. **Bands/states convey meaning with icon + text, never color alone** (critical across the whole product).
4. Touch targets **≥ 48×48 dp** with ≥ 8 dp between neighbors **[v3: was 44]**.
5. Respect **Dynamic Type**; layouts must not clip at larger scales.
6. Honor **reduce-motion**.
7. Logical screen-reader order; announce the **index number + band + sentence as one unit**.
8. Forms use **visible labels** (never placeholder-only), `accessibilityState` for errors, React Hook Form + Zod (no `useEffect` for validation).

**v3 requirements**

| Area | Requirement |
| ---- | ----------- |
| **Color is never the only indicator** | Routine and session statuses (done, adjusted, partial, skipped, rested, locked, in progress), `SessionDots`, selected chips and options, required/invalid fields, the unit toggle, set types (warm-up, finding your weight, working) and the session type tag each carry **icon + text label** in addition to tone. Skipped, partial and rested must never rely on a red/green/amber difference. The walk-day markers differ by **shape**, and there are no empty placeholder markers |
| **Steppers** (`UnitNumberField`, `LoadStepper`, reps, minutes) | Each stepper is **one** accessibility element with the `adjustable` role; `accessibilityValue` text reads number **and unit** ("Load, 20 pounds"); increment/decrement are exposed as screen-reader actions and also as two visible ≥ 48 dp buttons labeled with the next value ("Increase to 25 pounds"). `LoadStepper` announces the **next available load**, not a fixed delta. Hold-to-repeat must have a non-gesture alternative (type-in). Height in ft + in is two adjustable elements under one grouped label |
| **Rest timer** | Exposed with a `timer` role and a name ("Rest, 2 minutes 30 seconds left"). **No per-second announcements** (they would drown out everything else): announce on start ("Rest, 2 minutes 30 seconds"), when the user presses +15 s ("Added 15 seconds, 2 minutes 45 left"), on request when it is focused (the current value is the `accessibilityValue`), and at the end ("Rest over. Next: set 2, 20 pounds") with a polite live region. The end of rest is conveyed by **vibration/haptic + a visible state change + the announcement**, never by sound or color alone. Skip rest and +15 s stay focusable and ≥ 48 dp. The timer is advisory (nothing is lost if it is ignored), which satisfies the timing-adjustable principle. Reduce-motion: numeric countdown only |
| **Date of birth** | The field is a button whose label includes its current value; the platform picker is used for its built-in accessibility; the spelled-month display is also what is announced; errors are announced (`polite` live region) and the field is marked invalid |
| **Yes / No lists** (health check, F3, F4) | Radiogroup per row with the question as the group label; the "unanswered" state is announced; "None of these apply to me" announces what it did ("All 7 answers set to no") and leaves rows individually editable |
| **Session screen order** | Header progress → exercise name → media (decorative image hidden; video with controls and a text alternative) → technique cues → prescription → suggested load → RIR target → set row → outcome buttons → secondary actions. Focus returns to the set row after a sheet closes and moves to the rest timer when it appears |
| **Sheets and safety stop** | Sheets trap focus (`accessibilityViewIsModal`), have a labeled close, and return focus to the trigger. The in-session safety stop is announced as an `alert` and is **not** dismissable by backdrop tap; its emergency number is real text (selectable) and a labeled call button, not an image |
| **Dynamic Type at 200 %** | The set row stacks (load, then reps, then RIR, then outcomes) instead of truncating; the stepper keeps a 4-digit value plus unit un-clipped; the routine row wraps its supporting line; the sticky action bar never covers content (bottom padding = bar height + inset); numbers use `maxFontSizeMultiplier` only on the giant index, never on loads, reps or timers |
| **One-handed, gloved use** | The primary action of each step screen is in the bottom bar; outcomes and rest controls are the largest targets (≥ 60 dp comfortable); no action requires a precise swipe or a long-press without an alternative |
| **Forms and errors** | Inline error = icon + text + `accessibilityState` invalid + polite announcement; no error is conveyed by a red border alone; safety/referral cards use `info`/neutral tone with an icon, never `danger` |
| **Copy** | Reading level plain; units spelled in full for screen readers ("pounds", "kilograms", "feet and inches", "centimeters"); numbers are never read as "123" abbreviations unless they are the region's emergency number, which is announced digit by digit |

Verification for Agent 15: protanopia/deuteranopia/tritanopia simulation of the routine row states, session dots, set types and the closing review; TalkBack **and, if the PO picks iOS (§1.1), VoiceOver** passes of the stepper, timer and date field; 200 % font scale on the 360 dp breakpoint; light and dark.

---

## 13. Internationalization (design impact) **[v3: rewritten]**

**Locale and region are two independent inputs.**

| Input | Source | Drives |
| ----- | ------ | ------ |
| **Locale** (`es` or `en`) | Device language + in-app switch | Language of every string, coach replies, number and date **formatting** (`Intl.NumberFormat` / `Intl.DateTimeFormat`) |
| **Region** | Device region (**no GPS, no location permission**) | Default **units** (US → lb, ft/in, oz, cups; elsewhere kg, cm, g, ml), the **example-food set** (US set vs LatAm set), the **emergency and crisis numbers**; never the language |

- `es` and `en` shipped from day 1, fully translated, equal weight; the PRD names the Spanish locale `es-CO`, the code uses `es`. `es` is **neutral Latin American Spanish (_tú_)** with no Colombia-only idioms, because it must read correctly on a US device. Never assume "es means Colombia" or "en means US" (an English user on a Colombian device gets metric and 123; a Spanish user on a US device gets imperial, 911 and 988).
- **Nothing in copy may hardcode a unit, a number of a country or a currency.** Strings take `{weight}`, `{unit}`, `{height}`, `{load}`, `{emergencyNumber}`, `{crisisNumber}` placeholders. Units, example foods and emergency numbers are **copy keys per region** (for example `safety.emergency.US`, `safety.emergency.CO`, `safety.emergency.default`), selected at display time, **never typed inside a message**. Numbers shown today in the repo or this brief as examples ("kg", "cm", "123") are examples only.
- **Verification gates.** US **911 and 988 are to be verified** before any US safety copy ships; the US example-food values are international reference figures and are **to be verified against USDA FoodData Central** before any US numeric copy ships; US typical plate and dumbbell increments are an **unvalidated market assumption** (Q-V3-14). Design must still be able to render without those numbers.
- **Plurals and unit words:** the number and the unit stay in the same text node (§5.3); "1 lb / 2 lb" and "1 kg / 2 kg" pluralize by locale; spelled-out units for screen readers.
- **Dates:** show the date of birth with a spelled month, not numerically, so day/month order never confuses US and Latin American users.
- Design components for **string-length variance** between Spanish and English (buttons, labels, band texts, notifications, the routine row and the set-row outcome buttons) — test both, avoid truncation; the outcome buttons wrap to two lines rather than shrink.
- Band texts, notification templates, session and food copy and Coach copy are **wellbeing-safe** and owned with Agent 01 and the coaches; keep `es`/`en` in sync (incomplete translations block merges).

### 13.1 Copy rules and samples (es / en) **[v3]**

**Rules.** Tuteo in `es`, plain "you" in `en`. Warm, short, non-clinical. **No guilt, no streaks, no "broke", no "only", no "failed", no "behind".** **Rest and recovery are progress.** A skipped, partial or rested day is neutral. **No kcal, "burn", "earn", "make up", "extra" or compensation framing** on any walk, food or session surface; no "good/bad" foods; no body or weight shaming; no "ideal body". The app does not suggest buying equipment (Q-V3-05 open). Referral wording comes from the coach references (`safety-guardrails.md` §8, `populations-safety.md` §11), not from this brief.

| Key (suggested) | `en` | `es` |
| --------------- | ---- | ---- |
| `routine.setup.title` | Set up your training | Configura tu entrenamiento |
| `routine.setup.body` | A few questions and your first plan is ready, about 3 minutes. | Unas preguntas y tu primer plan está listo, unos 3 minutos. |
| `routine.dayClosed` | Day closed. See you tomorrow. | Día cerrado. Nos vemos mañana. |
| `routine.status.rested` | Rested | Descansado |
| `routine.status.partial` | Partly done | Parcial |
| `routine.status.skipped` | Skipped | Omitido |
| `routine.walk.edSignals` | Move if you feel like it | Muévete si tienes ganas |
| `day.kind.easy` | Easy day | Día suave |
| `rest.body` | Rest is part of the plan. This is when your body adapts. | El descanso es parte del plan. Es cuando tu cuerpo se adapta. |
| `session.adjusted.yellow` | Adjusted for yellow: {n} sets removed, RIR {rir} | Ajustada por amarillo: {n} series menos, RIR {rir} |
| `session.partial.body` | Partly done. It counts as half a session this week, and every set you did counts toward your progress. | Parcial. Cuenta como media sesión esta semana, y cada serie que hiciste suma a tu progreso. |
| `session.cant.title` | Let's make this easier | Hagámoslo más fácil |
| `session.probe.helper` | These help us find a good starting weight. They don't count against you. | Sirven para encontrar un buen peso de partida. No te restan nada. |
| `session.rest.next` | Next: set {n} · {load} | Siguiente: serie {n} · {load} |
| `session.sub.none` | No equivalent with your equipment. Here's an alternative. | No hay un equivalente con tu equipo. Esta es una alternativa. |
| `walk.field.minutes` / `walk.field.steps` | Minutes of this walk / Steps of this walk | Minutos de esta caminata / Pasos de esta caminata |
| `walk.estimate` | About {value} {unit}. Estimate for a brisk walk. | Unos {value} {unit}. Estimado para una caminata a buen ritmo. |
| `walk.count` | {n} walk days this week · every walk counts | {n} días de caminata esta semana · cada caminata cuenta |
| `walk.logged` | Walk logged | Caminata registrada |
| `inventory.noPull` | With this equipment we can build a 2-day plan with a lighter stimulus. If you have a pull-up bar, a sturdy table, bands or a dumbbell, add it above. | Con este equipo podemos armar un plan de 2 días con menos estímulo. Si tienes una barra de dominadas, una mesa firme, bandas o una mancuerna, agrégala arriba. |
| `inventory.fewerDays` | Your equipment covers {n} strength days. Use {n} days? | Tu equipo cubre {n} días de fuerza. ¿Usamos {n} días? |
| `units.help` | We picked this from your device. You can change it any time in Profile → Units. | Lo elegimos según tu dispositivo. Puedes cambiarlo cuando quieras en Perfil → Unidades. |
| `units.profile.note` | Your entries keep the unit you typed them in. Only how we show them changes. | Lo que escribiste conserva su unidad. Solo cambia cómo lo mostramos. |
| `safety.stop.body` | Please stop here. If you feel unwell or in danger, call {emergencyNumber} now. | Detengámonos aquí. Si te sientes mal o en peligro, llama al {emergencyNumber} ahora. |
| `closing.notEnough` | We didn't have enough set details to suggest changes, so we'll repeat your plan. | No tuvimos suficientes detalles de tus series para sugerir cambios, así que repetiremos tu plan. |
| `closing.notNow` | We'll keep your current plan for another block. | Mantendremos tu plan actual un bloque más. |
| `blocked.deleteFailed` | We removed your data from this phone. We couldn't reach our servers; try deleting again when you're online. | Borramos tus datos de este teléfono. No pudimos conectar con nuestros servidores; intenta borrar de nuevo cuando tengas conexión. |

`{emergencyNumber}` and `{crisisNumber}` resolve from the region copy keys; `{load}` and `{value} {unit}` resolve from the user's unit setting or from the equipment item's own unit. All sample strings are design intent: final copy for training and food surfaces belongs to the Training and Nutrition coaches, and anything medical or referral-related to their references.

---

## 14. Token & file map (design source of truth)

```
front/src/ui/theme/
├── colors.ts          # light + dark semantic tokens (Agent 03)
├── typography.ts      # families, size scale, line heights, weights (Agent 04)
├── fonts.ts           # expo-font / @expo-google-fonts registration (Agent 04)
├── spacing.ts         # spacing, radius, layout, zIndex tokens (Agent 06)
├── elevation.ts       # cross-platform elevation helper (Agent 06)
└── ThemeProvider.tsx  # provider + useTheme() + OS/override handling (Agent 03)

front/src/ui/
├── Text.tsx  Num.tsx  Logo.tsx                 # Agents 04/02
├── primitives (Button, TextField, Segmented,   # Agent 05
│   Slider, Card, Sheet, Skeleton, EmptyState,
│   Toast/Banner, TabBar)
├── product (RecoveryIndexCard, BandPill,        # Agent 05
│   CheckinScales, SleepLogForm, WorkoutLogForm,
│   NutritionCheckin, TrendMini, CoachChat,
│   PillarShortcut)
└── layout (ScreenScroll, Stack, Row, Sheet…)   # Agent 06

[v3] additions (status in §8.4): ui/ → DateOfBirthField, UnitNumberField, LoadStepper,
     InventoryPicker, SetRow, RestTimer, WalkForm, ChecklistItem, ReferralCard,
     SessionDots, MediaSlot, AdjustmentNote · modified: ListRow, NumberStepper,
     YesNoRow, ChipMultiSelect, Sheet, RecoveryIndexCard
     today/ → RoutineList, RoutineItemRow, SetupTrainingCard (replace NextActionCard,
     TodaySessionCard) · training/ → GuidedExercise, RestConfirmation,
     ClosingProposalCard, ReviewMetricRow (ProposalCard stays for coach proposals)
     onboarding/ → PlanRevealCard (extracted), WizardScreen = OnboardingScaffold

.claude/references/
├── color-strategy.md · color-tokens.json · color-wcag-report.md
├── type-strategy.md · type-scale.md · type-tokens.json
├── spacing-system.md · layout-recipes.md · spacing-tokens.json
├── logo-spec.md · logo-usage.md · logo-tokens.json
└── components/*.md · component-library.md
```

---

## 15. Design principles checklist (definition of done for any screen)

- [ ] **Decision-first:** the screen surfaces the day's decision / its contribution to the index before raw data.
- [ ] **< 30 s day / minimum friction:** shortcuts ("Same as yesterday", "Didn't train today") present where relevant. **[v3]** One primary CTA per screen; one decision per step in wizards and guided sessions.
- [ ] **Offline-first:** logging, index, and history work with no network; optimistic updates; offline banner; Coach degrades gracefully.
- [ ] **Bands = color + icon + label** everywhere; rest never styled as an error.
- [ ] **Honesty about uncertainty** rendered (low-confidence state, not fake precision).
- [ ] **Theme tokens only** — no hardcoded hex, font sizes, or spacing.
- [ ] **AA contrast** (light + dark), **≥ 48 dp** targets, **Dynamic Type** (incl. 200 % layouts), **reduce-motion**, **TalkBack** (and VoiceOver if iOS is chosen) order (index+band+sentence as a unit); steppers `adjustable`, timer announced without per-second chatter (§12).
- [ ] **`es` + `en`** copy in sync; wellbeing-safe, non-aversive tone; string length verified.
- [ ] **[v3] Four states** (loading, empty, error, offline) specified or inheriting §10.0.
- [ ] **[v3] No assumed unit, number or country:** `{unit}`, `{emergencyNumber}` and region copy keys only; locale and region kept independent (§13).
- [ ] **[v3] No guilt, no kcal, no compensation language;** rest, rested, skipped and partial are neutral or positive, never `danger` or a band color (§13.1).
- [ ] **[v3] Safety screens have no Skip;** nothing prescriptive appears before the health check exists; "ask once, read everywhere" holds (health check, goal, units).
- [ ] **[v3] Statuses = icon + text + tone;** walk markers only grow, with no empty placeholders.
- [ ] Files obey `code-patterns.mdc` (arrow functions, import order, no `switch`, no derived-state `useEffect`, ≤ 250 lines).

---

## 16. Open decisions (resolve in implementation / beta)

1. **Final product name & wordmark** (Agent 01, Phase 0 — top priority; unlocks Agent 02 and the wordmark slot).
2. ~~**Final color hex values**~~ — **Resolved:** triadic palette `#4CE0ED` / `#ED4CE0` / `#E0ED4C` with 60-30-10 usage (§4.1.1). Pending: formal Agent 03 WCAG report (light + dark, no FAIL) and colorblind simulation before release.
3. **Font family lock** — Plus Jakarta Sans + Inter vs. a single family; confirm cold-start bundle impact on mid-range Android.
4. **"Today" as a tab vs. a landing screen without a tab** — **[v3]** app-flow §2 fixes Today as the first of four tabs; usability testing may still revisit it.
5. **Passwordless vs. password** at registration — confirm with the verification provider.
6. **Which Profile data to suggest first** and when, without adding friction.

**[v3] New open decisions that block or shape design** (owners in brackets; none is decided in this brief):

7. ~~**Platform and cohort**~~ — **Resolved (PO 2026-11-11):** real-client test stays in **Colombia**; US is **design target / descriptive only**; **no iOS decision** (Q-V3-02, Q-V3-11 closed; A-022 deferred). Re-open iOS only if US stops being descriptive-only. See §1.1.
8. **Technique video or animation** — does it exist and who produces it (Q-V3-01); the `MediaSlot` degrades without it. [PO]
9. **Check-in placement** — inside Strength or standalone (Q-V3-09); affects rest-day users and the week-2 metric. [PO]
10. **Walk level 3 rules C1 and C2** (Q-V3-03, Q-V3-08) — conservative option designed. [PO]
11. **Equipment purchase suggestions** (Q-V3-05) — designed as **not** suggested. [PO]
12. **"Prefer not to say" for biological sex** (Q-V3-12). [PO + Training Coach]
13. **One-tap "None of these apply" on the health check** (Q-V3-13) — UI/UX answer in §10.3 T1 (a visible fill action, not an auto-advance); needs the Training Coach's confirmation. [UI/UX + Training Coach]
14. **US plate and dumbbell increments, metric plate set, adjustable dumbbells in the inventory** (Q-V3-14 and §18). [Training Coach]
15. **Blocked users: any recovery path for a mistyped date of birth?** Designed as none (delete and restart). [PO]
16. **US verification** — 911/988 and the USDA food values must be verified before any US safety or numeric copy ships. [Training Coach, Nutrition Coach]

---

## 17. Handoff **[v3]**

- **Upstream dependency:** finalize `planing/brand-brief.md` (Agent 01) — at minimum the **final name**, so Agent 02 can lock the wordmark and this brief's placeholders resolve.
- **v3 build order (app-flow §14.1):** onboarding and units → Training mini-onboarding and inventory → daily-routine Today → guided session → mesocycle closing. For each slice the component work in §8.4 (Agent 05/06) comes first, then screen assembly (Agent 12, with Agent 09 for components: daily routine list, guided exercise screen, walk form, equipment inventory, proposal card, health-check list).
- **Gates (non-negotiable, not overridden):** Agent 15 accessibility review of the new surfaces (§12 table: steppers, timer, date field, session dots, statuses) · Agent 16 frontend security review (health-check and pain data in local storage and logs, no values in analytics: NFR-04) · Agent 17 for the data it touches. Block merge on open Critical/High.
- **Coach content:** training and food copy, referral wording, safety stops and the closing-review headlines are owned by the Training and Nutrition coaches; this brief only fixes structure, tone and states (§13.1).
- **Before build starts:** Q-V3-02/11 (cohort/platform) are **closed** — Colombia test, US descriptive, no iOS (§1.1). The PO still answers Q-V3-09 (check-in) and the remaining open items in §16 that shape design; the contradictions in §18 are resolved by their owners.
- This document is a **living brief**: any design agent may request clarifications reflected here. If the name or palette changes, flag the cascade (Agent 02 → 03/04 → 05/07 must re-validate).

---

## 18. Contradictions and gaps with app-flow v3 and PRD v3 **[v3]**

Found while writing v3. This brief **does not edit** `app-flow.md`, `PRD.md` or the other sources; each row names the owner who should resolve it. Where a decision was needed to keep designing, the **design default** is stated and flagged as provisional.

| # | Where | Contradiction or gap | Design default used here | Owner |
| - | ----- | -------------------- | ------------------------ | ----- |
| 1 | PRD FR-A05 vs app-flow §4.1 #0 | FR-A05 says **not checking the 18+ box → Blocked**; app-flow shows a required checkbox that disables the button. Today's code has a separate "I'm under 18" button | Button disabled until both boxes are checked, plus the existing "I'm under 18" action routing to Blocked | PM (Agent 03) |
| 2 | PRD Q-V3-13 vs the built `HealthCheckScreen` | v3 specifies 7 Yes/No rows with no preselected answer and leaves "None of these apply" to UI/UX; the v2 code already has a one-tap button that sets all 7 to No | Keep it as a **fill action** (visible, announced, rows editable, no auto-advance) | UI/UX + Training Coach |
| 3 | app-flow §6.0/§6.3 vs PRD NFR-01/FR-A14 | **Physio-recovery review before the first plan** (pain declared or Q5 Yes) is an agent step, but plan generation is on device and offline-first. How the review reaches the app, and what the user sees while it is pending, is not defined | A neutral pending state on T5/T9, no blocking spinner | Training Coach, Agent 04 |
| 4 | app-flow §6.4/§6.5 + PRD FR-B28/FR-B29 vs NFR-01 | The closing **decision function is local and offline**, but a proposal that changes days, minutes, steps, cardio or a sport needs the `nutrition-coach` hand-off **before it is shown**. Offline behavior of those variants is undefined | The card never shows an unresolved proposal; no copy for "waiting for a check" is invented | Training Coach, Nutrition Coach |
| 5 | app-flow §6.4 vs FR-E06 | A dismissed coach proposal stays "revisitable in Proposals"; for the **closing card** "Not now" the sources only say the previous block repeats. Whether it remains revisitable is not specified | Not revisitable beyond the Proposals list entry; Accept stays on the review screen | PM |
| 6 | app-flow §6.6 vs PRD FR-A18/FR-B26 | Two mechanisms for one action: a **Profile edit** of place or equipment ("builds a new plan from next week") and the **persistent-change proposal** ("rest of the mesocycle rebuilt, structure kept") | Both surfaces designed; the relationship is unresolved | Training Coach, PM |
| 7 | app-flow §6.0.1 vs the minimum-equipment rule | The rule says "dumbbells with ≥ 3 weights **or adjustable**" but the inventory table has no adjustable-dumbbell entry | "Adjustable: lowest, highest, step" generating the weight chips | Training Coach |
| 8 | app-flow §1.5 vs §6.0.1/§6.7 | §1.5 says "convert only for display" **and** wants a US dumbbell set to not turn into rounded kg. A metric-display user would see "4.5 kg" for a 10 lb dumbbell | **Equipment is shown as typed, with its unit**, even after switching Units; body metrics and history are converted | Training Coach, UI/UX |
| 9 | app-flow §6.0.1 and Q-V3-14 | Only US plate and dumbbell increments are listed (unvalidated); **no metric plate set** is defined | Quick-add chips for imperial only; metric chips pending the Training Coach | Training Coach |
| 10 | `ui-ux-brief.md` v1 §10.1 vs app-flow §4.1 and §14.1 #7 | Old brief: 3 skippable onboarding cards and "Skip for now". v3: consent + 4 data points, **no Skip** on consent, data and safety screens; goal, days and sleep moved into blocks | Replaced in §10.1/§10.3/§10.12 | UI/UX (done here) |
| 11 | `ui-ux-brief.md` v1 §1/§3/§8.3 vs app-flow §5 | v1: the index number is the **Level-1 hero** of Today and Today answers "push or rest?" first. v3: the **routine list is level 1**; the index is level 2 | Routine first, with a one-line decision (band + sentence) in the header so decision-first still holds; `RecoveryIndexCard` becomes medium weight | UI/UX (done here); PM to confirm the intent |
| 12 | v1 brief and PRD NFR-08 vs the repository | v1 said touch targets ≥ **44**; PRD NFR-08 and `spacing.ts` use **48** | 48 everywhere | UI/UX (done here) |
| 13 | PRD §5.3 FR-C12(a)/FR-C13 vs app-flow §5.1 (updated Nov 11) | PRD still describes the coarse rule (non-strength day with green/yellow → "Complementary and/or Walk"; rest day or red → Rest; Walk "× 5 days/week"; PRD Q-V3-15 open). app-flow §5.1 now has day kinds, one rest day, full vs short walks, rest by band and the walk-day goal | This brief follows **app-flow §5.1** and only cites it, without restating the rule | PM (Agent 03) to realign FR-C12/FR-C13/Q-V3-15 |
| 14 | app-flow §5.1 vs §4.3 | ActiveLimited: "no complementary core with load" suggests an unloaded complementary may exist, while §5.1 also says these users have **no day kinds** and only the light-activity row | Only the light-activity row (and Rest) for ActiveLimited | Training Coach |
| 15 | app-flow §5.1 vs §6.0 (ActiveLimited) | After a health-check Yes the sources do not say whether the goal and the rest of the mini-onboarding are still asked, or whether the Training setup is marked complete | Limited path ends with the light-activity summary; goal not asked | Training Coach |
| 16 | app-flow §6.3 vs PRD FR-A22/NFR-13 | Emergency numbers by region: 911/988 **to verify**; app-flow §7.0 F4 also needs the crisis resource | Region copy keys only; no number typed in a message | Training/Nutrition Coach |
| 17 | app-flow §7.2/§7.0 F6 vs FR-D12 | US example-food **grams are unverified** (⚠ approximate), yet F6 shows grams in small text | Portion shown without grams until verified | Nutrition Coach |
| 18 | app-flow §8 vs FR-A23 | Sleep mini-onboarding: no statement on whether the user can skip it. The index shows low confidence until it exists | A plain "Skip for now" with the consequence line | PM |
| 19 | app-flow §4.1 vs the Blocked rule | The sources give no recovery path for a user who mistyped the date of birth; v3 requires no data retained for Blocked users | None (delete and restart); flagged for PO | PO |
| 20 | PRD A-022 / NFR-10 vs the v1 brief | v1 assumed Android, Colombia, es-CO, kg. **PO 2026-11-11:** test stays in Colombia; US is design target / descriptive only; no iOS decision | §1.1 updated to the locked decision; imperial + English remain design-target surfaces | PO (done); UI/UX (done here) |
| 21 | `front/` vs v3 | `limits.ts` has only kg/cm constants; `YearPicker` captures only a year; `ProposalCard` has no metrics slot; session dots have no `partial`/`replaced`; no rest timer, walk form, inventory or unit toggle exist | Listed as modified/new in §8.4 | Agents 05/12 |

---

## 19. v4 delta (2026-12-01) **[v4]**

Agent 09, from `lean/value/v4-evaluation-2026-12-01.md` part B and `planing/app-flow.md` v4. **This section is the v4 addition.** Sections 1–18 stay the v3 brief. Do not invent tokens: color, type and spacing stay §4, §5 and §6. New components are compositions of those tokens plus the §8.4 primitives.

| Date | Revision |
| ---- | -------- |
| 2026-07-22 | v1 brief. Superseded by v3 where the box under the header says so. |
| 2026-11-11 | v3 brief. Sections 1–18. Marked **[v3]**. |
| 2026-12-01 | **v4 delta.** This section only. Marked **[v4]**. Founder override: build now, validate in production. Agents 15 / 16 / 17 still review code. |

**[v4] replaces**, when the matching flag is on: the tab line in §10 (`Hoy · Entreno · Comida · Progreso`; Sueño becomes a stack screen); the Today level-1 hero in §8.3 and §10.2 (Plan del día, not the routine list and not the 0–100 number); the daily check-in sheet (§10, **"Registro de 30 s"**); the Sleep mini-onboarding (§10.12); the plan-reveal ending (§10). The band rules in §4.1 and §8.3 still govern **"Energía de hoy"**: same three bands, icon + word + color, never color alone. es-CO words **"Alta" / "Media" / "Baja"** (en: high / medium / low) label green / yellow / red. The 0–100 number moves behind **"¿Por qué?"**.

### 19.1 Component inventory (evaluation B3)

Status words match the evaluation. "Planned in §8.4, not built" means the v3 brief already named the component and the repository still does not have it. No new color, type size or spacing token is required for this list.

**Reuse**

`Button`, `Card`, `Text`, `Num`, `Banner`, `Sheet`, `Snackbar`, `Skeleton`, `EmptyState`, `SegmentedControl`, `ChipMultiSelect`, `NumberStepper`, `Slider`, `TrendMini`, `CoachChat`, `SleepLogForm`, `NutritionCheckin`, `WalkForm`, `ComplementaryChecklist`, `RestConfirm`, `GuidedRestTimer`, `ProposalCard`, `MealsCard` / `MealSlotSection` / `RecipeOptionCard` / `RecipeDetailSheet`, `FoodPrefsSheet`, `AnchorsCard`, `OnboardingScaffold`.

**Adapt**

| Component | v4 change |
| --------- | --------- |
| `RoutineList` | Becomes **Plan del día**: ≤ 3 items, exactly one primary CTA |
| `RoutineItemRow` | Adds kinds `food_focus`, `track`, `guide` beside the v3 kinds |
| `RecoveryIndexCard` | Variant **"Energía de hoy"**: icon + word + color, medium weight (level 2). Number only in the **"¿Por qué?"** sheet |
| `BandPill` | Labels es-CO **"Alta" / "Media" / "Baja"** (en: high / medium / low). Still icon + word + color |
| `CheckinScales` | Quick variant inside **"Registro de 30 s"** (energy + pain yes/no). Full scales stay the detail path |
| `GuidedSetLogCard` | Beginner path becomes `SetRow`: one tap, stepper only on **"Hice menos"**. RIR control on the **last set only**, for every user |
| `WeightCard` | Adds waist (cintura). Moves from Food to **Progreso** |
| `TodayAccumulatedSection` | Drops the weight trend once Progreso exists. Walk count stays **count-up** (`app-flow.md` §5.1); not **"{{count}} de {{goal}}"** |
| `GoalOptionGrid` | **"Bajar de peso"** first. No preselection |
| `MainTabs` | Four tabs, labels from i18n: `Hoy · Entreno · Comida · Progreso` |

**New**

| Component | Role | Built on |
| --------- | ---- | -------- |
| `RouteProgress` | **"Día N de 7"** during **"Tu ruta de 7 días"**. One sentence for the screen reader | `Text`, `Num` |
| `MinimalDaySheet` | **"¿Día complicado? Haz lo mínimo"**. Reasons **[Poco tiempo] [Sin energía] [Las dos]**. **"Volver al plan completo"** stays on the sheet | `Sheet`, `Button` |
| `QuickLogSheet` | **"Registro de 30 s"** | `Sheet`, `CheckinScales`, `SleepLogForm` |
| `WinsList` | **Victorias pequeñas**, max 5, count up | `Card`, `Text` |
| `WeeklyReviewScreen` | Flow E in `app-flow.md` §15.1 | `WinsList`, `ProposalCard`, `TrendMini` |
| `ProgressScreen` | The Progreso tab | `WeightCard`, `WinsList`, `ListRow` (Sleep entry) |
| `GuideScreen` + `GuideCard` | Offline guides, es / en | `Card`, `Text`, `Button` |
| `TechniqueSheet` | **"Técnica en 60 s"**: 3 cues, no video | `Sheet`, `Text` |

Already named in §8.4 and still not built, now required by v4: `SetRow`, `LoadStepper`, `MediaSlot` (collapses to the 3 cues; video is out of this cycle), `UnitNumberField` (needs the waist variant, **cm / in**, same pattern as weight), `ReferralCard`.

**Retire** (once Plan del día ships; §8.4 already listed them): `NextActionCard`, `TodaySessionCard`.

### 19.2 Copy principles (evaluation B4)

Extends §13.1. User-facing strings below are es-CO; en ships the same meaning. No new tone token.

- Trends, not days: **"Mira tu promedio de la semana, no el peso de hoy."**
- Minimums, not maximums: **"Si solo haces 2 cosas hoy, que sean estas."** Never "sin excusas".
- No good or bad food: **"Pan sí: uno al día, el que más te guste."** Out of both locales: "pecado", "cheat", "quemar", "ganarte la comida".
- Common exercise name first. Effort is **"Te quedaban 2 más"**, not the string "RIR", on a beginner screen. The last-set choices are **"Ninguna"** / **"1 o 2"** / **"3 o más"**.
- Rest and the minimum count: **"Hoy descansaste. También es avanzar."** A minimum day closes with **"Con esto, hoy cuenta"**.
- Honest pace, only where a rate is allowed: **"0,5–1 kg por semana es buen ritmo; algunas semanas no verás cambio y es normal."**
- Wins do not mention the scale or the body. Out: **"abdomen plano"**, **"flacidez"**. No streaks, no **"fallaste"**.
- No new doctor pathway. Safety floors stay, including **"Si sientes dolor en el pecho, para y llama al 123"** (the number is the regional key; 123 is the Colombia example). es-CO vocabulary: **domicilio**, **corrientazo**, **almuerzo**.
- Promise the user can see: **"Tu ruta de 4 semanas"**. Not a 12–16-week claim.
- Food selector: **"¿Dónde comes hoy?"** with **Casa · Fuera · Sin cocinar · Domicilio**. Still no kcal and no macros.

### 19.3 Accessibility notes (evaluation B5)

For Agent 15. Uses the checks already in §12 (contrast, focus, ≥ 48 dp, 200 % text, reduce-motion, icon + word + color). No new target size and no new color.

- `RouteProgress` is announced as **one sentence** (example: **"Día 3 de 7, 2 completados"**), not as three separate numbers.
- **"Energía de hoy"** is icon + word + color, and the word is announced when it changes. Color is never the only signal (§4.1).
- **"¿Cuántas más podías hacer?"** is a radiogroup. The three options are real radio items, not a text field.
- Session result buttons (**"Hice las 10"**, **"Hice menos"**, **"No pude"**) are **≥ 48 dp** and stacked. They do not sit side by side at a width that drops under 48 dp.
- **"Volver al plan completo"** is a visible control on the minimum-day sheet. It is not a toast and it does not disappear on a timer (WCAG 2.2.1).
- Trends use an arrow **and** a word, with alternative text. No celebration animation. Honor `prefers-reduced-motion` (§11).
- Guides use heading roles (`header`), stay readable at **200 %**, and put no text inside images.
- The four tab labels are text plus an icon, from i18n, in es and en. The Sleep stack screen keeps a visible name (**Sueño**) and is reachable from Progreso and Profile without a tab.

---
