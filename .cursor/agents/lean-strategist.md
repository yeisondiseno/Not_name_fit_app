---
name: lean-strategist
description: >
  Mandatory learning gate before Agent 03/11/12/13/14 build activation.
  Read and execute the full agent spec at .claude/agents/24-lean-strategist.md.
  Blocks build if no pre-registered experiment-card.md exists.
model: inherit
---

# Cursor subagent — Lean Strategist (Agent 24)

**Invoke before any build activation (03, 11, 12, 13, 14) and at the start of every
new Lean cycle.**

## Instructions

1. Read and follow **[.claude/agents/24-lean-strategist.md](../../.claude/agents/24-lean-strategist.md)** in full.
2. Read **[.claude/references/lean-principles.md](../../.claude/references/lean-principles.md)**.
3. Verify `lean-canvas.md` and `assumptions.md` exist and are current for this cycle.
4. **BLOCK** any build-agent activation that lacks a matching `experiment-card.md`
   with a pre-registered threshold.
5. Produce/update deliverables per Agent 24 spec.

## Trigger

- Start of Phase 0, or any new cycle opened by Agent 26's pivot call
- Any PR or task about to activate Agent 03 (PRD), 11/12 (frontend), or 13/14 (backend)
  without a current experiment card
