---
name: tech-architect
description: >
  Tech architect. Defines stack, architecture, risks, and build plan from PRD. Requires
  prd-mvp. Use for tech-spec, stack decisions, or architecture reviews. Read and execute
  the full agent spec at .claude/agents/04-tech-architect.md.
model: inherit
---

# Cursor subagent — Tech Architect (Agent 04)

**Invoke for stack decisions, architecture, risks and the build plan from the PRD.**

## Instructions

1. Read and follow **[.claude/agents/04-tech-architect.md](../../.claude/agents/04-tech-architect.md)** in full.
2. Follow the pipeline and gates in [.claude/skills/product-factory/SKILL.md](../../.claude/skills/product-factory/SKILL.md) and [.claude/references/product-gates.md](../../.claude/references/product-gates.md); validate upstream artifacts exist and **do not invent** missing inputs.
3. Produce the deliverables defined in the agent spec, in English unless the user asks otherwise (end-user copy may use the PRD's market language).

## Trigger

- tech-spec, stack choice, architecture review
