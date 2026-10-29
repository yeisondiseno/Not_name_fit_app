# OWASP Top 10 (2021) — Slice B backend

Canonical: [`planing/security-review-backend-slice-b.md`](../../planing/security-review-backend-slice-b.md)

| ID | Result | Notes |
| -- | ------ | ----- |
| A01 Broken Access Control | **Fail (High)** | Tenant IDOR Pass; ActiveLimited plan write Fail (B-001, B-002); RLS Medium (B-006 / A-006) |
| A02 Cryptographic Failures | **Fail (High)** | Snapshot JSONB can hold plaintext PAR-Q (B-003) |
| A03 Injection | **Pass** | Parameterized SQL; JSONB mass assignment filed as B-003 |
| A04 Insecure Design | **Fail (High)** | Safety gate only on complete |
| A05 Misconfiguration | **Fail (Medium)** | Residual A-005, A-007 |
| A06 Vulnerable Components | **Fail (process)** | A-010 |
| A07 Auth Failures | **Pass** | Unchanged |
| A08 Integrity Failures | **Partial** | Server does not regenerate (B-004) |
| A09 Logging & Monitoring | **Pass** | Parity log clean; Sentry `/sync` Low (B-008) |
| A10 SSRF | **Pass** | No user-controlled fetch |
