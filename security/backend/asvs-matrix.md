# ASVS 4.0 Level 2 sample — Slice A

Canonical: [`planing/security-review-backend-slice-a.md`](../../planing/security-review-backend-slice-a.md)

| Chapter | Result | Notes |
| ------- | ------ | ----- |
| V1 Architecture | Partial | Trust boundaries documented; RLS absent |
| V2 Authentication | Pass | OTP HMAC (A-002 closed); lockout/rate limit Pass |
| V3 Session | Pass | Refresh rotation; 30 min access; no logout (pre-existing) |
| V4 Access | Pass (app) | JWT `sub` only; RLS missing (A-006) |
| V5 Validation | Pass | Strict models; 422 field names on sensitive paths |
| V6 Crypto | Pass | AES-256-GCM + OTP HMAC |
| V7 Errors | Pass | Sensitive 422 + Sentry scrubber |
| V8 Data protection | Pass | API minimization; Sentry High closed |
| V9 Communication | N/A (static) | TLS is hosting; not verified here |
| V13 API | Pass | New routes match TRD authZ matrix |
| V14 Config | Partial | Startup checks Pass; default env and docs Fail |
