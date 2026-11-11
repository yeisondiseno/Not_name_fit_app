# Survey v1 — Interim readout — EXP-001

| Field | Value |
| ----- | ----- |
| **Date** | 2026-11-03 (day 14 after the first response on 2026-10-20) |
| **Owner** | Agent 24 — Lean Strategist (interim framing). The formal EXP-001 **Result** row stays with Agent 25 at n ≥ 100; the pivot-or-persevere call stays with Agent 26 |
| **Instrument** | [`survey-v1.md`](survey-v1.md) as fielded in Google Forms (**v1.0**, with the deviations in §6) |
| **Raw data** | `lean/Not_name_Fit_app.csv` (gitignored: contact data plus health data under Ley 1581). This file holds aggregates only: no contacts, no row-level demographics |
| **Status** | **Not decision-grade.** 10 qualified responses vs. ≥ 100 pre-registered; channel mix unverifiable. No success, kill or ITERATE call is made here |

---

## 1. Sample

| Item | Value |
| ---- | ----- |
| Total responses | 16 (all consented, all Colombia, all 25–45) |
| Qualified (Colombia · 25–45 · trains ≥ 3×/week) | **10** |
| Excluded | 6, all for training frequency (3 × "2", 3 × "0–1") |
| Fielding pattern | 3 responses on 10-20, **12 on 10-24 in about 6 hours**, 1 on 10-26, none since. Probably one share burst through a single (likely personal) network |
| Channel mix (≥ 2 channels, none > 60%) | **Cannot be verified**: no `canal` field (§6) |

**Implication:** the anti-false-negative rule ([`experiment-card.md`](experiment-card.md) §1) applies.
Recruitment missed at day 14, so fielding is extended **once, by 7 days, to 2026-11-10**. A second miss
goes to Agent 26 as a **channel signal (A-010)**, not as a product kill.

---

## 2. Pre-registered thresholds (qualified, n = 10)

Intervals are Wilson 95%. With n = 10 they are wide, and they are shown so nobody reads a point
estimate as a result.

| Assumption | Metric | Success / Kill | Result | 95% CI | Direction |
| ---------- | ------ | -------------- | ------ | ------ | --------- |
| **A-002** (primary) | "Recuperarme bien / cansancio acumulado" in P11 top-3 | ≥ 25% / < 10%, **or another option ≥ 2× as often** | **1/10 (10%)**. "Falta de tiempo" 6/10, "Constancia o motivación" 5/10 | 2–40% | **Kill direction**: the 2× clause is met 5–6×, so the result is not borderline |
| **A-001** (co-gate) | ≥ 1 non-"Ninguna" option in P7 | ≥ 40% / < 20% | **10/10 (100%)** | 72–100% | Success direction. Lower bound stays above 40% even at n = 10 |
| A-004 | Wearable owners answering "Casi siempre le hago caso" (P15) | < 50% (success) | 0/6 | 0–39% | Success direction |
| A-005 | P13 = feel / fixed plan / doesn't think | ≥ 50% / < 30% | 9/10 | 60–98% | Success direction |
| A-006 (weak) | P18 = daily or several times a week | ≥ 30% / < 15% | 2/10 | 6–51% | Middle zone, leaning against |
| A-010 | P22 opt-in per channel | ≥ 1 channel ≥ 20% | Not computable | — | — |
| Recruitment | P22 opt-in · P23 opt-in | ≥ 20% · ≥ 10% | 1/10 · **P23 not fielded** | — | Middle zone (at the kill line) · missing |

All 16 responses (sensitivity check): A-002 2/16 (12%) with consistency 11/16 (69%) and time 9/16
(56%); A-001 15/16. The same picture.

---

## 3. Central finding: the episode happens, but it is not felt as a recovery problem

A-001 and A-002 point in opposite directions, and that tension is the main learning of this batch.

- **Episodes are common.** Among the 10 qualified respondents, 5 slept badly for several days and
  trained anyway, 4 were exhausted or unmotivated for several days, 4 were stopped by an injury,
  2 had soreness that would not go away and 2 stalled for weeks. Impact was ≥ 4/5 for 4 of 10, and
  3 of 10 had recurring (≥ 2) episodes with impact ≥ 4.
- **They are not named as the frustration.** Time and consistency dominate P11, and the open answers agree.
- **People handle the episode themselves with cheap fixes.** No P10 answer mentions an app, a watch,
  a coach or looking for information to decide (see §4). That fits low perceived pain.
- **"Estuve agotado o sin ganas" mixes fatigue and motivation.** One respondent describes the
  chain directly: a schedule change led to training tired, which led to choosing something easier.
  That suggests a possible bridge ("what should I do today with the energy and time I have?").
  **It is a new hypothesis (A-019), not evidence for the original one.** Interviews must separate
  "cansancio" from "constancia" before anyone reframes the UVP.
- **The only two respondents who chose recovery** (one qualified, one not) both had recurring
  sleep or exhaustion episodes with impact 4–5, and both own a wearable. With
  n = 2 this is anecdotal, but it is a recruiting lead for a narrower early-adopter profile
  (a zoom-in alternative to a customer-need pivot).

If A-002 is confirmed in the kill zone at n ≥ 100, the card already names the consequence: G1 cannot
open, and Agent 26 chooses between a **customer-need pivot** (consistency/time dominates, which is
what this batch shows) and a **customer-segment pivot**.

---

## 4. Open-answer coding (all 16)

| Question | Theme | Count | Representative wording (Spanish, non-identifying) |
| -------- | ----- | ----- | ------------------------------------------------- |
| P12 — hardest thing today | Time / schedule | 6 | "Encontrar el tiempo", "Sacar el tiempo", "Madrugar", "Ajustarlo a mi horario que está cambiando constantemente" |
| | Consistency / motivation | 5 | "La constancia", "Mantener la constancia", "Empezar" |
| | Performance / capacity | 2 | "Desarrollar resistencia a la fuerza" |
| | Guidance | 1 | "No tener una guía a seguir" |
| | Fatigue | 1 | "Agotamiento" |
| | Pain | 1 | (body part only) |
| | Unclear | 1 | "Equilibrarlos" |
| P10 — what they did after the episode | Stopped / rested for days or weeks | 6 | "Descansar", "Deje de entrenar por un par de dias" |
| | Professional (physio, massage) | 3 | "Masajes" |
| | Lowered intensity | 2 | "Hice el entrenamiento a menor intensidad" |
| | Nothing | 2 | "Nada, no me presiono con el tema" |
| | Blank / other | 4 | — |
| P16 — what doesn't convince them about the watch score | Unaware it exists | 3 | "No sabía que existía" |
| | Distrust (body says otherwise) | 1 | "Escucho mi cuerpo… no era acertada la info del reloj" |
| | Trusts and follows it | 1 | "Si me dice que descanse un poco más hoy, lo hago" |

P12 has one answer coded under both time and consistency. P10 has two answers coded under both
"stopped" and "professional".

---

## 5. Secondary signals

| Assumption | Signal (qualified unless noted) | Reading |
| ---------- | ------------------------------- | ------- |
| A-003 | 10/10 did something to recover (stretching 8, physio/doctor 5, planned rest 3). Satisfaction is **not measured** | Active, yes. "Not satisfied" has no evidence, and the P10 pattern leans against it |
| A-004 | 6/10 own a wearable (mostly Xiaomi/Amazfit). 4 of the 6 don't know whether it has a score; 2 look but change nothing | Wearables don't solve the problem, but there is also no visible pull toward a score |
| A-006 | 5/10 **never** log anything; only 2/10 log weekly or more | Bad prior for a manual daily check-in; only the concierge can test it |
| A-009 | Android 8/10 (13/16 overall) | Confirmed for planning purposes |
| A-010 | Content followed: Instagram 7/10, YouTube 6/10, gym/box 3/10, **TikTok 1/10** | TikTok is weaker than the canvas assumes; per-channel opt-in still unmeasured |
| A-011 | 1/16 paid for a fitness app in 12 months. Monthly spend mode is COP 50–150k, going to gym and supplements | Money exists, but not for software. Revenue stays deferred |
| A-013 | 6/16 train ≤ 2×/week; consistency is in the top-3 for **6/6** of them | The pain is even stronger outside the beachhead, which fits a consistency need more than a recovery need |

---

## 6. Instrument deviations (v1.0 as fielded)

These are corrected in **v1.1** ([`survey-v1.md`](survey-v1.md) § Fielding log). No threshold,
sample size or duration changes.

| # | Deviation | Effect on this batch |
| - | --------- | -------------------- |
| 1 | P11 merged "No saber qué rutina hacer · Lesiones o dolores" into one option (the `·` separator was pasted literally) | "Lesiones" competes directly with recovery and can't be separated. The A-002 primary option text is unchanged, so it pools, with a v1.0 vs v1.1 sensitivity check |
| 2 | P4 merged "Running · Ciclismo" | Sport segmentation only |
| 3 | **P23 not fielded** | No Route S concierge recruits from these 16. Opt-ins reached any other way count as EXP-002a ([`concierge/README.md`](concierge/README.md)) |
| 4 | **No `canal` field** | A-010 and the channel-mix rule are not computable for v1.0 |
| 5 | P13 and P14 allowed multiple answers (designed as single) | A-005 counted as any-match; minor |
| 6 | P15/P16 skip logic not applied; P8 not required | P15 analyzed for wearable owners only; 1 missing P8 |
| 7 | P11 not forced to exactly 3 | Several respondents picked 1–2; top-3 membership still computable |

---

## 7. Next actions

| # | Action | Owner | By |
| - | ------ | ----- | -- |
| 1 | Publish form v1.1 (§6 fixes) and create one pre-filled link per channel (`canal`) | Founder | 2026-11-04 |
| 2 | Field for 7 more days in ≥ 2 channels outside the founder's personal network (gym/box with a QR on `canal=presencial_<place>`, plus a WhatsApp group or an Instagram creator) | Founder | 2026-11-10 |
| 3 | Interview the 2 P22 opt-ins now. The guide must separate fatigue from consistency: "the last time you skipped or trained light, what actually happened before?" | Agent 25 | This week |
| 4 | Re-read the thresholds at n ≥ 100 (or at 2026-11-10 if the second miss goes to Agent 26 as an A-010 signal) | Agent 25 → 26 | 2026-11-10 |
| 5 | No canvas box moves to `[evidenced]` from this batch | Agent 24 | — |
