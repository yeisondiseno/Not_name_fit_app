# Attack surface — Backend (Slice A + B)

Canonical Slice B: [`planing/security-review-backend-slice-b.md`](../../planing/security-review-backend-slice-b.md)

## Slice B delta (no new public routes)

| Method | Path | Auth | Notes |
| ------ | ---- | ---- | ----- |
| POST | `/api/v1/onboarding/complete` | JWT | Creates plan v1 if flag on **and** screening cleared |
| POST | `/api/v1/sync/push` | JWT (`active_user_id`) | New keys: `training_plans`, `plan_sessions`, `exercise_logs`; workout extras |
| GET | `/api/v1/sync/pull` | JWT | Returns those keys; owner `user_id` filter |
| GET | `/api/v1/account/export` | JWT | Includes new tables + workout extras |
| DELETE | `/api/v1/account` | JWT | CASCADE includes new tables |
| POST | `/api/v1/health-screenings` | JWT | Does **not** revoke plans on limited (B-002) |
| GET | `/api/v1/config/flags` | public | `slice_b_guided_plan: true`, version `2026-10-29.2` |

## Unchanged from Slice A

Auth start/verify/refresh, onboarding consent/patch, screening GET/clearance, recurring-activities, profile, coach, cron, `/docs`, `/health`.

## Jobs / crypto

- No new secrets. Health AES-GCM envelope unchanged.
- Plan `inputs_snapshot` is plaintext JSONB (allowlist required — B-003).
- Cron `purge_expired` CASCADE now also drops plan rows for blocked accounts past 30 days.
