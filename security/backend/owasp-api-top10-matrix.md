# OWASP API Security Top 10 (2023) — Matrix

**Updated:** 2026-08-11 (sleep module extension)

| ID | Risk | Result | Findings |
| --- | --- | --- | --- |
| API1 | Broken Object Level Authorization | **Pass** | Profile, sync, notification prefs scoped by JWT `user_id` |
| API2 | Broken Authentication | **Pass** | BSEC-002, BSEC-003, BSEC-004 remediated |
| API3 | Broken Object Property Level Authorization | **Pass** | Whitelisted update models; no role/ownership escalation fields |
| API4 | Unrestricted Resource Consumption | **Fail** | BSEC-007 (in-memory limits); **BSEC-016** (notification queue flood) |
| API5 | Broken Function Level Authorization | **Fail** | **BSEC-001** (cron secret added; token exfil in response remains) |
| API6 | Unrestricted Access to Sensitive Business Flows | **Pass** | OTP verify rate-limited + attempt lockout |
| API7 | Server Side Request Forgery | **Pass** | N/A in sleep module scope |
| API8 | Security Misconfiguration | **Fail** | BSEC-005, BSEC-006, BSEC-009; **BSEC-013, BSEC-014, BSEC-015** (validation gaps) |
| API9 | Improper Inventory Management | **Partial** | Internal route on public router prefix; dev mode open cron |
| API10 | Unsafe Consumption of APIs | **Pass** | No third-party response trust in scope |

**Overall:** **FAIL** — API4, API5, API8 blocking for production release.
