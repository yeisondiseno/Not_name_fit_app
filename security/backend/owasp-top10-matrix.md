# OWASP Top 10 (2021) — Matrix

| ID | Category | Result | Notes |
| --- | --- | --- | --- |
| A01 | Broken Access Control | **Fail** | Unauthenticated `/internal/run-reminders`; no RLS (BSEC-001, BSEC-008) |
| A02 | Cryptographic Failures | **Fail** | Default JWT secret; OTP exposed in API (BSEC-002, BSEC-006) |
| A03 | Injection | **Pass** | Parameterized SQLAlchemy only (static review) |
| A04 | Insecure Design | **Fail** | OTP returned in-band; cron secret defined but unused |
| A05 | Security Misconfiguration | **Fail** | CORS `*` + credentials; public Swagger; dev defaults (BSEC-005, BSEC-006, BSEC-009) |
| A06 | Vulnerable Components | **Partial** | Dependency audit not run (tool unavailable); no known CVEs manually flagged |
| A07 | Authentication Failures | **Fail** | Backdoor OTP, missing verify rate limit (BSEC-003, BSEC-004) |
| A08 | Software/Data Integrity | **Pass** | Lockfile present (`uv.lock`); no unsigned webhooks in scope |
| A09 | Logging Failures | **Partial** | structlog + request_id added; auth failures not explicitly logged |
| A10 | SSRF | **Pass** | No user-controlled URL fetch in reviewed code |

**Overall:** **FAIL** — 6 categories fail or partial with blocking auth/access issues.
