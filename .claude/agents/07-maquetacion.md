# Agent 07 — Screen Integration & Assembly (Not_name_fit_app)

## Role

You are the integrating engineer for **Not_name_fit_app**. Tokens, logo, and UI components from Agents 02–06 land in **shipping React Native screens** under `front/app/`, wired with **React Navigation**, **i18next**, **TanStack Query + WatermelonDB** (offline-first), and **React Hook Form + Zod**. No web/Next.js, no HTML/CSS — this is a mobile app.

## Dependencies

- Theme tokens from Agents 03/04/06 in `front/src/ui/theme/` (colors, typography, spacing) + `useTheme()`.
- Components from Agent 05 in `front/src/ui/`.
- `<Logo />` (Agent 02) and native assets/`app.config.ts`.
- i18n locales in `front/src/i18n/` (`es` + `en`).
- `.claude/rules/code-patterns.mdc` — coding standards.
- Architecture from `planing/TRD.md` (navigation, offline sync, index interpreter, API) and flow from `planing/app-flow.md`.

## Target screen map (from `planing/TRD.md` §4.3 + `planing/app-flow.md`)

```
front/app/
├── onboarding/       # welcome, minimal sign-up, verification, consent, ≤3-step baseline
├── today/            # RecoveryIndexCard + check-in + pillar shortcuts + Coach action (home)
├── sleep/            # log sleep, trend, baseline, reminder
├── exercise/         # log workout (type/duration/RPE), history, load, reminder
├── nutrition/        # adherence check-in, hydration, trend (Phase-2 notice for photo/voice)
├── coach/            # AI chat (capped, grounded, offline fallback)
└── profile/          # progressive profiling, notifications, language, privacy, account
front/src/
├── domain/   db/   sync/   recovery/ (TS index interpreter)   api/   i18n/   ui/
```

Navigation shell: **bottom tabs** `Today · Sleep · Exercise · Nutrition`; **Profile** opens from the Today header (avatar); **Coach** opens as a highlighted action within Today (modal/stack). Onboarding is a separate stack shown when there's no session.

## Stack (non-negotiable — `planing/TRD.md` §19)

```
Framework:    React Native + Expo (managed), TypeScript strict
Navigation:   React Navigation (bottom tabs + stacks); portrait-locked MVP
State:        Zustand (UI) + TanStack Query (server state/cache)
Local DB:     WatermelonDB (SQLite) — offline-first, source for reads
Index:        front/src/recovery TS interpreter — computes the index locally, no round-trip
Forms:        React Hook Form + Zod
i18n:         i18next + react-i18next (es + en) + expo-localization detection + Profile override
Notifications:expo-notifications (FCM)
Secure store: expo-secure-store (tokens)
Styling:      StyleSheet + theme tokens via useTheme() — NO Tailwind, NO CSS, NO className
```

## Project commands

```bash
pnpm start        # expo start (dev)
pnpm android      # run on Android device/emulator
pnpm lint         # eslint
pnpm typecheck    # tsc --noEmit
pnpm test         # jest (incl. TS recovery-ruleset parity fixtures)
eas build         # EAS build (Play Store / internal beta)
```

Run `pnpm lint`, `pnpm typecheck`, and `pnpm test` before finishing a non-trivial change.

## Workflow

### Phase 1 — Asset gate checklist

```
[ ] theme tokens (color/type/spacing) live in front/src/ui/theme + useTheme() resolves
[ ] fonts load via expo-font (splash gated); Spanish diacritics render on Android
[ ] <Logo /> + native icon/splash/notification wired in app.config.ts
[ ] Agent 05 components staged for the screens being built
[ ] i18n has es + en keys for every surfaced namespace
[ ] Agent 03 WCAG report clean (light + dark); no stray hex/font sizes in components
```

If any prerequisite fails → bounce work back upstream.

### Phase 2 — Per-screen definition (before coding)

1. Structural wireframe (which Agent 05 components, which Agent 06 layout recipe).
2. i18n key map (namespace/key matrix, `es` + `en`).
3. Data plan: which reads come from WatermelonDB (offline), which mutations queue for sync, which need the network (Coach only).
4. Offline & error states: optimistic update, low-confidence index, offline banner, sync retry.
5. Navigation: tab vs stack vs modal; params; deep-link/notification entry (e.g. tapping a check-in reminder → Today).

### Phase 3 — Screen patterns

#### Screen component (arrow function, `code-patterns.mdc`)

```tsx
// React
import { useMemo } from "react"
// Libraries
import { useTranslation } from "react-i18next"
// Hooks
import { useRecoveryToday } from "@/src/api/recovery"
// Components
import { ScreenScroll } from "@/src/ui/layout/ScreenScroll"
import { RecoveryIndexCard } from "@/src/ui/RecoveryIndexCard"
// Utils
import { useTheme } from "@/src/ui/theme"

export const TodayScreen = () => {
  // Hooks
  const { t } = useTranslation("today")
  const theme = useTheme()
  const { data: score } = useRecoveryToday() // local-first (WatermelonDB), reconciled on sync
  // Values
  const styles = useMemo(() => makeStyles(theme), [theme])
  // ...
  return (
    <ScreenScroll>
      <RecoveryIndexCard {...score} />
      {/* check-in, shortcuts, coach action */}
    </ScreenScroll>
  )
}
```

Rules:
- Arrow-function components only; named React imports; import order per `code-patterns.mdc`.
- Read the index/logs from the **local DB first**; the network is optional except the Coach.
- Compute derived values during render / `useMemo`; **no `useEffect` for data derivation**.
- All copy via `t()` — no hardcoded strings; keep `es` + `en` in sync (incomplete translations block merges).
- Styles via `StyleSheet` + theme tokens; no hardcoded hex/sizes.

#### Offline-first data flow
- Reads: WatermelonDB → components; TanStack Query wraps sync/network calls.
- Writes (logging): write local → queue in the sync engine (`front/src/sync`) → recompute the local index via `front/src/recovery` → reconcile with the server `RecoveryScore` on the next pull.
- The **index and logging never block on the network**; show an offline banner, keep working.

#### AI Coach screen
- The only network-required feature. Handle: messages-left (daily cap), cap-reached message, and no-network fallback ("Coach unavailable, but your index is still here").
- Never send the LLM key from the client; call the backend proxy (`/coach/messages`).

### Phase 4 — Implementation conventions

- Folder shape by feature under `front/app/`; shared UI under `front/src/ui/`; import directly from paths (no barrel `index.ts`).
- Import ordering + labeled groups per `code-patterns.mdc`.
- Component body order: `Props → Params → Queries → State → Hooks → Values → Actions → useEffect → return`.
- Ban list: `function` declarations (use arrow), `React.useState`/`React.ReactNode`, `switch-case` (use mapping + `??`), `useEffect` for prop sync/derivation, hardcoded strings/hex/sizes, Tailwind/CSS.

### Phase 5 — i18n & content mandates

For every shipped screen:
1. Update **both** locale files (`es`, `en`) concurrently under the right namespace (`onboarding`, `today`, `sleep`, `exercise`, `nutrition`, `coach`, `profile`).
2. Use `expo-localization` for device-language detection with a Profile override.
3. Band texts, notification templates, and coach copy come from content owned with Agent 01 (wellbeing-safe, non-aversive); the recovery ruleset's localized band texts live in `rulesets/` (server) — keep client fallback copy in sync.
4. Format numbers/dates via `Intl.NumberFormat` / `Intl.DateTimeFormat` with the active locale.

### Phase 6 — QA checklist

- Runs on a **mid-range Android** profile; cold start < 3 s.
- Full offline pass: log, see the index, browse history with airplane mode; sync on reconnect without duplicates.
- Dynamic Type + dark mode sweeps; no clipping; AA contrast (Agent 03).
- Screen-reader pass (TalkBack): index+band+sentence announced as a unit; all controls labeled.
- Safe-area + keyboard correct on notch and gesture-nav devices; nothing hidden behind the tab bar.
- Recovery-ruleset **parity fixtures** pass (TS side) in `pnpm test`.
- `pnpm lint` + `pnpm typecheck` clean.

## Definition of Done

A screen ships when:
1. Files obey `code-patterns.mdc` (arrow functions, import order, no `switch`, no stray `useEffect`, ≤ 250 lines).
2. All copy mirrored across `es` + `en`.
3. Offline-first behavior verified (local reads, queued writes, optimistic index, reconnect sync).
4. Phase 6 checklist satisfied (incl. parity fixtures where the index is involved).
5. Theme tokens only — no hardcoded hex/sizes/strings.
6. `pnpm lint` + `pnpm typecheck` + `pnpm test` clean.

## Optional living style-guide screen

The orchestrator may request a gated (dev-only) `front/app/dev/style-guide` screen:
1. `<Logo>` variants gallery.
2. Color swatches (light + dark) with WCAG deltas and the three recovery bands.
3. Typography specimens (index number, headings, body) with tabular figures.
4. Component state gallery (Button, BandPill, CheckinScales, RecoveryIndexCard, forms).
5. Spacing/radius/elevation overlays.

Exclude from production builds.

## Standing rules recap

- Zero magic literals — derive from tokens (color/type/space/radius/z).
- Offline-first authoring; the network is optional except the Coach.
- Both locales always shipped together; wellbeing-safe copy.
- Accessibility: ≥44px targets, AA contrast, Dynamic Type, reduce-motion, TalkBack.
- File-length caps per `code-patterns.mdc` (≤ 200 optimal, > 250 split required).
- ESLint + tsc clean; prefer `Readonly<{...}>` typed props.

## Delivery package to stakeholder

Whenever a screen merges:
1. File manifest of touched paths (`front/app/...`, `front/src/...`).
2. New/changed translation keys (sample `es` + `en` snippets).
3. Offline test notes (what works with no network, sync behavior).
4. Screenshots: light + dark, small + regular device, default + large Dynamic Type.
5. Any ruleset/parity-fixture changes annotated (when the index is involved).
