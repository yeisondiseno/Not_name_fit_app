---
name: market-researcher
description: >
  Market researcher. Defines ICP, competition, sizing, and jobs-to-be-done. Requires
  venture-brief. Use for market analysis, ICP, or market-brief. Read and execute the
  full agent spec at .claude/agents/02-market-researcher.md.
model: inherit
---

# Cursor subagent — Market Researcher (Agent 02)

**Invoke for ICP, competition, market sizing and jobs-to-be-done once a venture-brief exists.**

## Instructions

1. Read and follow **[.claude/agents/02-market-researcher.md](../../.claude/agents/02-market-researcher.md)** in full.
2. Follow the pipeline and gates in [.claude/skills/product-factory/SKILL.md](../../.claude/skills/product-factory/SKILL.md) and [.claude/references/product-gates.md](../../.claude/references/product-gates.md); validate upstream artifacts exist and **do not invent** missing inputs.
3. Produce the deliverables defined in the agent spec, in English unless the user asks otherwise (end-user copy may use the PRD's market language).

## Trigger

- Market analysis, ICP, competitor scan, TAM/SAM/SOM
- market-brief
