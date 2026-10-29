# OWASP Top 10 (2021) — Slice A backend

Canonical: [`planing/security-review-backend-slice-a.md`](../../planing/security-review-backend-slice-a.md)

| ID | Result | Notes |
| -- | ------ | ----- |
| A01 Broken Access Control | **Pass** + Medium residual | IDOR tests pass; no RLS (BSEC-A-006); identifier unique missing (A-004) |
| A02 Cryptographic Failures | **Pass** | AES-GCM Pass; OTP HMAC Pass (A-002 closed) |
| A03 Injection | **Pass** | Parameterized SQL |
| A04 Insecure Design | **Pass** + notes | Consent/age/screening order enforced; export step-up missing (A-008) |
| A05 Misconfiguration | **Fail (Medium)** | `/docs` (A-007); default env (A-005). Sentry High closed |
| A06 Vulnerable Components | **Fail (process)** | No CI audit (A-010) |
| A07 Auth Failures | **Pass** | A-002 closed; verify lockout/rate limit Pass |
| A08 Integrity Failures | **Pass** | `uv.lock` present; no inbound webhooks in Slice A |
| A09 Logging & Monitoring | **Pass** | App structlog clean; Sentry scrubber (A-001 closed) |
| A10 SSRF | **Pass** | No user-controlled URL fetch |
