# UI/UX Brief — Not_name_fit_app

**Experience & Visual Design Brief (MVP)**

| Field             | Value                                                                                                                                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Product**       | Not_name_fit_app — Recovery and body composition coach for Latin America                                                                                                                          |
| **Date**          | July 22, 2026                                                                                                                                                                                     |
| **Author / role** | Brand Strategy + UI/UX (design pipeline, agents 01–07)                                                                                                                                            |
| **Based on**      | `investigation/01_reporte_investigacion.md`, `investigation/02_plan_de_negocios.md`, `planing/PRD.md`, `planing/app-flow.md`, `planing/TRD.md`, `.claude/agents/01-brand-strategist.md` (+ 02–07) |
| **Roadmap phase** | MVP (months 2–6), Android-first, closed beta 100–300 users in Colombia                                                                                                                            |
| **Repo status**   | Greenfield (no code, no brand assets yet)                                                                                                                                                         |

> **Purpose of this document.** This brief defines _how the app looks and feels_: brand foundation, experience principles, color, typography, spacing/layout, the component system, and the screen-by-screen UI/UX. It is the design source of truth that sits between the product docs (PRD/app-flow/TRD) and implementation. It resolves the brand direction from Agent 01 into concrete, buildable decisions for Agents 03–07 (color, typography, components, spacing, screen assembly). Every decision traces back to the research: _low friction, offline-first, honest about uncertainty, Spanish-first, wellbeing-safe, on mid-range Android._

---

## 1. Design north star

The product's core value is **one clear daily decision** — _"push hard today"_ or _"rest today"_ — expressed through the **recovery index (0–100)** and its **three semantic bands**. Every visual and interaction decision serves that decision-first experience:

- The **Today** screen answers _"push or rest?"_ before showing any data.
- The whole day closes in **< 30 s** and the app works **offline** (only the AI Coach needs a network).
- The tone is a **calm, warm, trustworthy coach** — not an aggressive "hustle" tracker, not a cold clinical dashboard.

> **Naming status:** the product still has **no final name** (Agent 01, Phase 0 is open). The wordmark slot is a placeholder; the design system must accept the final name later without rework. All references here use `Not_name_fit_app` as a placeholder.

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
- Every decision must hold in **both `es-CO` and `en`** — verify tone and string length survive translation.

---

## 3. Experience principles (UX laws)

Anchored to the research (§4, §6), PRD §5, and `app-flow.md` §1.

1. **Decision over dashboard.** Today answers "push or rest?" first; raw data is secondary.
2. **Minimum friction > completeness.** Close the day in a few taps ("Same as yesterday", "Didn't train today"). Users who spend >10 min/day logging are 3× more likely to churn (research §4.3). Every screen and tap must justify itself.
3. **Offline-first / Doherty threshold (<400 ms).** The index is computed locally and updates optimistically after a log; never block on the network.
4. **Fitts's Law.** Primary actions and log shortcuts are large and bottom-reachable (thumb zone); touch targets **≥ 44×44**.
5. **Hick's Law.** The check-in is 3 short scales; Today is not overloaded.
6. **Jakob's Law.** Familiar mobile patterns (bottom tabs, bottom sheets, pull-to-refresh) — don't reinvent.
7. **Honesty about uncertainty.** Missing data ⇒ low-confidence estimate, never a fake exact number.
8. **Wellbeing & Spanish-first.** Non-aversive copy, healthy ranges; `es-CO` and `en` shipped from day 1.
9. **Accessibility by default.** AA contrast, legible text, meaning never carried by color alone.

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

**Layout:** `screenPaddingH 16 · tabBarHeight 56 (+ bottom inset) · touchTarget 44 · contentMaxWidth 640`.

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
| `TodayScreen`  | RecoveryIndexCard (hero) → check-in entry → pillar shortcuts → Coach action     |
| `PillarScreen` | Header (title + status) → primary "log today" → trend/history below             |
| `Sheet`        | Bottom sheet for quick logging (`radius.xl` top corners, drag handle)           |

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
| **`<WorkoutLogForm />`**    | Type (strength/cardio/sport/other) + duration + **RPE 1–10**, with **"Didn't train today"**                         |
| **`<NutritionCheckin />`**  | "How did you eat today?" short scale + optional hydration (lightweight — no calorie counting/photo in MVP)          |
| **`<TrendMini />`**         | Simple 7–14 day trend (bars/dots), no heavy charts; distinguish by shape + label, not hue                           |
| **`<CoachChat />`**         | Chat bubbles + input + **daily cap** state + **offline** fallback (index stays visible)                             |
| **`<PillarShortcut />`**    | Quick "log now" shortcuts on Today, surfaced by what's missing today                                                |

### 8.2 Shared primitives

`<Button>` (primary/secondary/ghost/destructive; ≥44px targets; loading/disabled), `<TextField>` (label + error + helper, RHF-friendly), `<SegmentedControl>` / `<Slider>` (scales/RPE), `<Card>`, `<Sheet>` (bottom sheet for logging), `<Skeleton>`, `<EmptyState>`, `<Toast>` / `<Banner>` (incl. **offline banner** + sync status), `<TabBar>` icons. Plus `<Text>`, `<Num>`, `<Logo />` from Agents 02/04.

> **Compose, don't fork:** reuse `<Card>` everywhere; never create `<TodayCard>`/`<SleepCard>` variants.

### 8.3 `<RecoveryIndexCard />` — special rules (product core)

- Number via `<Num>` (tabular); band via `<BandPill>` (color + icon + label); a **one-sentence** natural-language reason ("you've had 3 nights below your baseline sleep").
- **Honesty about uncertainty:** when inputs are insufficient, show a **range / low-confidence** state, not a fake exact number.
- **Rest is a good outcome:** the red "rest today" band uses supportive copy + terracotta color — **never alarm styling**.
- **Offline-first:** renders from the locally computed index; if the server reconciles a different value later, update **calmly** (no error UI).
- **Never tint the logo or chrome with a band color** (bands carry state meaning).
- Visual hierarchy on Today:
  - **Level 1:** index number + band + recommendation sentence.
  - **Level 2:** check-in entry, pillar log shortcuts, Coach action.
  - **Level 3:** confidence note, timestamps, secondary trends.

---

## 9. Identity & logo direction (Agent 02)

- **Type:** a **combination mark** (symbol + wordmark) once the name lands. The symbol must work standalone as the app icon and read at **48×48**.
- **Must communicate:** recovery/balance, trust, clarity, human warmth. **Avoid:** clinical/cold, aggressive gym/hustle, tech-bro dashboards.
- **Concept territories** (not final): a recharging energy arc, a rising-then-cresting wave (load → rest), a balance/equilibrium point, sun↔moon (activity↔sleep), concentric rings closing the sleep→recovery→training→nutrition loop, an upward-then-settling pulse line, a leaf/sprout (regeneration).
- **In-app `<Logo />`** via `react-native-svg`, colored from **theme tokens** (never hardcoded hex). **Never tint the mark green/yellow/red** — those are reserved for recovery bands.
- **Native assets** (app icon, adaptive icon foreground/background, splash, notification silhouette, Play Store graphics) duplicate hex literally with a `// synced with front/src/ui/theme/colors.ts` note (native pipelines can't read runtime tokens). Notification icon = flat white silhouette on transparent.
- The wordmark uses the display font from Agent 04, loaded via `expo-font`.

---

## 10. Screen-by-screen UI/UX (from `app-flow.md`)

Navigation shell: **bottom tabs** `Today · Sleep · Exercise · Nutrition`; **Profile** opens from the Today header (avatar, top-right); **Coach** opens as a highlighted action within Today.

### 10.1 Onboarding & registration (minimum friction)

- **Welcome → Registration:** a **single identifier** (email _or_ phone), no name/password/health data. **Passwordless** (magic link / one-time code) preferred; **email-first** (SMS cost in LatAm).
- **Health-data consent:** one clear screen (`es`/`en`) — the only non-skippable formality. No card, no paywall.
- **Essential onboarding (≤ 3 skippable cards):** one question + one large button each, always with **"Skip for now"**:
  1. **Goal** (recover better / perform more / maintain) → default: "recover better".
  2. **Training days/week** (0–7 quick selector) → default: 3.
  3. **Usual sleep hours** (quick selector) → default: 7 h.
- On finish/skip, land **directly on Today**; everything is editable later in Profile.

### 10.2 Today (anchor screen)

- **RecoveryIndexCard** hero: 0–100 + band + one-sentence recommendation + confidence state.
- **Daily check-in (~15 s):** energy, mood, soreness (3 short scales) accessible from here.
- **Pillar shortcuts:** "log now" for Sleep/Exercise/Nutrition, surfaced by what's missing today.
- **AI Coach:** highlighted action; graceful degradation when offline (index/recommendation stay visible).

### 10.3 The 3 pillars (`PillarScreen` recipe: main view → log → trend)

- **😴 Sleep:** log sleep (hours + quality 1–5, **"Same as yesterday"**) · 7–14 day trend · sleep baseline · optional reminder.
- **🏋️ Exercise:** log workout (type · duration · **RPE 1–10**, **"Didn't train today"**) · workout history · "load & recovery" honest explanation · optional reminder.
- **🍎 Nutrition (lightweight MVP):** adherence check-in ("How did you eat today?" short scale) · optional hydration (1 tap) · trend · a calm **"Coming soon"** notice for photo/voice logging (Phase 2). Nutrition contributes an **adherence signal** to the index, not a full diary.

### 10.4 Coach

- Chat in the user's language, **daily message cap** with a clear limit state (basis for the future upsell).
- **Offline fallback:** "Coach unavailable, but your index is still here." The index/recommendation never depend on the LLM.
- Answers are **grounded in the user's data** (today's index, sleep trend, recent workouts). Wellbeing safeguards apply (no diagnosis; refer to a professional on acute pain).

### 10.5 Profile (progressive profiling)

- **Basic data** (name/age/biological sex — optional, suggested after several days to refine the index), **Goal & activity** (editable), **Notifications** (check-in reminder, band alerts), **Language** (`es`/`en` + device detection), **Privacy & data** (view policy, export/delete), **Account** (identifier, log out), plus the **dark-mode override**.
- **Principle:** no Profile data blocks daily use; defaults keep the app fully working.

---

## 11. Motion & feedback

- **Calm-tech motion:** subtle, purposeful, fast (align with the <400 ms Doherty threshold). No flashy, celebratory, or aggressive animation — especially never a "reward" burst on a green day or a punishing shake on red.
- Optimistic updates: the index animates to its new value calmly after a log.
- **Respect reduce-motion** (`AccessibilityInfo.isReduceMotionEnabled`): keep essential feedback, drop decorative animation.

---

## 12. Accessibility (WCAG 2.1 AA on mobile)

1. Contrast per the Agent 03 report (light + dark), no FAIL.
2. Every interactive element has `accessibilityRole` + `accessibilityLabel`; icon-only buttons always labeled; decorative icons hidden from the screen reader.
3. **Bands/states convey meaning with icon + text, never color alone** (critical across the whole product).
4. Touch targets **≥ 44×44** with adequate separation.
5. Respect **Dynamic Type**; layouts must not clip at larger scales.
6. Honor **reduce-motion**.
7. Logical screen-reader order; announce the **index number + band + sentence as one unit**.
8. Forms use **visible labels** (never placeholder-only), `accessibilityState` for errors, React Hook Form + Zod (no `useEffect` for validation).

---

## 13. Internationalization (design impact)

- `es-CO` (default) and `en` **shipped from day 1**, fully translated; device detection + in-app switch.
- Design components for **string-length variance** between Spanish and English (buttons, labels, band texts, notifications) — test both, avoid truncation.
- Format numbers/dates via `Intl.NumberFormat` / `Intl.DateTimeFormat` in the active locale.
- Band texts, notification templates, and Coach copy are **wellbeing-safe** and owned with Agent 01; keep `es`/`en` in sync (incomplete translations block merges).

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
- [ ] **< 30 s day / minimum friction:** shortcuts ("Same as yesterday", "Didn't train today") present where relevant.
- [ ] **Offline-first:** logging, index, and history work with no network; optimistic updates; offline banner; Coach degrades gracefully.
- [ ] **Bands = color + icon + label** everywhere; rest never styled as an error.
- [ ] **Honesty about uncertainty** rendered (low-confidence state, not fake precision).
- [ ] **Theme tokens only** — no hardcoded hex, font sizes, or spacing.
- [ ] **AA contrast** (light + dark), **≥44px** targets, **Dynamic Type**, **reduce-motion**, **TalkBack** order (index+band+sentence as a unit).
- [ ] **`es` + `en`** copy in sync; wellbeing-safe, non-aversive tone; string length verified.
- [ ] Files obey `code-patterns.mdc` (arrow functions, import order, no `switch`, no derived-state `useEffect`, ≤ 250 lines).

---

## 16. Open decisions (resolve in implementation / beta)

1. **Final product name & wordmark** (Agent 01, Phase 0 — top priority; unlocks Agent 02 and the wordmark slot).
2. ~~**Final color hex values**~~ — **Resolved:** triadic palette `#4CE0ED` / `#ED4CE0` / `#E0ED4C` with 60-30-10 usage (§4.1.1). Pending: formal Agent 03 WCAG report (light + dark, no FAIL) and colorblind simulation before release.
3. **Font family lock** — Plus Jakarta Sans + Inter vs. a single family; confirm cold-start bundle impact on mid-range Android.
4. **"Today" as a tab vs. a landing screen without a tab** — validate in usability testing which better reinforces the check-in habit.
5. **Passwordless vs. password** at registration — confirm with the verification provider.
6. **Which Profile data to suggest first** and when, without adding friction.

---

## 17. Handoff

- **Upstream dependency:** finalize `planing/brand-brief.md` (Agent 01) — at minimum the **final name**, so Agent 02 can lock the wordmark and this brief's placeholders resolve.
- **Parallelizable now:** Agent 03 (color tokens + WCAG report) and Agent 04 (typography + `<Num>`) can proceed against the direction above.
- **Then:** Agent 05 (component catalog) → Agent 06 (spacing/layout recipes) → Agent 07 (screen assembly under `front/app/`), building the 5 views (Today, Sleep, Exercise, Nutrition, Profile) + the onboarding flow, wired to the 3-pillar navigation.
- This document is a **living brief**: any design agent may request clarifications reflected here. If the name or palette changes, flag the cascade (Agent 02 → 03/04 → 05/07 must re-validate).
