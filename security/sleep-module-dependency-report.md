# Dependency Report — Sleep Module

**Date:** 2026-08-11

## New / used packages in scope

| Package | Version (lockfile) | Role | Notes |
| ------- | ------------------ | ---- | ----- |
| `expo-intent-launcher` | 57.0.1 | Android intents (alarm, DND settings) | Official Expo module |
| `expo-notifications` | 57.0.10 | Local sleep reminder scheduling | Already used by `push.ts` |

## Audit tooling

- `pnpm audit --audit-level=high` — **not run** (`pnpm` unavailable in audit shell)
- Manual review: no new non-Expo third-party packages in sleep module paths

## Findings

| ID | Severity | Note |
| -- | -------- | ---- |
| — | — | No new dependency CVE findings from this scope |

Prior backlog item SEC-FE-011 (meilisearch transitive) remains open from Lineicons review; unrelated to sleep module.
