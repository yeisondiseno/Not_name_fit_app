# OWASP API Security Top 10 (2023) — Matrix

| ID | Risk | Result | Findings |
| --- | --- | --- | --- |
| API1 | Broken Object Level Authorization | **Pass** | Authenticated routes scope by JWT `user_id` |
| API2 | Broken Authentication | **Fail** | BSEC-002, BSEC-003, BSEC-004 |
| API3 | Broken Object Property Level Authorization | **Pass** | Profile/update models whitelist fields; no role escalation fields |
| API4 | Unrestricted Resource Consumption | **Fail** | In-memory limits; verify unbounded (BSEC-004, BSEC-007) |
| API5 | Broken Function Level Authorization | **Fail** | BSEC-001 internal endpoint |
| API6 | Unrestricted Access to Sensitive Business Flows | **Fail** | OTP verify brute force (BSEC-004) |
| API7 | Server Side Request Forgery | **Pass** | N/A in scope |
| API8 | Security Misconfiguration | **Fail** | CORS, Swagger, defaults (BSEC-005, BSEC-006, BSEC-009) |
| API9 | Improper Inventory Management | **Partial** | Internal route on public router prefix |
| API10 | Unsafe Consumption of APIs | **Pass** | No third-party response trust issues in scope |

**Overall:** **FAIL** — API2, API4, API5, API6, API8 blocking.
