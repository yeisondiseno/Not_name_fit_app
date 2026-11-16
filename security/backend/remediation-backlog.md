# Remediation Backlog — Backend (Agent 17)

Canonical Slice B: [`planing/security-review-backend-slice-b.md`](../../planing/security-review-backend-slice-b.md)
Canonical Slice A: [`planing/security-review-backend-slice-a.md`](../../planing/security-review-backend-slice-a.md)

## Slice B (this gate)

| ID | Severity | Owner | Task | Effort |
| --- | --- | --- | --- | --- |
| BSEC-B-001 | High | 14 | **Closed 2026-10-29** — skip plan writes unless server cleared + onboarding complete | — |
| BSEC-B-002 | High | 14 | **Closed 2026-10-29** — supersede active plans on limited screening and `block_account` | — |
| BSEC-B-003 | High | 14 | **Closed 2026-10-29** — allowlist + server rebuild of `inputs_snapshot` | — |
| BSEC-B-004 | Medium | 14 | Regenerate with Python twin on push; server wins | M |
| BSEC-B-005 | Medium | 14 | Typed sync DTOs, size limits, 422 on weekday | M |
| BSEC-B-006 | Medium | 13 | RLS on new tables (with A-006) | L |
| BSEC-B-007 | Low | 14 | `no-store` on `/sync` | S |
| BSEC-B-008 | Low | 14 | Drop Sentry traces on `/sync`; strip `inputs_snapshot` | S |
| BSEC-B-009 | Low | 14 | Validate weekday; map IntegrityError → 422 | S |
| BSEC-B-010 | Low | 14 | Delete test asserts plan CASCADE | S |

## Slice A (residual; not re-opened Highs)

| ID | Severity | Owner | Task | Effort |
| --- | --- | --- | --- | --- |
| BSEC-A-001 | High | 14 | **Closed 2026-10-29** — Sentry scrubber + no locals | — |
| BSEC-A-002 | High | 14 | **Closed 2026-10-29** — HMAC-pepper OTPs | — |
| BSEC-A-003 | Medium | 14 | Shared (Redis/Postgres) rate limiter before multi-instance | M |
| BSEC-A-004 | Medium | 13 | Partial unique index `users.identifier WHERE deleted_at IS NULL` | S |
| BSEC-A-005 | Medium | 14 | Fail closed if `ENVIRONMENT` unset | S |
| BSEC-A-006 | Medium | 13 | RLS on user-scoped tables | L |
| BSEC-A-007 | Medium | 14 | `docs_url=None` outside development | S |
| BSEC-A-008 | Medium | 14 | Step-up auth before `GET /account/export` | M |
| BSEC-A-009 | Medium | 14 | Rate-limit normalized identifier + IP | S |
| BSEC-A-010 | Medium | Ops | `pip-audit` / OSV in `.github/workflows/backend.yml` | S |

## Release gate

| Condition | Status |
| --------- | ------ |
| Critical findings = 0 | **Met** |
| High findings = 0 | **Met** (B-001, B-002, B-003 closed 2026-10-29) |
| Security smoke in CI | Partial (pytest coverage; no DAST) |
| Frontend security (Agent 16) | Not in this engagement |

**Decision: SHIP-WITH-MEDIUM.** Open High: none. Slice B Mediums B-004…B-006 and Slice A Mediums A-003…A-010 remain and do not block.

## Slice 2 v3 setup (2026-11-16)

| ID | Severity | Owner | Action | Status |
| --- | --- | --- | --- | --- |
| SEC-BE-S2-001 | Medium | 14 | Filter pull `plan_sessions` when `plan_writes_allowed` is false | **remediated** (`sync_service.py`) |
| SEC-BE-S2-002 | Medium | 14 | Nested inventory JSON strict validation | open |
| SEC-BE-S2-003 | Medium | 14 | Document / enforce `v3_training_setup` flag in production | open |
| SEC-BE-S2-004 | Medium | 13 | RLS on `equipment_inventories` | open |

**Slice 2 v3 gate:** Agent 17 **CONDITIONAL PASS** (`security/backend/slice-2-v3-audit-report.md`).
