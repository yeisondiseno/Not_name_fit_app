# Frontend Security Audit Report — Lineicons

**Date:** 2026-08-11  
**Auditor:** Agent 16 (Frontend Security)  
**Diff reviewed:** Uncommitted changes under `front/` (Lineicons install + emoji/unicode replacement)  
**Gate:** **RELEASE NOT BLOCKED** by this change (no open Critical/High from Lineicons scope)

---

## Executive Summary

Lineicons integration is **safe to ship from a security standpoint**. SVG rendering goes through `react-native-svg` `Path` props (not HTML injection). Icons used by the app are a static `AppIcons` allowlist with no script/event-handler payloads. No new secrets or `EXPO_PUBLIC_*` exposure. Real issues are **Medium/Low**: unused `meilisearch` transitive dependency (supply-chain hygiene) and toggle accessibility regression after removing checkmarks from button labels.

---

## Findings

### SEC-FE-011 — Unused `meilisearch` dependency pulled by `@lineiconshq/free-icons@1.0.6` (Medium)

**OWASP:** A06:2021 Vulnerable and Outdated Components / A08:2021 Software and Data Integrity Failures  
**ASVS:** V14.2.1  
**Location:** `front/package.json` → `@lineiconshq/free-icons@1.0.6`; lockfile installs `meilisearch@0.53.0`  
**Evidence:**

- `free-icons/package.json` declares `"dependencies": { "meilisearch": "^0.53.0" }`
- Published `dist/index.js` / `index.esm.js` contain **zero** references to `meilisearch`, `fetch`, or HTTP clients
- README falsely claims “Zero Dependencies”
- Icon packages do not need a search client at runtime

**Impact:** Expands install-time attack surface and future update risk without providing app value. A compromised or vulnerable `meilisearch` release could land in `node_modules` even though Metro should not bundle it today. Not currently exploitable in-app (no import path).

**PoC:**
1. `pnpm why meilisearch` → via `@lineiconshq/free-icons@1.0.6`
2. Grep free-icons dist for `meilisearch` → no matches
3. Confirm package present under `node_modules/.pnpm/meilisearch@0.53.0/`

**Fix (Agent 12 / deps):** Prefer pinning/overrides to exclude meilisearch (`pnpm.overrides` / `packageExtensions` removing the dep), vendor only needed IconData, or switch to a maintained icon set without phantom deps. Monitor Lineicons for a clean release.

**Retest:** `pnpm why meilisearch` returns empty; lockfile has no meilisearch entry.

---

### SEC-FE-012 — Dual `@lineiconshq/free-icons` versions (0.0.1 + 1.0.6) (Low)

**OWASP:** A06:2021  
**ASVS:** V14.2.1  
**Location:** Lockfile; `@lineiconshq/react-native-lineicons@0.0.3` depends on `free-icons@^0.0.1` while app declares `^1.0.6`  
**Evidence:** Two package instances in `.pnpm`; 0.0.1 is React-component shaped; 1.0.6 is IconData shaped (what `Lineicons` consumes).  
**Impact:** Confusing dual trees increase review cost and accidental wrong-import risk.  
**Fix:** Align peer/dependency ranges with Lineicons maintainers or pin a single version that matches the RN renderer.  
**Retest:** Single free-icons version in lockfile.

---

### SEC-FE-013 — Toggle state no longer announced after emoji/checkmark removal (Medium — accessibility)

**OWASP:** N/A (a11y; WCAG 4.1.2 Name, Role, Value) — tracked here per review scope  
**ASVS:** N/A  
**Location:** `front/app/profile/ProfileScreen.tsx` (reminder / band alert buttons); `front/src/ui/Button.tsx`  
**Evidence:** Previously labels included `✓` when enabled. Now a decorative `Icon` check is shown with no `accessibilityState={{ checked: … }}` (or equivalent) on the `Pressable`. `Button` only sets `accessibilityLabel={label}`.  
**Impact:** Screen-reader users may not hear on/off state for notification toggles.  
**Fix:** Treat as switches/toggles: `accessibilityRole="switch"` + `accessibilityState={{ checked }}`, or encode state in the accessible name. Agent 12 / 15.  
**Retest:** TalkBack/VoiceOver announces checked/unchecked when toggling.

---

### SEC-FE-014 — Nested duplicate `accessibilityLabel` on profile header control (Low)

**OWASP:** N/A (a11y)  
**Location:** `front/src/navigation/TodayStack.tsx` — Pressable and inner `Icon` both set `profileA11y`  
**Impact:** Possible double announcement. Prefer label on Pressable only; keep Icon decorative (`accessible={false}`).  
**Fix:** Remove `accessibilityLabel` from inner `Icon`.  

---

## Explicit non-findings (reviewed, not issues)

| Area | Result |
| ---- | ------ |
| XSS / SVG injection | `Lineicons` regex-extracts `<path>` attrs into RN `Path` props only; no HTML/WebView. App icons have no `script`/`javascript:`/`on*` payloads. |
| User-controlled SVG | Not present; `AppIcons` is a static allowlist. Do not pass remote/user SVG strings into `icon`. |
| Secrets / env | No new env vars or secrets in this diff. |
| `validateLicense` stub | `C=>!0` noop in free-icons — license bypass stub, not a runtime backdoor. |
| `react-native-svg@15.15.4` | Established dependency; no Critical/High advisory tied to this integration in audit output beyond pre-existing tooling CVEs. |

## Prior High (context)

`SEC-FE-001` (HTTP API default) appears **remediated** in current `front/src/api/config.ts` (`!__DEV__` requires `https://`). Not re-opened by this diff.

---

## Release Gate

| Severity | Count (this review) | Blocks release? |
| -------- | ------------------- | --------------- |
| Critical | 0 | — |
| High | 0 | — |
| Medium | 2 (SEC-FE-011, SEC-FE-013) | No (fix before prod preferred; not gate blockers per Critical/High policy) |
| Low | 2 | Track |

**Verdict: RELEASE NOT BLOCKED** for Lineicons integration.

---

## Related audit (2026-08-11)

Sleep module frontend extension reviewed separately: [`sleep-module-audit-report.md`](sleep-module-audit-report.md).  
Findings SEC-FE-015–018. **Verdict: RELEASE NOT BLOCKED** (no Critical/High).
