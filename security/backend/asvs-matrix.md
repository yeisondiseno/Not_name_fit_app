# ASVS 4.0 Level 2 — Sample Matrix

Sample of chapters relevant to this delivery. Full L2 audit not executed.

| ASVS | Requirement | Result | Ref |
| ---- | ----------- | ------ | --- |
| V2.2.1 | Anti-automation on auth endpoints | **Fail** | Verify unbounded (BSEC-004) |
| V2.7.1 | OTP out-of-band delivery | **Fail** | Code in API body (BSEC-002) |
| V2.8.1 | No credentials in URLs/responses | **Fail** | dev_code in JSON |
| V4.1.1 | Access control enforced server-side | **Partial** | App-layer OK; no RLS |
| V4.1.3 | Admin functions protected | **Fail** | Internal cron open (BSEC-001) |
| V5.1.1 | Input validation | **Partial** | Sync uses raw dicts; notification time unvalidated |
| V6.2.1 | Secrets not in source | **Fail** | Default jwt_secret in code |
| V7.4.1 | Generic error messages | **Pass** | HTTPException details reasonable |
| V9.1.1 | TLS for communications | **N/A** | Deploy concern |
| V13.1.1 | RESTful auth on all endpoints | **Fail** | Internal route |
| V14.3.1 | Secrets from secure storage | **Partial** | pydantic-settings; weak defaults |
| V14.4.1 | CORS restrictive | **Fail** | BSEC-005 |

**Level 2 readiness:** **Not met** until Critical/High findings remediated.
