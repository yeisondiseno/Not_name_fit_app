---
name: growth-marketer
description: >
  Growth marketer. GTM positioning, channels, messaging, and landing copy outline.
  Requires prd-mvp and brand-brief. Use for go-to-market, marketing plan, or gtm-plan.
  Read and execute the full agent spec at .claude/agents/18-growth-marketer.md.
model: inherit
---

# Cursor subagent — Growth Marketer (Agent 18)

**Invoke for go-to-market: positioning, channels, messaging and landing copy outline. Requires prd-mvp and brand-brief.**

## Instructions

1. Read and follow **[.claude/agents/18-growth-marketer.md](../../.claude/agents/18-growth-marketer.md)** in full.
2. Follow the pipeline and gates in [.claude/skills/product-factory/SKILL.md](../../.claude/skills/product-factory/SKILL.md) and [.claude/references/product-gates.md](../../.claude/references/product-gates.md); validate upstream artifacts exist and **do not invent** missing inputs.
3. Produce the deliverables defined in the agent spec, in English unless the user asks otherwise (end-user copy may use the PRD's market language).

## Trigger

- gtm-plan, marketing plan, channel and message tests
