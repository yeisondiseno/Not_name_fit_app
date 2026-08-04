# Dependency Security Report — Frontend

**Date:** 2026-08-04  
**Command:** `npm audit --audit-level=moderate` in `front/`

## Summary

| Severity | Count |
| -------- | ----- |
| High (audit) | 1 |
| Moderate | 11 |
| **Total** | **12** |

## Runtime Dependencies (new in this change)

| Package | Version | Notes |
| ------- | ------- | ----- |
| expo-notifications | ~57.0.8 | Official Expo module |
| expo-device | ~57.0.1 | Device check for push |
| expo-updates | ~57.0.12 | OTA updates |

No known Critical CVEs in runtime mobile bundle from this audit run.

## Notable Findings

### brace-expansion (High — dev/CI only)

- **Advisories:** GHSA-mh99-v99m-4gvg, GHSA-rgw5-rvv9-x895
- **Paths:** `@expo/fingerprint`, `glob`, `@typescript-eslint/typescript-estree`
- **Runtime impact:** None (build/dev tooling)
- **Fix:** `npm audit fix`

### uuid (Moderate — dev chain)

- **Advisory:** GHSA-w5hq-g745-h8pq
- **Paths:** `@expo/ngrok`, `xcode` → `@expo/config-plugins` → `expo`
- **Fix:** Requires `npm audit fix --force` (breaking downgrade) — defer to Expo SDK patch

## Missing Security Packages

| Expected | Status |
| -------- | ------ |
| `@sentry/react-native` | Referenced via dynamic require but **not in package.json** |
| PostHog SDK | Not installed (stub only) |

## Recommendations

1. Run `npm audit fix` for brace-expansion.
2. Track Expo SDK 57 patch releases for transitive uuid fix.
3. Pin `@sentry/react-native` when enabling observability.
4. Enable Dependabot/OSV on `front/package-lock.json`.

## Retest Command

```bash
cd front && npm audit --audit-level=high
```
