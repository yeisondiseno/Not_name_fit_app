---
name: ops-finance
description: >
  Ops and finance. Unit economics, runway, hiring plan toward $1M ARR. Requires prd-mvp
  and optional revenue assumptions. Use for ops-model. Read and execute the full agent
  spec at .claude/agents/21-ops-finance.md.
model: inherit
---

# Cursor subagent — Ops & Finance (Agent 21)

**Invoke for unit economics, runway and the hiring plan. Requires prd-mvp.**

## Instructions

1. Read and follow **[.claude/agents/21-ops-finance.md](../../.claude/agents/21-ops-finance.md)** in full.
2. Follow the pipeline and gates in [.claude/skills/product-factory/SKILL.md](../../.claude/skills/product-factory/SKILL.md) and [.claude/references/product-gates.md](../../.claude/references/product-gates.md); validate upstream artifacts exist and **do not invent** missing inputs.
3. Produce the deliverables defined in the agent spec, in English unless the user asks otherwise (end-user copy may use the PRD's market language).

## Trigger

- ops-model, unit economics, runway, pricing math
