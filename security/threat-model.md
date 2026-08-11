# Threat Model — Frontend Security Audit (Lineicons)

**Date:** 2026-08-11  
**Agent:** 16 (Frontend Security)  
**Scope:** Uncommitted frontend changes installing/integrating Lineicons and replacing emoji/unicode icons

## Engagement

| Field | Value |
| ----- | ----- |
| Target | `front/` — Expo SDK 57 / React Native 0.86 |
| Stack | React 19, React Navigation, `react-native-svg`, `@lineiconshq/*` |
| Data classes | Auth JWTs, health metrics, push tokens, profile PII (unchanged by this diff) |
| Conformance | OWASP ASVS 4.0 Level 2 + OWASP Top 10 2021 (client-relevant) |
| Assumptions | Static review of uncommitted diff + installed package contents; no device DAST |

## Trust Boundaries

```
App UI (RN) ──imports──► @lineiconshq/free-icons (static IconData SVG strings)
         ──renders──► @lineiconshq/react-native-lineicons (regex → Path props)
         ──draws───► react-native-svg (native Svg/Path; no HTML DOM)
node_modules install ──► meilisearch (declared by free-icons@1.0.6; unused at runtime)
```

## Threat Actors (this change)

| Actor | Capability | Goals relevant to this diff |
| ----- | ---------- | --------------------------- |
| Compromised npm publisher | Push malicious `@lineiconshq/*` or transitive dep | Code execution / data theft via install or bundle |
| App developer (future) | Pass user/remote `IconData.svg` into `Lineicons` | Inject unexpected SVG attrs into Path props |
| Local a11y user | Screen reader | Miss toggle state after emoji→icon change |

## In-Scope Changes

- `front/package.json`, `front/pnpm-lock.yaml` — new deps
- `front/src/ui/Icon.tsx`, `front/src/ui/icons.ts` — wrapper + allowlist
- `front/src/ui/PillarShortcut.tsx`, `front/src/ui/BandPill.tsx`
- `front/src/navigation/MainTabs.tsx`, `front/src/navigation/TodayStack.tsx`
- `front/app/today/TodayScreen.tsx`, `front/app/profile/ProfileScreen.tsx`
- Theme default dark (`app.json`, schema, stores) — UX only; not a security boundary

## Out of Scope

- Backend / Agent 17
- Full re-audit of pre-existing Medium backlog (SEC-FE-002+)
- Runtime Metro bundle size / performance

## Residual assumptions

- Icon glyphs remain compile-time imports from `AppIcons` (no remote SVG loading)
- Metro does not execute unused `meilisearch` because free-icons dist never imports it
