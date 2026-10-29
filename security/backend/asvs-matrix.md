# ASVS 4.0 Level 2 sample — Slice B

Canonical: [`planing/security-review-backend-slice-b.md`](../../planing/security-review-backend-slice-b.md)

| Chapter | Result | Notes |
| ------- | ------ | ----- |
| V1 Architecture | Partial | Trust boundaries documented; RLS absent |
| V2 Authentication | Pass | Unchanged (OTP HMAC) |
| V3 Session | Pass | Unchanged |
| V4 Access | **Fail** | Plan safety gate (B-001, B-002); RLS missing |
| V5 Validation | **Fail** | Untyped sync JSON (B-003, B-005) |
| V6 Crypto | Partial | Screenings AES-GCM Pass; snapshot plaintext if polluted |
| V7 Errors | Partial | CHECK 500 (B-009) |
| V8 Data protection | **Fail** | Snapshot sink (B-003); `/sync` no-store (B-007) |
| V11 Business logic | **Fail** | Gating + revoke + regenerate |
| V13 API | Fail | Property-level / function-level as above |
| V14 Config | Partial | A-005, A-007 |
