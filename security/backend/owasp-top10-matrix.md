# OWASP Top 10 (2021) — Slice B backend

Canonical: [`planing/security-review-backend-slice-b.md`](../../planing/security-review-backend-slice-b.md)

| ID | Result | Notes |
| -- | ------ | ----- |
| A01 Broken Access Control | **Pass** + Medium residual | Tenant IDOR Pass; B-001/B-002 **closed**; RLS Medium (B-006 / A-006) |
| A02 Cryptographic Failures | **Pass** | Snapshot allowlisted (B-003 **closed**); AES-GCM unchanged for screenings |
| A03 Injection | **Pass** | Parameterized SQL; snapshot mass-assignment closed (B-003) |
| A04 Insecure Design | **Pass** + Medium residual | Safety gate on sync + revoke (B-001/B-002 closed); regenerate B-004 |
| A05 Misconfiguration | **Fail (Medium)** | Residual A-005, A-007 |
| A06 Vulnerable Components | **Fail (process)** | A-010 |
| A07 Auth Failures | **Pass** | Unchanged |
| A08 Integrity Failures | **Partial** | Server does not regenerate (B-004) |
| A09 Logging & Monitoring | **Pass** | Parity log clean; Sentry `/sync` Low (B-008) |
| A10 SSRF | **Pass** | No user-controlled fetch |
