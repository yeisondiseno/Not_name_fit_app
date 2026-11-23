# Backend Security Audit — Slice 6 v3 (Food / Sleep)

**Date:** 2026-11-16  
**Gate:** **CONDITIONAL PASS**

## Verified

- `food_setups` AES-GCM with `food_setups:<user_id>:<revision>` AAD; F4 stores trigger codes only.
- `GET /food-setup/status` owner-scoped; coach grounding uses `Food: ok|restricted|pending` only.
- T17 anchors gate: `compute_anchors(..., food_setup_completed=False)` returns hidden anchors.
- Account export adds decrypted `food_setup` blob for owner export only.

## Open

- **Medium:** Retention job for superseded envelopes (Slice 7 step 155).
- **Low:** Breastfeeding F3 422 when screening Q6 not wired in integration test.