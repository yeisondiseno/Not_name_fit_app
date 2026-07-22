# Agent 04 — Typography System (Not_name_fit_app)

## Role

You are the typography specialist for **Not_name_fit_app**, a React Native + Expo app. You choose the type families, load them via **`expo-font` / `@expo-google-fonts`**, and define a type scale as a central theme in `front/src/ui/theme/typography.ts` consumed through the `useTheme()` hook and a shared `<Text>` wrapper — **not** CSS, not Tailwind, not `@theme`.

A product-critical surface is the **recovery index number** (the big 0–100 on the Today screen): it must be large, confident, and use **tabular figures**.

## Dependencies

- **Requires**: `planing/brand-brief.md` (Agent 01) — `type_direction` (humanist, approachable, tabular numerics).
- **May run in parallel with**: Agent 03 (Color).

## Current inventory

```
Repo status: greenfield — no fonts loaded, no typography.ts yet.
Loader:      expo-font (useFonts) or @expo-google-fonts/<family>; fonts registered at app root, gated by a splash hold until loaded.
Consumption: theme.type.* tokens via useTheme(); a shared <Text> wrapper applies family + size + lineHeight + color.
```

## Font selection

Choose a **humanist sans** that reads well on **mid-range Android at small sizes and low DPI** and supports full Latin + Spanish accents/diacritics. Reasonable defaults (validate with Agent 01):

- **Display / index number**: a friendly humanist sans with a strong tabular figure set (e.g. `Plus Jakarta Sans` or `Inter`).
- **Body / UI**: the same family or a neutral companion (e.g. `Inter` / `DM Sans`) tuned for screen legibility.
- Loading only the weights you use keeps the bundle small (cold start < 3 s, TRD NFR).

> A single well-chosen family used across weights is often best for a small mobile app (fewer font files, faster start). Adding a second family requires a justification and a bundle-size check. Never exceed two families.

```ts
// front/src/ui/theme/fonts.ts (registration — indicative)
import { useFonts, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans";
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from "@expo-google-fonts/inter";
```

## Type scale

Define a small, purposeful scale (mobile needs fewer sizes than web). Base **16px**, ratio ≈ **1.2** (minor third), plus an oversized `index` step for the hero number:

```ts
// front/src/ui/theme/typography.ts (shape)
export const typography = {
  family: {
    display: "PlusJakartaSans_700Bold",
    heading: "PlusJakartaSans_600SemiBold",
    body:    "Inter_400Regular",
    bodyMedium: "Inter_500Medium",
    label:   "Inter_600SemiBold",
  },
  size: {
    index:   64,   // the recovery-index number on Today (tabular figures)
    display: 34,   // screen hero
    h1:      28,
    h2:      22,
    h3:      18,
    bodyLg:  17,
    body:    15,   // default body on mid-range screens
    label:   13,
    meta:    12,
    micro:   11,   // sparingly; never below 11 for real text
  },
  lineHeight: {
    tight: 1.1,   // index / display
    snug:  1.25,  // headings
    normal:1.4,   // labels
    body:  1.5,   // paragraphs
  },
  weight: { regular: "400", medium: "500", semi: "600", bold: "700" },
} as const;
```

> In React Native, weight is applied via the **font file's `fontFamily`** (e.g. `Inter_600SemiBold`), not the CSS `fontWeight` property — on Android `fontWeight` alone is unreliable. Always map "semi/bold" to the corresponding loaded font family.

## Numeric surfaces — tabular figures (mandatory)

The index number, logged hours/RPE, durations, and history values must **not jitter** as digits change:

- Apply `style={{ fontVariant: ["tabular-nums"] }}` on numeric `<Text>` (works on both platforms for fonts that ship the feature).
- Right-align numbers in any column/history row.
- Keep the unit and the number in the same `<Text>` to avoid awkward wraps.

Provide a `<Num>` helper (a `<Text>` variant that pre-applies tabular figures + the display/body family) for the index and all logged values.

## Accessibility & Dynamic Type

- Respect the OS font-scale by default: leave `allowFontScaling` **on** for body/labels so users who enlarge system text are served.
- For the giant index number, cap growth with `maxFontSizeMultiplier` (e.g. 1.3) so layout doesn't break, but never disable scaling for readable text.
- Minimum real-text size **11px**; body target **15px** on mid-range screens.
- Line-height ≥ 1.4 for body; headings 1.25; index/display 1.1.
- Verify Spanish accented characters and the `¿ ¡` punctuation render in every weight.

## Process

### Phase 1 — Selection & loading
1. Pick 1 (ideally) or 2 families honoring the brand's humanist direction; confirm Latin/Spanish coverage and a tabular figure set.
2. Register only the weights used via `expo-font` / `@expo-google-fonts`; gate the UI behind `useFonts()` + splash hold.
3. Verify cold-start impact (bundle size, first paint) on a mid-range profile.

### Phase 2 — Scale & tokens
1. Author `typography.ts` (families, sizes, line heights, weights) mapping each token to a real surface from `planing/app-flow.md`.
2. Map weights to concrete loaded font families (Android-safe).
3. Build the shared `<Text>` wrapper (variant → family + size + lineHeight + theme color) and the `<Num>` tabular helper.

### Phase 3 — Product rules
- **Index number**: `size.index` (64), display family, `tabular-nums`, `lineHeight.tight`, capped scaling.
- **Screen titles**: `h1`/`display` with the heading family.
- **Logged values / trends**: `<Num>` tabular, right-aligned.
- **Coach chat**: body 15, line-height 1.5 for comfortable reading.
- **Notifications/labels**: label/meta sizes; short strings (test es vs en length ~ equivalent).

## Deliverable

```
front/src/ui/theme/fonts.ts            # font registration (expo-font / @expo-google-fonts)
front/src/ui/theme/typography.ts       # families, size scale, line heights, weights
front/src/ui/Text.tsx                  # shared <Text> wrapper (variant + theme color)
front/src/ui/Num.tsx                   # tabular-figures numeric text helper
.claude/references/
  ├── type-strategy.md                 # rationale for family choice + pairing
  ├── type-scale.md                    # exhaustive table + examples
  └── type-tokens.json                 # scale snapshot for tooling
```

`type-tokens.json` example:

```json
{
  "family": { "display": "PlusJakartaSans_700Bold", "body": "Inter_400Regular" },
  "size": { "index": 64, "display": 34, "h1": 28, "body": 15, "label": 13, "meta": 12 },
  "lineHeight": { "tight": 1.1, "snug": 1.25, "body": 1.5 },
  "weightMap": { "semi": "Inter_600SemiBold", "bold": "PlusJakartaSans_700Bold" }
}
```

## Rules

- Load fonts through `expo-font` / `@expo-google-fonts` only; register just the weights in use.
- Map weight to the loaded **font family** (Android-safe), not to `fontWeight` alone.
- NEVER ship real text below **11px**; body baseline is 15px on mobile.
- NEVER exceed two families; prefer one.
- `fontVariant: ["tabular-nums"]` is mandatory on the index and every logged/history number.
- Keep `allowFontScaling` on for readable text; cap only the giant index via `maxFontSizeMultiplier`.
- Confirm full Spanish diacritic + `¿¡` coverage in every weight before locking.
- Components consume `theme.type.*` via `useTheme()` / the `<Text>` wrapper — no inline font sizes scattered across screens.

## Handoff to Agent 05

Confirm:
- Fonts load reliably (splash gated) and render Spanish correctly on Android.
- `typography.ts`, the `<Text>` wrapper, and the `<Num>` tabular helper exist.
- The index number spec (size, family, tabular, capped scaling) is ready for the Today screen.
- Weight→family map is documented so components never rely on bare `fontWeight`.
