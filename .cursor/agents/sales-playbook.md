---
name: sales-playbook
description: >
  Sales playbook author. ICP sales criteria, pitch, objections, pricing guardrails.
  Founder-led sales motion. Requires market-brief and prd-mvp. Use for sales-playbook.
  Read and execute the full agent spec at .claude/agents/19-sales-playbook.md.
model: inherit
---

# Cursor subagent — Sales Playbook (Agent 19)

**Invoke for the founder-led sales playbook: ICP sales criteria, pitch, objections, pricing guardrails. Requires market-brief and prd-mvp.**

## Instructions

1. Read and follow **[.claude/agents/19-sales-playbook.md](../../.claude/agents/19-sales-playbook.md)** in full.
2. Follow the pipeline and gates in [.claude/skills/product-factory/SKILL.md](../../.claude/skills/product-factory/SKILL.md) and [.claude/references/product-gates.md](../../.claude/references/product-gates.md); validate upstream artifacts exist and **do not invent** missing inputs.
3. Produce the deliverables defined in the agent spec, in English unless the user asks otherwise (end-user copy may use the PRD's market language).

## Trigger

- sales-playbook, pitch, objection handling, pricing guardrails
