# Recovery ruleset

Language-neutral declarative ruleset for the recovery index (TRD §6).

| Path | Purpose |
| ---- | ------- |
| `recovery_ruleset.json` | Active v1 draft shipped to client bundle and seeded on the backend |
| `schema/recovery_ruleset.schema.json` | JSON Schema contract |
| `fixtures/*.json` | Parity fixtures: `inputs` + expected `{ value, band, confidence, factors }` |

Both interpreters (**TS** in `front/src/recovery/`, **Python** in `back/app/modules/recovery/domain/`) must produce identical outputs for every fixture. CI fails on divergence.
