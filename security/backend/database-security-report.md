# Database security — Slice A (`0002_slice_a_onboarding`)

Canonical: [`planing/security-review-backend-slice-a.md`](../../planing/security-review-backend-slice-a.md)

## Passed

- No secrets in the migration.
- Parameterized ORM in Agent 14; migration is static DDL.
- `health_screenings.answers_ciphertext` BYTEA NOT NULL; app-level AES-256-GCM (TRD §8).
- Unique `(user_id, client_id)` on screenings and activities; partial unique current screening; partial unique active `(user_id, kind)` on activities.
- FK `ON DELETE CASCADE` from `users` — account delete wipes screenings.
- Check constraints on clearance pair, weekdays, minutes, onboarding step, blocked vs completed.
- Downgrade is documented as lossy (drops encrypted answers).

## Open

| ID | Issue |
| -- | ----- |
| BSEC-A-004 | No partial unique on `users.identifier` (specified in `planing/back-schema.md`, missing in 0001/0002) |
| BSEC-A-006 | No RLS; app role can `SELECT` all tenants’ plaintext status/PII and ciphertext |

## T6 / T7

- `status` and `clearance_kind` / `clearance_confirmed_at` remain plaintext — **accepted** (gating). Never log.
- Flagged ids live only inside the encrypted envelope, returned owner-only on GET current — **accepted**.
