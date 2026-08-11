# Remediation Backlog

| ID | Severity | Owner | Task | Effort | Status |
| --- | --- | --- | --- | --- | --- |
| BSEC-001 | High | Agent 14 | Stop returning expo tokens in cron HTTP body; send push server-side; `hmac.compare_digest` for secret | S | **Open** |
| BSEC-002 | Critical | Agent 14 | Remove `dev_code` from register/login in non-dev | S | Done |
| BSEC-003 | Critical | Agent 14 | Gate `dev_verification_code` to development only | S | Done |
| BSEC-004 | High | Agent 14 | Rate limit `/auth/verify`; max 5 attempts per code | M | Done |
| BSEC-005 | Medium | Agent 14 | Production CORS allowlist; reject `*` with credentials | S | Open |
| BSEC-006 | Medium | Agent 14 | Startup validation: fail if default secrets in staging/prod | S | Open |
| BSEC-007 | Medium | Agent 14 | Redis/DB-backed rate limiter for multi-worker deploy | M | Open |
| BSEC-008 | Medium | Agent 13 | Postgres RLS on tenant tables | L | Open |
| BSEC-009 | Low | Agent 14 | Disable `/docs` in production | S | Open |
| BSEC-010 | Low | Agent 13 | Unique partial index on `users.identifier` | S | Open |
| BSEC-011 | Low | Agent 14 | Extend `security-smoke.sh` for internal route | S | Open |
| BSEC-012 | Low | Agent 14 | Sentry PII scrubbing / lower trace sample | S | Open |
| BSEC-013 | Medium | Agent 14 | Validate HH:MM time fields (profile + notification prefs); return 422 | S | **Open** |
| BSEC-014 | Medium | Agent 14 | Validate IANA timezone against allowlist before persist/schedule | S | **Open** |
| BSEC-015 | Medium | Agent 14 | Typed Pydantic model for sleep sync items; coerce/reject `saw_sunlight` | S | **Open** |
| BSEC-016 | Medium | Agent 14 | Dedup/cancel pending scheduled notifications per kind; rate limit pref PUT | M | **Open** |
| BSEC-DEP-001 | Medium | Ops | Add `pip-audit` or OSV scan to CI | S | Open |

## Priority order (sleep module sprint)

1. **BSEC-001** — cron response must not expose push tokens (High, blocks release)
2. **BSEC-013 + BSEC-014** — input validation (same PR as sleep API hardening)
3. **BSEC-015** — typed sync schema for `saw_sunlight`
4. **BSEC-016** — scheduler dedup + pref rate limit

## Release gate

| Condition | Status |
| --------- | ------ |
| Critical findings = 0 | **Pass (0 open)** |
| High findings = 0 | **Open (1 — BSEC-001)** |
| Sleep module Medium findings | **Open (4 — BSEC-013–016)** |
| Security smoke in CI | Partial |
| Frontend security (Agent 16) | Separate gate |

**Decision: DO NOT RELEASE** until BSEC-001 is fixed and retested. Sleep module Medium items (BSEC-013–016) should ship in the same hardening pass before production traffic.
