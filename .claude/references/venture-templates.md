# Venture & product artifact templates

English-only templates for Agents 01–04, the Lean loop (24–26), and GTM. Orchestrator: [product-factory](../skills/product-factory/SKILL.md). Lean doctrine: [lean-principles.md](lean-principles.md).

---

## venture-brief.md (Agent 01)

```markdown
# Venture Brief — [Product name]

## Executive summary
[5 lines max: what, for whom, why now]

## Problem
[Pain point and evidence]

## Vision & hypothesis
We believe [hypothesis] because [reason].

## Target audience (initial)
[Primary segment]

## Differentiation
[Why us vs alternatives]

## Success criteria (12 months)
- [Metric 1]
- [Metric 2]

## Constraints
- Budget: …
- Timeline: …
- Team: …

## Priorities (ordered)
1. …
2. …

## Open questions
- …
```

---

## lean-canvas.md (Agent 24)

```markdown
# Lean Canvas — [Product name]

| Box | Content | Status |
| --- | ------- | ------ |
| Problem | [Top 1–3 problems] | [assumed/evidenced] |
| Customer segments | [Target + early adopters] | [assumed/evidenced] |
| Unique value proposition | [Single, clear message] | [assumed/evidenced] |
| Solution | [Top 1–3 features — outline only] | [assumed/evidenced] |
| Channels | [Path to customers] | [assumed/evidenced] |
| Revenue streams | [Model + price point] | [assumed/evidenced] |
| Cost structure | [Key costs] | [assumed/evidenced] |
| Key metrics | [Numbers that tell if it's working] | [assumed/evidenced] |
| Unfair advantage | [Can't be easily copied/bought] | [assumed/evidenced] |

## Reversibility
[Should this cycle's build be throwaway (experiment) or durable (post problem/solution fit)?]
```

---

## assumptions.md (Agent 24)

```markdown
# Assumptions — [Product name] — Cycle [N]

| ID | Assumption | Risk (1–5) | Uncertainty (1–5) | Score | Rank |
| -- | ---------- | ---------- | ------------------ | ----- | ---- |
| A-001 | … | … | … | … | 1 |

## What would have to be true
- …

## What evidence would make us abandon this
- …

## Domain pacing
[Default: 1–2 week experiment loop. Flag here if this venture is in a slow/expensive-loop
domain (hardware, biotech, regulated) — see lean-principles.md § Limitations — and state
the adjusted cadence.]
```

---

## experiment-card.md (Agents 24 shell → 25 fills result)

```markdown
# Experiment EXP-[NNN] — [Product name]

Assumption tested: [A-00X from assumptions.md]   Risk rank: [N]
Falsifiable hypothesis: We believe [segment] will [behavior] because [reason].
MVP type: smoke-test | concierge | wizard-of-oz | prototype | thin-slice
Metric (actionable, cohort-based): …
Baseline: …
Success threshold: …
Kill threshold: …
Sample size (minimum): …
Duration (minimum): …
Cost ceiling: …

---
## Result (fill after minimum sample/duration reached — not before)
Result: …
Validated learning: …
Decision: PERSEVERE | PIVOT ([named type]) | ITERATE
```

---

## market-brief.md (Agent 02)

```markdown
# Market Brief — [Product name]

## ICP (Ideal Customer Profile)
| Field | Value |
| ----- | ----- |
| Segment | … |
| Company size | … |
| Role / buyer | … |
| Geography | … |

## Jobs to be done
1. …

## Competitors
| Name | Strength | Weakness | Pricing |
| ---- | -------- | -------- | ------- |
| … | … | … | … |

## Market sizing (order of magnitude)
- TAM / SAM / SOM: …

## Trends & timing
…

## Risks
…
```

---

## interview-notes.md (Agent 25)

```markdown
# Interview Notes — [Product name] — Cycle [N]

## Recruiting
ICP targeted: [from market-brief.md]   Sample size (min): …   Reached: …

## Interviews
| # | Segment fit | Past-behavior quote | Pain intensity (1–5) |
| - | ----------- | -------------------- | --------------------- |
| 1 | … | "…" | … |

## Patterns observed
- …

## Contradicts assumptions.md?
- …
```

---

## problem-solution-fit.md (Agent 25)

```markdown
# Problem/Solution Fit — [Product name] — Cycle [N]

## Problem worth solving?
[Yes/No + evidence from interview-notes.md]

## Theoretical solution validated via interviews?
[Yes/No + quotes]

## Experiment result
[Reference experiment-card.md EXP-[NNN] decision]

## Verdict
PROCEED TO PRD (Agent 03) | ROUTE TO AGENT 26 (pivot/persevere needed)
```

---

## prd-mvp.md (Agent 03)

```markdown
# PRD — MVP — [Product name]

## Goal
[One sentence MVP outcome]

## In scope (MVP)
| ID | User story | Priority | Learning goal |
| -- | ---------- | -------- | ------------- |
| US-001 | As a … I want … so that … | P0 | [What this proves, tied to assumptions.md] |

## Out of scope (explicit)
- …

## Pricing hypothesis
[Model + initial price point + assumption]

## Success metrics
| Metric | Type | Cohort? | Baseline | Target |
| ------ | ---- | ------- | -------- | ------ |
| … | actionable | yes | … | … |

Banned (vanity, rejected by Agent 26): total users, downloads, page views, followers,
"engagement" without a denominator.

## Dependencies
- Agent 04: …
```

---

## tech-spec.md (Agent 04)

```markdown
# Tech Spec — [Product name]

## Stack
| Layer | Choice | Rationale |
| ----- | ------ | --------- |
| Frontend | … | … |
| Backend | … | … |
| Database | … | … |
| Hosting | … | … |
| Auth | … | … |

## Architecture diagram
[Mermaid or narrative]

## API style
REST / GraphQL / tRPC — versioning: …

## Security baseline
- Auth: …
- Secrets: …
- HTTPS: …

## Build phases
1. …

## Reversibility
[Throwaway experiment code vs. durable architecture — from Agent 24's lean-canvas.md call]

## Risks & mitigations
| Risk | Mitigation |
| ---- | ---------- |
| … | … |
```

---

## gtm-plan.md (Agent 18)

```markdown
# GTM Plan — [Product name]

## Positioning
For [ICP], [product] is [category] that [benefit].

## Channels (priority)
1. …

## Messaging pillars
1. …

## Landing page outline
- Hero: …
- CTA: …

## Launch timeline
…
```

---

## sales-playbook.md (Agent 19)

```markdown
# Sales Playbook — [Product name]

## ICP (sales)
…

## Pitch (60s)
…

## Objections
| Objection | Response |
| --------- | -------- |
| … | … |

## Pricing guardrails
- Min ACV: …
- Discount policy: …

## Founder-led motion (0 → $100K)
…
```

---

## launch-plan.md (Agent 23)

```markdown
# Launch Plan — [Product name]

## Launch date
…

## D0 checklist
- [ ] …

## D0–D7 metrics
| Metric | Target |
| ------ | ------ |
| Signups | … |

## Rollback trigger
…

## Owners
| Area | Owner |
| ---- | ----- |
| … | … |
```

---

## metrics-dashboard.md (Agent 26)

```markdown
# Metrics Dashboard — [Product name] — Cycle [N]

## Actionable metrics (cohort-based only)
| Metric | Cohort | Baseline | Current | Target |
| ------ | ------ | -------- | ------- | ------ |
| … | … | … | … | … |

## Vetoed metrics (rejected — vanity)
| Proposed metric | Why rejected |
| ---------------- | ------------- |
| … | Not cohort-based / would not change a decision |

## Learning milestone
BASELINE | TUNING THE ENGINE | DIMINISHING RETURNS

## Unit economics linkage
[Handoff summary to ops-model.md — Agent 21]
```

---

## pivot-decision.md (Agent 26)

```markdown
# Pivot/Persevere Decision — [Product name] — Cycle [N]

## Milestone reached
[From metrics-dashboard.md]

## Decision
PERSEVERE | PIVOT

## Pivot type (required if PIVOT)
[One of: zoom-in, zoom-out, customer segment, customer need, platform,
business architecture, value capture, engine of growth, channel, technology]

## Evidence
[Reference experiment-card.md / metrics-dashboard.md]

## Next step
[Persevere → next experiment's riskiest assumption for Agent 24 |
Pivot → new direction summary for Agent 24 to reframe]
```

---

## learning-log.md (Agent 26 — append-only, cumulative)

```markdown
# Learning Log — [Product name]

## Cycle [N] — [date]
- Assumption tested: …
- Decision: PERSEVERE | PIVOT ([type])
- Validated learning: …

## Cycle [N-1] — [date]
- …
```
