# Lean Startup — canon reference

Shared doctrine for Agents **24** (Lean Strategist), **25** (Customer Discovery), and **26**
(Innovation Accountant). Other agents link here instead of restating the theory.

## System links

| Resource | Link |
| -------- | ---- |
| Orchestrator | [product-factory](../skills/product-factory/SKILL.md) |
| Gates | [product-gates.md](product-gates.md#learning-on-build) |
| Templates | [venture-templates.md](venture-templates.md) |
| Agents | [24-lean-strategist.md](../agents/24-lean-strategist.md) · [25-customer-discovery.md](../agents/25-customer-discovery.md) · [26-innovation-accountant.md](../agents/26-innovation-accountant.md) |

---

## The core loop

**Build → Measure → Learn.** The output of one trip around the loop is not shipped code —
it is **validated learning**: an evidence-based answer to one question about the business
model. Compress each product decision into the shortest loop that still produces real
evidence. A loop that doesn't change a decision wasn't worth running.

## Five non-negotiable principles

| Principle | Operational meaning |
| --------- | -------------------- |
| Build-Measure-Learn | Every build maps to a question, a metric, and a pre-registered threshold |
| MVP | The smallest artifact that still teaches something — **not** "v1 of the product" |
| Validated learning | Progress = what was proven, not features shipped |
| Innovation accounting | Actionable, cohort-based metrics only — vanity metrics are vetoed |
| Pivot or persevere | A scheduled, criteria-based decision — never an ad hoc mood call |

## MVP types (cheapest → most expensive)

| Type | What it is | Use when |
| ---- | ---------- | -------- |
| Smoke test | Landing page + preorder/signup, nothing built | Testing demand before any build |
| Concierge | Humans manually deliver the value to a handful of customers | Testing the solution with real service, no automation |
| Wizard of Oz | Looks automated to the customer; humans operate it behind the scenes | Testing UX/workflow before investing in automation |
| Prototype | Clickable/non-production artifact | Testing usability or flow comprehension |
| Thin-slice | One real end-to-end path, production-quality, narrow scope | Testing retention/activation on real usage |

**Anti-pattern (do not do this):** treating the MVP as a stripped-down version of the
final product and abandoning the idea if early customers don't love it. That is the most
common Lean Startup misapplication and produces false negatives — see § Limitations.

## Innovation accounting

Three levels, applied in order:

1. **Learning milestones** — hypotheses tested, experiments run, insights gained
2. **Actionable metrics** — cause-and-effect, cohort-based (replace vanity metrics)
3. **Unit economics** — connect validated learning to the financial engine ([21-ops-finance.md](../agents/21-ops-finance.md))

Three learning milestones per cycle:

1. **Baseline** — ship the MVP, measure current reality (no optimizing yet)
2. **Tune the engine** — run experiments trying to move the metric from baseline toward the ideal
3. **Pivot or persevere** — called when experiments hit diminishing returns

### Vanity vs. actionable metrics (Agent 26 vetoes vanity metrics)

| Vanity (banned as a decision input) | Actionable (required) |
| ------------------------------------ | ---------------------- |
| Total users / signups | Activation rate by cohort |
| Downloads | D7 / D30 retention by cohort |
| Page views | Conversion rate per funnel step |
| Followers / "engagement" without denominator | Referral / viral coefficient |
| Gross revenue (undifferentiated) | CAC, LTV, payback period by channel |

A metric qualifies as actionable only if **it is cohort-based** and **changing its value
would change a decision**. If neither holds, it does not enter `metrics-dashboard.md`.

## Engines of growth (pick exactly one primary per cycle)

| Engine | Governing metric | Notes |
| ------ | ----------------- | ----- |
| Sticky | Churn rate vs. new-customer rate | Compounding growth if acquisition > churn |
| Viral | Viral coefficient (invites × conversion per user) | Growth is a side effect of product usage |
| Paid | CAC vs. LTV, payback period | Requires a funded acquisition budget |

Engines are not mutually exclusive long-term, but each cycle should optimize **one**
metric at a time — see [18-growth-marketer.md](../agents/18-growth-marketer.md).

## Pivot taxonomy (Eric Ries — 10 types)

| Pivot | Trigger |
| ----- | ------- |
| Zoom-in | A single feature becomes the whole product |
| Zoom-out | The whole product becomes one feature of something bigger |
| Customer segment | Right problem, wrong customer |
| Customer need | A different, more important problem surfaces |
| Platform | App ↔ platform |
| Business architecture | High margin/low volume ↔ low margin/high volume |
| Value capture | Different monetization of the same value |
| Engine of growth | Switch sticky ↔ viral ↔ paid |
| Channel | Different distribution/sales channel reaches the same value |
| Technology | Same solution, different technology |

Agent 26 must name the pivot type explicitly in `pivot-decision.md` — never just "pivot."

## Lean Canvas (Ash Maurya) — 9 boxes

Problem · Customer Segments · Unique Value Proposition · Solution · Channels ·
Revenue Streams · Cost Structure · Key Metrics · Unfair Advantage.

One page, produced by Agent 24, revised every cycle — never a static artifact.

## Running Lean — three stages, 90-day cycles

1. **Design** — deconstruct the vision into assumptions via the Lean Canvas
2. **Validation** — 90-day cycles, always attacking the **riskiest** assumption first (problem/solution fit before product/market fit)
3. **Growth** — once problem/solution fit holds, iterate toward product/market fit and scale the chosen engine

Default cadence for this pipeline:

- **Experiment loop:** 1–2 weeks
- **Validation cycle:** 90 days, one risky assumption as the cycle's focus
- Express mode is **one full loop with a return**, not a compressed waterfall — see [product-factory SKILL.md](../skills/product-factory/SKILL.md#express-mode-minimum-viable-pipeline)

## Limitations — where Lean Startup does NOT apply

Codify these as guardrails in Agent 24/26 output; do not apply the loop blindly:

- **High-consequence errors** (medical devices, safety-critical, regulated finance) — an
  MVP cannot be "good enough to learn from" if failure harms people. Use staged,
  reversible experiments with compliance sign-off, not a thin MVP.
- **Slow/expensive loops** (hardware, biotech, deep-tech) — each build-measure-learn trip
  takes months and real capital. Do not force a 1–2 week cadence; lengthen the cycle and
  say so explicitly in `assumptions.md`.
- **False negatives ("failing too fast")** — do not kill an experiment before it reaches
  the pre-registered minimum sample size / duration in `experiment-card.md`.
- **Vision vs. iteration** — Lean optimizes *how* you learn, not *what* you're building
  toward. Agent 01 (Venture CEO) is the counterweight: it protects the vision against
  pure incrementalism driven by whatever the last customer said.
- **Out of scope for this doctrine:** Agents 15 (Accessibility), 16 (Frontend Security),
  17 (Backend Security) are never subject to "MVP" reduction. Compliance and security
  bars do not get validated against the market — see
  [product-gates.md § Security on change](product-gates.md#security-on-change).

## Rules

- English output unless the user requests otherwise
- Every experiment has a pre-registered threshold **before** it runs (anti-rationalization)
- Every metric in `metrics-dashboard.md` must be cohort-based and actionable, or it is rejected
- Every pivot decision names its type from the taxonomy above
- Agents 24/25/26 do not invent upstream artifacts — if `venture-brief.md` or
  `market-brief.md` is missing, say so and stop
