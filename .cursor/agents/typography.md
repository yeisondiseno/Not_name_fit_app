---
name: typography
description: >
  Typography specialist. Defines fonts, modular scale, hierarchy, and typographic
  tokens. Use for typographic systems or font selection. Requires brand brief from Agent
  05. Read and execute the full agent spec at .claude/agents/08-typography.md.
model: inherit
---

# Cursor subagent — Typography (Agent 08)

**Invoke for font selection, modular scale, hierarchy and type tokens. Requires the brand-brief (Agent 05).**

## Instructions

1. Read and follow **[.claude/agents/08-typography.md](../../.claude/agents/08-typography.md)** in full.
2. Follow the pipeline and gates in [.claude/skills/product-factory/SKILL.md](../../.claude/skills/product-factory/SKILL.md) and [.claude/references/product-gates.md](../../.claude/references/product-gates.md); validate upstream artifacts exist and **do not invent** missing inputs.
3. Run inside the **brand-design-system** flow: [.claude/skills/brand-design-system/SKILL.md](../../.claude/skills/brand-design-system/SKILL.md).
4. Produce the deliverables defined in the agent spec, in English unless the user asks otherwise (end-user copy may use the PRD's market language).

## Trigger

- Font selection, type scale, typographic tokens
