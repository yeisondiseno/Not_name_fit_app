# Database security — Slice B (`0003_slice_b_plan`)

Canonical: [`planing/security-review-backend-slice-b.md`](../../planing/security-review-backend-slice-b.md)

## Passed

- No secrets in the migration. Static DDL.
- Unique `(user_id, client_id)` on `training_plans`, `plan_sessions`, `exercise_logs` — tenant isolation for LWW.
- Partial unique `uq_training_plans_active` on `(user_id) WHERE status = 'active' AND deleted_at IS NULL`.
- FK `ON DELETE CASCADE` from `users` and from `training_plans` → `plan_sessions`. Recurring FK `ON DELETE SET NULL`.
- CHECK on `plan_sessions.weekday` (1–7) and `workout_logs.band_applied`.
- Workout `source` default `'free'` keeps pre-Slice-B rows valid.
- Downgrade documented as LOSSY for plan data.

## Open

| ID | Issue |
| -- | ----- |
| BSEC-B-006 / A-006 | No RLS on new tables (or old ones) |
| BSEC-B-003 | **Closed** — app-layer allowlist + server rebuild; JSONB no longer a PAR-Q sink |
| BSEC-A-004 | `users.identifier` unique still missing |

## Completeness (export / delete)

- Export selects `TrainingPlan`, `PlanSession`, `ExerciseLog` by `user_id` and includes workout extra columns.
- Account delete is hard `DELETE FROM users`; CASCADE covers the new tables.
- Sync uses soft-delete (`deleted_at`). Unique active plan ignores soft-deleted rows.
