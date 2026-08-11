# Attack Surface — Lineicons Integration

**Date:** 2026-08-11  
**Agent:** 16

## New third-party packages

| Package | Version locked | Role | Runtime network? |
| ------- | -------------- | ---- | ---------------- |
| `@lineiconshq/free-icons` | 1.0.6 | IconData SVG string catalog (~4 MB dist) | No (data only; no `require`/`fetch` in dist) |
| `@lineiconshq/react-native-lineicons` | 0.0.3 | Parses `icon.svg` → `react-native-svg` `Path` | No |
| `react-native-svg` | 15.15.4 | Native SVG renderer | No |
| `meilisearch` | 0.53.0 (transitive) | Declared by free-icons@1.0.6 | **Installed but unused** by published free-icons dist |
| `@lineiconshq/free-icons` | 0.0.1 (nested via RN pkg) | Duplicate tree; React-component era package | No |

## UI surfaces using icons

| Surface | File | Icon source | a11y pattern |
| ------- | ---- | ----------- | ------------ |
| Tab bar | `MainTabs.tsx` | `AppIcons.*` | Tab label provides name; icon decorative |
| Profile header | `TodayStack.tsx` | `AppIcons.profile` | `profileA11y` on Pressable + Icon |
| Pillar shortcuts | `TodayScreen` → `PillarShortcut` | sleep/exercise/nutrition | Pressable `accessibilityLabel={label}` |
| Toggle buttons | `ProfileScreen` | `AppIcons.check` when on | Label only; **no `accessibilityState.checked`** |
| Band pill | `BandPill.tsx` | View dot (not Lineicons) | `accessibilityLabel={label}` |

## Dangerous sinks reviewed

| Sink | Present? | Notes |
| ---- | -------- | ----- |
| `dangerouslySetInnerHTML` / WebView HTML | No | RN Path props only |
| Dynamic remote SVG URL | No | Static named imports |
| User-controlled `IconData` | No (current callers) | `PillarShortcut` accepts `IconData` type — keep allowlisted |
| New `EXPO_PUBLIC_*` / secrets | No | None in this diff |
| Client storage for icons | No | — |

## Integrity notes

- npm packages signed (`signatures` present on registry metadata)
- Maintainers: `naim-pimjo`, `lineicons.com` (Lineicons / Pimjo)
- RN package maturity: `0.0.3` (pre-1.0)
- free-icons README claims “Zero Dependencies” but `package.json` lists `meilisearch`
