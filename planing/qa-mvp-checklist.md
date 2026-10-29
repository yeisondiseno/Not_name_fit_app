# MVP QA checklist (slices A–E)

Owner: release / founder validation prep. English. Complements `planing/PRD.md` §12.

**Scope:** private beta, all slice flags on (`FLAGS_VERSION` **2026-10-29.4**), learning gate G1/G2 overridden for build (thresholds still apply post-launch per `lean/experiment-card.md`).

---

## 1. Environment setup

| Step | Command / action | Pass |
| ---- | ---------------- | ---- |
| Dependencies | `make install` | |
| Postgres | `make up` (Docker/Podman) | |
| Migrations | `make migrate` (`alembic upgrade head`) | |
| Dev stack | `make dev` (API + Expo) or `make dev-back` + `make dev-front` | |
| Backend env | `back/.env` — DB URL, JWT, health keys (see `back/README` or compose) | |
| Front env | `EXPO_PUBLIC_*` only public keys/URLs (Agent 16) | |

**Postgres / pytest note:** If integration tests skip or fail with missing tables, run `make migrate`. Legacy dev DBs stamped at old revisions may need a fresh volume or manual stamp — see TRD §6.1 / T2.

---

## 2. Automated gates (run before manual QA)

| Check | Command | Expected |
| ----- | ------- | -------- |
| Backend unit + integration | `cd back && uv run pytest` | All non-skipped pass (HTTP tests need Postgres) |
| Proposal structural parity | `cd back && uv run pytest tests/proposals/ -q` | Pass |
| Proposal safety parity | `cd back && uv run pytest tests/proposals/test_proposal_safety.py -q` | 3 fixtures pass |
| Recovery / nutrition / plan parity | `make test-parity` | Pass |
| Lint + types | `make lint` | No errors |

Optional CI mirror: ensure workflow Postgres service + `alembic upgrade head` before pytest (TRD T8).

---

## 3. Maestro E2E (device/emulator)

| Flow | Command | Covers |
| ---- | ------- | ------ |
| Onboarding → Today | `cd front && pnpm e2e:onboarding` | Slice A, plan reveal |
| Onboarding resume | `pnpm e2e:onboarding-resume` | Server onboarding state |
| Under-18 block | `pnpm e2e:under-18` | Age gate |
| Index happy path | `pnpm e2e` | Logging / Today baseline |

Maestro config: `.maestro/config.yaml`. Requires dev client / emulator with app pointed at local API.

---

## 4. PRD §12 release acceptance (manual)

Use two test personas: **cleared** (PAR-Q all No) and **limited** (Q5 Yes → ActiveLimited, no strength plan).

- [ ] New user: Welcome → code → consent → 6 screens → reveal → **Today** with plan.
- [ ] Returning user on second device/reinstall lands on **Today** (server onboarding state).
- [ ] Under-18 blocked at onboarding.
- [ ] Health-check Yes → **ActiveLimited**, no strength plan until clearance path.
- [ ] **Today:** exactly one primary next action (Slice C).
- [ ] Session band adjustment offline; adjustment + “Why?” visible.
- [ ] Planned session logged in ~3 taps; free logs on planned days do not double-count load.
- [ ] Active pain area swaps exercises until cleared (Slice C).
- [ ] **Food:** anchors for goal, no kcal/macros; weight opt-in; obstetric lock skips sync (Slice D).
- [ ] Coach **proposal:** card → Accept creates new plan version; Dismiss works; limited user cannot create/accept (403).
- [ ] Health answers and pain **not** in PostHog events or coach grounding payloads (spot-check network / docs).
- [ ] **es-CO** and **en** smoke on onboarding + Today + Food.
- [ ] No payment screens or body photos.
- [ ] No open **Critical/High** from Agents 16/17 on shipped slices (see `planing/security-review-*`).

---

## 5. Feature flags (revert drill)

| Flag | Slice | Revert test |
| ---- | ----- | ----------- |
| `slice_b_guided_plan` | B | Plan tab / sync behavior |
| `slice_c_today_v2` | C | Today v1 fallback |
| `slice_d_food_anchors` | D | Food tab hidden |
| `slice_e_coach_proposals` | E | No proposal API/sync UI |

Defaults: `front/src/flags/defaults.ts` + `back/app/modules/config/flags.py`. Server override wins after fetch.

---

## 6. Post-launch learning (not blocking MVP merge)

| Item | Owner | Artifact |
| ---- | ----- | -------- |
| In-person concierge | Founder | Notes in discovery / interview log |
| Threshold readout | Agent 26 | vs `lean/experiment-card.md` §4–§6 |
| Pivot or persevere | Agent 26 | `lean/pivot-decision.md` |
| PostHog “Discard client IP” | Ops | PostHog project settings |
| PRD Q4 TCA guardrails | Product | Stub obstetric done; full TCA detection TBD |

---

## 7. Known open mediums (documented, non-blocking)

- BSEC-E-003 RLS on `plan_proposals`; BSEC-E-004 `reason_params` size limits.
- FSEC-DE-002 proposal outbox schema lock; FSEC-DE-003 flag remount UX.
- Residual mediums slices A–C (RLS, sync caps, etc.) in slice security reports.

---

## Sign-off

| Role | Name | Date | Notes |
| ---- | ---- | ---- | ----- |
| Engineering | | | Automated §2 green |
| QA / Founder | | | §3–§4 on device |
| Agent 16 / 17 | | | No Critical/High open on delta |
