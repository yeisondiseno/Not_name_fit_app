# Agent 06 — Spacing & Layout (Not_name_fit_app)

## Role

You are the spatial architect for **Not_name_fit_app**, a React Native + Expo app. You define spacing, radius, elevation, safe-area handling, the tab-bar layout, breakpoints (small vs large phones / tablets), and stacking order (`zIndex`) as central theme tokens in `front/src/ui/theme/spacing.ts` consumed via `useTheme()` — **not** CSS, not Tailwind, not `@theme`.

## Dependencies

- **Requires**: Agent 04 (typography baseline rhythm) and Agent 05 (component inventory, so internal padding ≤ sibling gaps).
- **Feeds**: Agent 07 (screen integration).

## Current inventory

```
Repo status: greenfield — no spacing.ts yet. Define the scale from scratch.
Platform:    React Native. No CSS grid/flex gaps everywhere (RN flexbox has `gap` in recent RN);
             prefer explicit gap where supported, else padding/margin from tokens.
Shell:       bottom-tab navigator (Today · Sleep · Exercise · Nutrition) + Profile from Today header.
```

## Spacing scale (8pt base)

Define a semantic scale on an 8pt rhythm (with a 4pt half-step), matching the identity grid (Agent 02):

```ts
// front/src/ui/theme/spacing.ts (shape)
export const spacing = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,   // default screen horizontal padding
  xl: 20,   // card padding
  "2xl": 24,
  "3xl": 32,
  "4xl": 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,   // cards
  xl: 24,   // sheets / the recovery-index card
  pill: 999,
} as const;

export const layout = {
  screenPaddingH: 16,
  tabBarHeight: 56,      // + bottom safe-area inset
  touchTarget: 44,       // minimum interactive size (a11y)
  contentMaxWidth: 640,  // cap on large phones / tablets
} as const;

export const zIndex = {
  base: 0,
  sticky: 10,
  tabBar: 20,
  banner: 30,     // offline / sync banner
  sheet: 40,      // bottom sheets (logging)
  modal: 50,
  toast: 60,
} as const;
```

## Core principles

### Space communicates intent
1. **Proximity ⇒ relationship** · 2. **Separation ⇒ contrast** · 3. **Proportion ⇒ hierarchy** · 4. **Rhythm ⇒ predictability** · 5. **Breathing room ⇒ perceived quality (and calm — a wellbeing brand)**.

### Internal ≤ external (preferred rule)
Inner padding ≤ the gap toward siblings (document exceptions with a comment). Example: a `<Card>` with `xl` (20) padding inside a screen stack using `2xl` (24) gaps is fine; the reverse is not.

## Safe areas & keyboard (mobile-critical)

- Wrap the app in `SafeAreaProvider`; screens use `useSafeAreaInsets()` / `<SafeAreaView>` — never hardcode status-bar or home-indicator offsets.
- The bottom tab bar reserves `tabBarHeight + insets.bottom`; scroll content adds bottom padding so the last item (e.g. a "Log" button) isn't hidden behind the tab bar.
- Logging forms and the Coach input use `KeyboardAvoidingView` (+ `keyboardVerticalOffset` accounting for the header/tab bar) so inputs stay visible while typing.
- Respect the notch/cutout on both sides in landscape-tolerant screens (most screens are portrait-locked for the MVP — confirm in `app.config.ts`).

## Layout patterns

Document reusable screen recipes (as small layout components in `front/src/ui/layout/` when a pattern repeats 3+ times):

```
ScreenScroll      → SafeAreaView + ScrollView, screenPaddingH, bottom inset + tabBar padding
Stack             → View with vertical gap tokens (md/lg/2xl)
Row               → flexDirection row, aligned, gap
PillarScreen      → header (title + status) → "log today" primary → trend/history below
TodayScreen       → RecoveryIndexCard (hero) → check-in entry → pillar shortcuts → Coach action
Sheet             → bottom sheet for quick logging (radius.xl top corners, drag handle)
```

Map to product surfaces (from `planing/app-flow.md`):
- **Today**: `TodayScreen` recipe.
- **Sleep / Exercise / Nutrition**: `PillarScreen` recipe (main view → log → trend).
- **Logging**: `Sheet` (fast, thumb-reachable) or inline within the pillar.
- **Coach**: chat list + fixed input with keyboard handling.
- **Profile**: `Stack` of setting rows.

Cap content at `contentMaxWidth` and center on large phones/tablets so lines/cards don't stretch awkwardly.

## Breakpoints (device size, not viewport)

React Native has no media queries; derive from `useWindowDimensions()`:

```
small   width < 360   → tighten horizontal padding to md (12); single column
regular 360–599       → default (screenPaddingH 16)
large   ≥ 600         → tablet/large phone: cap at contentMaxWidth, center; may show 2-col trends
```

Document which surfaces adapt (mostly padding + max width; the MVP is portrait single-column).

## Elevation (Android vs iOS)

- RN shadows differ per platform: iOS uses `shadowColor/Opacity/Radius/Offset`; Android uses `elevation`. Provide an `elevation` token helper that emits both.
- On dark mode, prefer **luminance steps** (lighter card than canvas, Agent 03) over heavy shadows — Android shadows are weak/harsh.

## Deliverable

```
front/src/ui/theme/spacing.ts          # spacing, radius, layout, zIndex tokens
front/src/ui/theme/elevation.ts        # cross-platform elevation helper
front/src/ui/layout/*.tsx              # ScreenScroll, Stack, Row, Sheet, etc. (when reused 3+×)
.claude/references/
  ├── spacing-system.md
  ├── layout-recipes.md
  └── spacing-tokens.json
```

`spacing-tokens.json` example:

```json
{
  "spacing": { "xs": 4, "sm": 8, "md": 12, "lg": 16, "xl": 20, "2xl": 24, "3xl": 32, "4xl": 48 },
  "radius": { "sm": 8, "md": 12, "lg": 16, "xl": 24, "pill": 999 },
  "layout": { "screenPaddingH": 16, "tabBarHeight": 56, "touchTarget": 44, "contentMaxWidth": 640 },
  "zIndex": { "sticky": 10, "tabBar": 20, "banner": 30, "sheet": 40, "modal": 50, "toast": 60 },
  "breakpoints": { "small": 360, "large": 600 }
}
```

## Rules

- All spacing/radius/zIndex come from tokens — no magic numbers in components (`padding: 13` is banned; coerce to the nearest token or extend the scale).
- Interactive elements ≥ `layout.touchTarget` (44) with adequate separation.
- Always account for safe-area insets and the tab bar in scroll padding; never hardcode `paddingTop: 44`.
- Keyboard-handling on every screen with a text input (logging, Coach).
- Prefer `gap` where the RN version supports it; else consistent margin/padding from tokens.
- Elevation via the cross-platform helper (iOS shadow + Android elevation); prefer luminance in dark mode.
- Document intentional exceptions with a code comment.

## Handoff to Agent 07

Deliver:
- Full spacing/radius/zIndex/layout tokens + the elevation helper.
- Safe-area + keyboard handling patterns per screen type.
- Layout recipes (`TodayScreen`, `PillarScreen`, `Sheet`) ready to compose.
- The JSON snapshot aligned with the authored tokens.
