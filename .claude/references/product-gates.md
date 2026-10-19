# Product Factory — phase gates

Validation criteria before advancing agents. Orchestrator: [product-factory](../skills/product-factory/SKILL.md).

## System links

| Resource | Link |
| -------- | ---- |
| Checklists | [checklist.md](checklist.md) |
| Security FE | [owasp-frontend-security.md](owasp-frontend-security.md) |
| Security BE | [owasp-backend-security.md](owasp-backend-security.md) |
| Templates | [venture-templates.md](venture-templates.md) |
| Lean doctrine | [lean-principles.md](lean-principles.md) |

---

## Global gates (all phases)

- [ ] All artifacts and communication in **English** (unless user overrides)
- [ ] Upstream artifact exists — agent does **not invent** missing inputs
- [ ] User confirmed phase output when the agent requires sign-off

---

## Phase 0 — Frame (24)

**Gate to Phase A:**

- [ ] `lean-canvas.md` — 9 boxes filled, each marked assumed/evidenced
- [ ] `assumptions.md` — risk-ranked (risk × uncertainty), top 1–3 identified
- [ ] Domain pacing stated (default 1–2 week loop, or flagged slow/expensive-loop domain)
- [ ] User confirmed canvas + ranked assumptions

---

## Phase A — Discover (01, 02)

**Gate to Phase A':**

- [ ] `venture-brief.md` — problem, vision, hypothesis, priorities
- [ ] `market-brief.md` — ICP, competitors, sizing, JTBD
- [ ] Value hypothesis is testable in MVP scope

---

## Phase A' — Experiment (25)

**Gate to Phase B:**

- [ ] `experiment-card.md` — falsifiable hypothesis, MVP type, metric, pre-registered
  success/kill thresholds, minimum sample size/duration — **set before running**
- [ ] `interview-notes.md` — verbatim past-behavior evidence, no pitched hypotheticals
- [ ] Experiment ran to its minimum sample size/duration before any kill call
  (anti-false-negative — see [lean-principles.md § Limitations](lean-principles.md#limitations--where-lean-startup-does-not-apply))
- [ ] `problem-solution-fit.md` verdict: **PROCEED TO PRD** or **ROUTE TO AGENT 26**
- [ ] If verdict is not PROCEED, Phase B does **not** open — route to Agent 26 instead

---

## Phase B — Define (03)

**Gate to Phase C:**

- [ ] `prd-mvp.md` — user stories, **explicit out-of-scope**, pricing hypothesis
- [ ] MVP fits express timeline (≤ 1 page of scope)
- [ ] Every P0 story has a **learning goal** tracing to `assumptions.md`
- [ ] Success metrics are **actionable and cohort-based** — no vanity metrics
  (list in [lean-principles.md § Vanity vs. actionable](lean-principles.md#vanity-vs-actionable-metrics-agent-26-vetoes-vanity-metrics))

---

## Phase C — Architect (04)

**Gate to Phase D:**

- [ ] `tech-spec.md` — stack, architecture, hosting, auth model, risks
- [ ] Build plan is realistic for MVP
- [ ] Database engine and API style chosen

---

## Phase D — Brand & Build (05–14, 12)

**Gate to security review:**

- [ ] Brand pipeline: see [checklist.md](checklist.md) phases 5–14
- [ ] `api-contract.md` or OpenAPI before frontend integrates live API
- [ ] Schema migrations reviewed before backend ships

---

## Learning on build

<a id="learning-on-build"></a>

**Mandatory:** every build-agent activation is gated on a pre-registered experiment —
not merely on a signed-off PRD. This mirrors [Security on change](#security-on-change)
below; neither gate overrides the other, both apply independently.

| Trigger | Reviewer | Blocks |
| ------- | -------- | ------ |
| Agent 03 (PRD) activation | **24** | PRD scoping if no ranked `assumptions.md` exists |
| Agent 11, 12, 13, or 14 activation | **24** | Build if no current `experiment-card.md` with pre-registered threshold covers the change |
| Cycle close (post-release/launch or failed experiment) | **26** | Next cycle (Agent 24 restart) until pivot-or-persevere is recorded |

### Constructor agent obligations

Agents **03, 11, 12, 13, 14** must:

1. Not start work until Agent 24 confirms a matching `experiment-card.md` exists
2. Trace every P0 story / feature to an assumption in `assumptions.md`
3. Flag to Agent 24 if the build would exceed the experiment's declared cost ceiling

### Learning reviewer obligations

Agents **24, 26** must:

1. Reject unranked assumptions or metrics that are not cohort-based/actionable
2. Set thresholds **before** the experiment runs — never retrofit a passing bar
3. Never issue a kill/pivot call before the pre-registered minimum sample size/duration
4. Name the pivot type explicitly — a generic "pivot" is not a valid decision

### Exemptions

Agents **15, 16, 17** are **never** subject to this gate — compliance and security bars
do not get validated against the market. See
[lean-principles.md § Limitations](lean-principles.md#limitations--where-lean-startup-does-not-apply).

---

## Security on change

<a id="security-on-change"></a>

**Mandatory:** every constructor delivery triggers a security review **before** the task is marked done.

| Trigger | Reviewer | Blocks |
| ------- | -------- | ------ |
| Agent 11 or 12 changes HTML, React, TS, SCSS, client env | **16** | Merge/release if Critical/High open |
| Agent 13 or 14 changes schema, migrations, API, auth | **17** | Merge/release if Critical/High open |
| Full-stack change | **16 + 17** | Both must pass |

### Constructor agent obligations

Agents **11, 12, 13, 14** must:

1. Not mark work **complete** until 16/17 audit is recorded
2. Document changed files/paths for the auditor
3. Fix Critical/High findings or obtain formal risk acceptance with owner + expiry

### Security reviewer obligations

Agents **16, 17** must:

1. Produce finding IDs with OWASP/API Top 10 references
2. Set release **BLOCK** on Critical/High unless risk accepted in writing
3. Allow **fast pass** only for trivial FE changes (copy/color) with no auth/data impact

### Production gate (all three)

Before production:

- [ ] **15** Accessibility — WCAG 2.2 AA sign-off
- [ ] **16** Frontend Security — no open Critical/High
- [ ] **17** Backend Security — no open Critical/High (if backend exists)

---

## Phase E — GTM (18–20)

**Gate to Phase F:**

- [ ] `gtm-plan.md` — channels, messaging, landing copy outline
- [ ] `sales-playbook.md` — ICP, pitch, objections, pricing guardrails
- [ ] `cs-playbook.md` — onboarding, metrics (optional in express)

---

## Phase F — Launch (21–23)

**Gate to go-live:**

- [ ] `release-gate.md` — DoD, smoke tests, rollback plan
- [ ] `launch-plan.md` — D0–D30 sequence, metrics
- [ ] `ops-model.md` — unit economics (optional in express)
- [ ] All Phase D production gates (15, 16, 17) still valid at release tag

---

## Phase G — Learn (26)

**Gate to next cycle:**

- [ ] `metrics-dashboard.md` — actionable/cohort metrics only; vetoed vanity metrics listed with reasons
- [ ] Learning milestone recorded: baseline / tuning the engine / diminishing returns
- [ ] `pivot-decision.md` — PERSEVERE or PIVOT with a **named** pivot type
- [ ] `learning-log.md` appended (never overwritten)
- [ ] Next step routed: persevere → Agent 25 (next experiment) · pivot → Agent 24 (reframe)

---

## Express mode — minimum gates

| Step | Required gate |
| ---- | ------------- |
| 24 | lean-canvas + ranked assumptions |
| 01+02 | venture + market brief |
| 25 | experiment-card run to threshold + problem-solution-fit |
| 03 | prd-mvp with learning goals + actionable metrics only |
| 04 | tech-spec + reversibility call |
| 05–11 | brand checklist (minimal token set pre-fit; full system post-fit) |
| 13→14 | schema + API + **17** per change |
| 12 | React + **16** per change |
| 15–17 | all three before ship |
| 18+19 | gtm + sales (one growth engine + metric chosen) |
| 23 | launch-plan |
| 26 | metrics-dashboard + pivot-decision before next cycle |
