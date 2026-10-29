# Hardening Checklist (Ops / Pre-production)

## API gateway / reverse proxy

- [ ] Terminate TLS at load balancer; HSTS enabled
- [ ] Block `/api/v1/internal/*` from public internet; allow cron IP/VPC only
- [ ] WAF rate limit on `/auth/*` as defense in depth
- [ ] Request size limit on `/sync/push` (prevent large JSON DoS)
- [ ] `/sync/push` must not persist `training_plans` unless server screening is `cleared` (BSEC-B-001)
- [ ] Allowlist `inputs_snapshot` keys; never store PAR-Q answers in JSONB (BSEC-B-003)

## Application

- [ ] `ENVIRONMENT=production`
- [ ] Strong `JWT_SECRET` (≥32 bytes random) from secrets manager
- [ ] `CRON_SECRET` set and validated on internal routes
- [ ] `docs_url=None`, `redoc_url=None` in production
- [ ] Explicit `CORS_ORIGINS` (mobile app scheme / domain only)
- [ ] Sentry: `send_default_pii=False`, `before_send` dropping bodies/query for `/onboarding*`, `/health-screenings*`, `/profile*`, `/account*` (BSEC-A-001 closed); also drop `/sync` traces (BSEC-B-008)
- [ ] OTP hashes HMAC-peppered; never unsalted SHA-256 of 6-digit codes (BSEC-A-002 — ship blocker)
- [ ] `HEALTH_DATA_KEYS` / `HEALTH_DATA_ACTIVE_KEY_ID` in the secret manager; 32-byte keys; no `dev-insecure` id
- [ ] Do not default `ENVIRONMENT` to `development` on the host
- [ ] Sentry: enable PII scrubbing, reduce `traces_sample_rate`

## Database

- [ ] DB not publicly reachable
- [ ] Separate app vs migration credentials
- [ ] RLS enabled (see database-security-report.md)
- [ ] Encrypted backups; restore drill documented

## Monitoring

- [ ] Alert on spike of 401/429 on `/auth/verify`
- [ ] Alert on calls to `/internal/*` from unexpected sources
- [ ] Audit log for account deletion and ruleset publish

## CI

- [ ] `scripts/security-smoke.sh` in pipeline (post-deploy or against staging)
- [ ] Dependency CVE scan on `back/uv.lock`
- [ ] gitleaks on PR
