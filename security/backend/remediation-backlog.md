# Remediation Backlog

| ID | Severity | Owner | Task | Effort |
| --- | --- | --- | --- | --- |
| BSEC-001 | High | Agent 14 | Protect `/internal/run-reminders` with `X-Cron-Secret`; send push server-side; never return tokens in HTTP body | S |
| BSEC-002 | Critical | Agent 14 | Remove `dev_code` from register/login responses in non-dev environments | S |
| BSEC-003 | Critical | Agent 14 | Restrict `dev_verification_code` acceptance to `environment == development` only | S |
| BSEC-004 | High | Agent 14 | Rate limit `/auth/verify`; max 5 attempts per code then invalidate | M |
| BSEC-005 | Medium | Agent 14 | Production CORS allowlist; reject `*` with credentials | S |
| BSEC-006 | Medium | Agent 14 | Startup validation: fail if default secrets in staging/prod | S |
| BSEC-007 | Medium | Agent 14 | Redis/DB-backed rate limiter for multi-worker deploy | M |
| BSEC-008 | Medium | Agent 13 | Postgres RLS on tenant tables | L |
| BSEC-009 | Low | Agent 14 | Disable `/docs` in production | S |
| BSEC-010 | Low | Agent 13 | Unique partial index on `users.identifier` | S |
| BSEC-011 | Low | Agent 14 | Extend `security-smoke.sh` for internal route | S |
| BSEC-012 | Low | Agent 14 | Sentry PII scrubbing / lower trace sample | S |
| BSEC-DEP-001 | Medium | Ops | Add `pip-audit` or OSV scan to CI | S |

## Priority order (sprint)

1. **BSEC-002 + BSEC-003** — same PR, auth hotfix (Critical)
2. **BSEC-001** — internal endpoint + cron secret wiring (High)
3. **BSEC-004** — verify brute-force protection (High)
4. BSEC-005, BSEC-006, BSEC-007 — hardening before prod traffic
5. BSEC-008, BSEC-010 — schema hardening (Agent 13)

## Release gate

| Condition | Status |
| --------- | ------ |
| Critical findings = 0 | **Open (2)** |
| High findings = 0 | **Open (2)** |
| Security smoke in CI | Partial |
| Frontend security (Agent 16) | Not in scope |

**Decision: DO NOT MERGE / DO NOT RELEASE** until BSEC-001 through BSEC-004 are fixed and retested.
