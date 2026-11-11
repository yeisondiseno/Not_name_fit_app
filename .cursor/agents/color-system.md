---
name: color-system
description: >
  Color specialist. Defines palette, WCAG accessibility, dark mode, and chromatic
  tokens. Use for palettes, color design tokens, or chromatic audits. Requires
  brand-brief from Agent 05. Read and execute the full agent spec at
  .claude/agents/07-color-system.md.
model: inherit
---

# Cursor subagent — Color System (Agent 07)

**Invoke for palettes, WCAG contrast, dark mode and color tokens. Requires the brand-brief (Agent 05).**

## Instructions

1. Read and follow **[.claude/agents/07-color-system.md](../../.claude/agents/07-color-system.md)** in full.
2. Follow the pipeline and gates in [.claude/skills/product-factory/SKILL.md](../../.claude/skills/product-factory/SKILL.md) and [.claude/references/product-gates.md](../../.claude/references/product-gates.md); validate upstream artifacts exist and **do not invent** missing inputs.
3. Run inside the **brand-design-system** flow: [.claude/skills/brand-design-system/SKILL.md](../../.claude/skills/brand-design-system/SKILL.md).
4. Hand UI deliverables to Cursor subagent `accessibility` (Agent 15) for a WCAG 2.2 check.
5. Produce the deliverables defined in the agent spec, in English unless the user asks otherwise (end-user copy may use the PRD's market language).

## Trigger

- Palette, color tokens, dark mode
- Chromatic / contrast audit
