# ASVS 4.0 Level 2 sample — Slice B

Canonical: [`planing/security-review-backend-slice-b.md`](../../planing/security-review-backend-slice-b.md)

| Chapter | Result | Notes |
| ------- | ------ | ----- |
| V1 Architecture | Partial | Trust boundaries documented; RLS absent |
| V2 Authentication | Pass | Unchanged (OTP HMAC) |
| V3 Session | Pass | Unchanged |
| V4 Access | Pass (app) | Plan gating closed (B-001/B-002); RLS missing |
| V5 Validation | Partial | Snapshot allowlisted (B-003 **closed**); untyped exercises (B-005) |
| V6 Crypto | Pass | Screenings AES-GCM; snapshot no longer a PAR-Q sink |
| V7 Errors | Partial | CHECK 500 (B-009) |
| V8 Data protection | Partial | Snapshot allowlisted (B-003 **closed**); `/sync` no-store (B-007) |
| V11 Business logic | Partial | Gating + revoke closed; regenerate still B-004 |
| V13 API | Partial | Function-level plan gate Pass; exercises still B-005 |
| V14 Config | Partial | A-005, A-007 |
