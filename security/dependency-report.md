# Dependency Security Report — Lineicons

**Date:** 2026-08-11  
**Command:** `pnpm audit --audit-level=high` in `front/`

## New runtime dependencies

| Package | Version | Assessment |
| ------- | ------- | ---------- |
| `@lineiconshq/free-icons` | 1.0.6 | Icon data only; **declares unused `meilisearch`** |
| `@lineiconshq/react-native-lineicons` | 0.0.3 | Small SVG→Path renderer; also nests free-icons `0.0.1` |
| `react-native-svg` | 15.15.4 | Standard Expo/RN peer; integrity signed on npm |
| `meilisearch` | 0.53.0 | **Phantom transitive** — not imported by free-icons dist |

## Audit summary (repo-wide)

Pre-existing High advisories remain in **dev/tooling** paths (`brace-expansion`, `js-yaml` via eslint/jest/expo CLI). No new Critical/High CVE specifically attributable to Lineicons or `react-native-svg` in this run.

## Supply-chain notes

1. Packages are npm-signed; publisher org is Lineicons/Pimjo.
2. RN package is pre-1.0 (`0.0.3`) — expect API churn; pin exact versions (already exact in lockfile for install).
3. free-icons ships ~4 MB single-file catalogs — prefer named imports (app already does via `AppIcons`) to limit bundle impact; not a security defect.
4. **Action:** remove/override unused `meilisearch` (SEC-FE-011).

## Retest

```bash
cd front && pnpm why meilisearch
cd front && pnpm audit --audit-level=high
```
