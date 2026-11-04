# Concierge results — aggregated and de-identified

| Field | Value |
| ----- | ----- |
| **Owner** | Agent 25 (fills) · Agent 26 (reads) · founder (provides the aggregated tally) |
| **Protocol** | [`../README.md`](../README.md) |
| **Thresholds** | [`../../experiment-card.md`](../../experiment-card.md) §3 (EXP-002) and §8 (guardrails). They are never restated or changed here |

> **What may enter this folder:** counts, rates, coded themes and de-identified quotes.
> **What may not:** names, participant codes, phone numbers, emails, signatures, birth dates, place
> names, per-person rows or rates, health-check answers, pain areas, and calendar days (use ISO weeks).
> Rules: [`../README.md` §7](../README.md#7-data-handling-binding).
>
> Agent 25 fills this file **only from the founder's aggregated tally**. If anyone offers raw sheets,
> rows, photos or unedited verbatims, Agent 25 stops and refuses them.

## How to use

1. Copy the template below into a new file in this folder: `EXP-002a-w<N>.md` for an operational wave,
   or `EXP-002.md` for the pooled run.
2. Fill **§2 Minimum check before any rate**. The classification decides how every later number is
   labeled.
3. Leave a cell as `—` when it does not apply, and `suppressed (< 3)` when a stratum has fewer than 3
   starters.
4. Tick the §11 checklist before committing.

---

## Template

```markdown
# Results — [EXP-002a wave N | EXP-002] — Not_name_fit_app

| Field | Value |
| ----- | ----- |
| Experiment | EXP-002a (descriptive, no gate effect) / EXP-002 (pre-registered decision) |
| Protocol version(s) | v1.0 … (list patches) |
| Ruleset | 1.1.0 |
| Run window | ISO weeks, e.g. 2026-W46 → 2026-W48 |
| Filled by / on | Agent 25 / YYYY-MM-DD, from the founder's aggregated tally |
| Raw records deleted on | YYYY-MM-DD (fill when done; protocol §7.5) |

## 1. Funnel (A-010)

| Stage | Route S | Route D | Total |
| ----- | ------- | ------- | ----- |
| Approached / scanned the survey QR | | | |
| Consented | | | |
| Eligible | | | |
| Limited track (any health-check Yes) | | | |
| Starters | | | |
| Completed close-out | | | |
| Stopped answering before day 13 | | | |
| Withdrew consent | | | |

| Place category | Approached | Starters |
| -------------- | ---------- | -------- |
| Gym | | |
| Box | | |
| Running club | | |
| Other | | |

## 2. Minimum check (read before any rate)

| Requirement | Value | Met? |
| ----------- | ----- | ---- |
| Pooled starters meeting protocol §2.3 (a)–(e) | | ≥ 10 |
| Every pooled starter reached close-out | | |
| Yellow/red participant-days with a reported outcome | | ≥ 30 |
| Enrollment window extension used | y / n | |
| 7-day duration extension used | y / n | |
| EXP-001 status | passed / failed / not yet read | |

**Classification:** EXP-002a descriptive, no gate effect · EXP-002 below minimum, no call (recruitment
miss → channel signal to Agent 26) · EXP-002 readable.

## 3. Primary — band-consistent behavior on yellow/red days (A-007)

| | Yellow | Red | Total |
| - | ------ | --- | ----- |
| Recommendations delivered (n/a removed) | | | |
| Outcome reported (on time + late) | | | |
| … of which late (d + 2) | | | |
| Match = yes | | | |
| Match = no | | | |
| **Rate** = yes ÷ (yes + no) | | | |
| **Coverage** = reported ÷ delivered | | | |

- Low-confidence label (coverage < 70%): y / n
- Zone: EXP-002 readable only → success / middle (ITERATE) / kill, per card §3.
  Otherwise write "descriptive — n = X starters / Y days — not a decision".

### 3.1 Why "no"

| Yellow: full skip | Yellow: recovery only (under-shoot) | Yellow: RPE ≥ 8 | Yellow: failure | Red: session RPE ≥ 6 |
| ----------------- | ----------------------------------- | --------------- | --------------- | -------------------- |
| | | | | |

### 3.2 n/a days, by reason

| Green | No check-in | Not delivered before training | Paused (§8) | Safety override | Limited track |
| ----- | ----------- | ----------------------------- | ----------- | --------------- | ------------- |
| | | | | | |

### 3.3 Sensitivity (report every line; flag any that changes the zone)

| Variant | Rate | Changes the zone? |
| ------- | ---- | ----------------- |
| On-time outcomes only | | |
| Safety-override days coded literally (not n/a) | | |
| Yellow recovery-only days coded as match | | |
| Without close-circle participants | | |
| Route S only / Route D only | | |
| Pain-swap days excluded | | |
| In-person days only / call days only | | |

## 4. Co-gate — D14 response rate (A-006)

| Starters | Answered day 13 or 14 | Rate | Zone (EXP-002 readable only) |
| -------- | --------------------- | ---- | ---------------------------- |
| | | | |

Operator misses on days 13–14 (counted as not answered): ___

## 5. Secondary baselines for EXP-003 (no threshold)

| Metric | Value | Note |
| ------ | ----- | ---- |
| Share of starters with ≥ 4 check-in days in days 8–14 | | |
| Median response time (call days only) | | Not comparable to the app or WhatsApp |
| Check-in days by mode: in person / call / SMS | | |
| Report coverage | | From §3 |

## 6. Reasons for not following (coded)

| Code | Theme | Count |
| ---- | ----- | ----- |
| R1 | Felt fine / disagreed with the band | |
| R2 | Schedule or social commitment (class, team, training partner) | |
| R3 | Coach or own plan said otherwise | |
| R4 | Recommendation unclear / didn't know how to reduce | |
| R5 | Forgot, or received it too late | |
| R6 | Wanted to rest more than advised (yellow under-shoot) | |
| R9 | Other (describe the theme, not the person) | |

Close-out themes, coded the same way: most useful ___ · least useful ___

De-identified quotes (≤ 5; no names, people, places, health conditions, pain areas or dates):

1. "…"

## 7. Guardrails (card §8 as applied in protocol §8.3)

| Guardrail | Count / rate | Triggered? | Review outcome (de-identified) |
| --------- | ------------ | ---------- | ------------------------------ |
| Injury or adverse event attributed to a recommendation | | | |
| Acute pain without same-day referral | | | |
| Red days logged hard (RPE ≥ 8) ÷ red days with outcome | | | |
| Pain episodes reaching 14 days ÷ episodes | | | |
| Eating-disorder signals | | | |
| Health-check forms with a blank or pre-ticked answer; limited-track share | | | |
| Data incidents (records exposed) | | | |
| Total safety events (all types, no breakdown) | | | |

Pause days: ___ · Stop-and-reviews opened / closed: ___ / ___

## 8. Protocol readiness (EXP-002a, protocol §2.5)

| Check | Value | Ready? |
| ----- | ----- | ------ |
| Band inputs complete (≥ 95% of answered days) | | |
| Band audit agreement (100%) | | |
| Delivered before training (≥ 90%) | | |
| Outcome coverage (≥ 70%) | | |
| Pain → same-day referral (100%) | | |
| Operator time, projected for 10 participants (≤ 60 min/day) | | |

Protocol status: ready to freeze / patch needed / material change needed (describe the change, not
the participants).

## 9. Operator load

Median minutes per participant-day: ___ · Projected minutes per day for 10 participants: ___

## 10. Deviations

| Operator misses | Trained before the recommendation | Late callbacks | Protocol patches / material versions |
| --------------- | --------------------------------- | -------------- | ------------------------------------ |
| | | | |

## 11. Data-handling checklist (all must be ticked before commit)

- [ ] No names, participant codes, phone numbers, emails or signatures
- [ ] No per-person rows or per-person rates
- [ ] No health-check answers or pain areas; safety events as totals only
- [ ] Dates as ISO weeks only
- [ ] Quotes de-identified
- [ ] Strata with fewer than 3 starters suppressed; no rates at all if fewer than 3 starters overall
- [ ] Raw-record deletion date filled in once deletion is done

## 12. Hand-off to Agent 26

- Classification (from §2): ___
- Validated learning, one sentence and only if EXP-002 is readable: ___
- Qualitative input (EXP-002a, not a decision): ___
- Open safety stop: y / n
```
