# design-sync notes — front (Recovery Coach UI)

This repo has no web build of its own (Expo/React Native only, no Storybook,
no react-native-web). The sync pipeline is custom-built for this repo:

- `design-system/entry.ts` — synth entry re-exporting the real `src/ui/*`
  components (not a reimplementation — same source, same behavior).
- `design-system/build.mjs` — pre-build esbuild pass that bundles that entry
  with `alias: {"react-native": "react-native-web"}`, producing
  `dist/index.es.js`. This is what the design-sync converter treats as the
  package's "already-built dist". Re-run via `node design-system/build.mjs`
  before every `package-build.mjs` call (this is `cfg.buildCmd`).
- `design-system/DesignSystemProvider.tsx` — the `cfg.provider` component.
  Wraps every preview in the real `ThemeProvider` (hardcoded to the app's
  actual font family names) + `SafeAreaProvider` (with static initial
  metrics) + a themed background `View`.

## Known render warns (triaged — don't re-chase on future syncs)

- None currently outstanding. Two warns were hit and fixed during authoring,
  not triaged around:
  - `[RENDER]` root-empty on every component: react-native-web injects
    `<style id="react-native-stylesheet">`, and the checker's `[id^="r"]`
    mount-root selector matched it first (empty via CSSOM, not textContent).
    Fixed by renaming that id in `DesignSystemProvider`'s `useEffect`. If a
    react-native-web version bump changes that id, this will resurface.
  - `[RENDER_THIN]` on `Icon`/`Sheet`: dark-theme foreground content on the
    pane's white capture background was near-invisible (case-sensitive `SVG`
    vs `svg` tagName in the checker's paint heuristic also contributed for
    Icon specifically). Fixed by wrapping every preview in a themed
    background `View` (`ThemedBackground` in `DesignSystemProvider.tsx`).

## Deliberate scope decisions

- `CoachChat` ships only an `Offline` story. The loaded/sending/error states
  depend on a real network call to the backend API; they're not statically
  renderable and were skipped per the skill's own guidance rather than faked.
- All components are grouped `general` (or `layout` for `Row`/`Stack`/
  `ScreenScroll`) — `src/ui/*` is flat with no subdirectories or `@category`
  JSDoc, so the converter's dir-based grouping heuristic has nothing to key
  off. Improving this means either reorganizing `src/ui/` into subfolders
  (primitives/product) or adding `@category` JSDoc comments — neither was
  done here to avoid touching the app's real source structure.

## Re-sync risks

- `design-system/fonts.css` (`cfg.extraFonts`) points at
  `node_modules/@expo-google-fonts/.ignored_inter/...` and
  `.ignored_plus-jakarta-sans/...` — these are the *real* shipped font files,
  but the `.ignored_*` folder naming is an internal detail of those packages.
  A version bump could change the path; if `[FONT_MISSING]`/`[FONT_DANGLING]`
  fires on a re-sync, re-locate the `.ttf` files under
  `node_modules/@expo-google-fonts/`.
- `componentSrcMap` in `config.json` is a manually maintained list of all 24
  `src/ui/*` components. Adding a new component to the real app's `src/ui/`
  requires adding it to `componentSrcMap` (and `design-system/entry.ts`) by
  hand — there's no `.d.ts` tree for auto-discovery here (this is an app,
  not a published package).
- `design-system/build.mjs`'s `external` list (`react`, `react-dom`,
  `react-native-web`, `react-i18next`, `i18next`) must stay narrow — anything
  else marked external skips the `alias: react-native → react-native-web`
  rewrite and breaks at the *converter's* bundling step instead (a package
  that internally does `require("react-native")`, like `react-native-svg` or
  any `expo-*` module, must be left un-externalized so it bundles through
  the aliased pass here).
- `process.env.EXPO_PUBLIC_API_URL` and `__DEV__` are `define`d to safe
  defaults in `build.mjs` (browser has no `process` global). If a new
  component reads another `process.env.*` var, add it to that `define` block
  or the bundle will throw `ReferenceError: process is not defined` at
  runtime for every preview (this was the very first real bug hit here).
- `CoachChat`'s `Offline` story makes no network call; if that ever changes,
  double check preview capture doesn't hang on a real fetch in the design
  agent's sandboxed environment.
