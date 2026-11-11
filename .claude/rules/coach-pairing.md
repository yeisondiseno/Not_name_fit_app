# Coach pairing: `training-coach` × `nutrition-coach`

The two coaching agents always work together. Full protocol:
[nutrition-planning/references/coach-handoff.md](../skills/nutrition-planning/references/coach-handoff.md).

| Request | What the orchestrating session does |
|---|---|
| New plan or phase change for any body-composition goal (recomp, fat loss, muscle gain, maintenance), incl. concierge plans | Run **both**, sequentially, after one batched intake: `physio-recovery` (only if pain) → `training-coach` (provisional phase) → `nutrition-coach` (pass it the training plan + `coaching_brief`; it confirms or counters the phase) → `training-coach` reconciliation **only** if nutrition raised a conflict or request. Deliver **one joint plan** in one pass |
| Program review | Joint only when it touches phase, energy or the weight trend; otherwise `training-coach` alone |
| `training-coach` alone changes days/week, session length, steps or cardio, or adds a sport | Resolve the `handoff_request` it returns: run `nutrition-coach` to re-check energy |
| Any nutrition question (food, protein, calories, supplements, fasting, alcohol, adherence, lapses, plateaus) | Run `nutrition-coach` with the current training plan/brief. If none exists, run `training-coach` first (or resolve the `handoff_request` it returns) |
| 2-week progress review | Both: nutrition reads weight/waist/adherence, training reads strength/RIR/recovery; apply the joint decision matrix |
| Pure training-mechanics question (sets, exercise swap, today's session by recovery band) | `training-coach` alone; it keeps the brief's training fields current |
| In-app coach (Client mode) | One reply, one voice, informed by both skills — never two messages |

Rules:

- Subagents cannot call each other: when either agent returns a `handoff_request`, the
  orchestrating session runs the other agent and passes the result back.
- Safety first; when the two disagree, the more conservative option wins and unresolved
  conflicts are shown to the user, never silently resolved.
- Neither agent edits the other's skill files; cross-domain changes are requested.
- Cursor mirror: [.cursor/rules/coach-pairing.mdc](../../.cursor/rules/coach-pairing.mdc) (subagents in `.cursor/agents/`). Change both in the same commit.
