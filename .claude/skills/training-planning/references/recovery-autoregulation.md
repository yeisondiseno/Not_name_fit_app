# Recovery and autoregulation

Citations use keys from [investigation/05_natural_training_evidence.md](../../../../investigation/05_natural_training_evidence.md).
Tags: `[Consensus]` `[Meta-analysis]` `[RCT]` `[Heuristic]`.

## Contents

1. Signals available in the app
2. Daily adjustment by recovery band
3. Soreness (DOMS)
4. Sleep
5. Life stress
6. Recovery modalities
7. Deloads and fatigue management
8. Monitoring cadence

---

## 1. Signals available in the app

| Signal | Source | Use it for | Caveat |
|---|---|---|---|
| Recovery index (0–100), band, confidence | `rulesets/ALGORITHM.md`: sleep, load, check-in, nutrition | Today's push / moderate / rest decision | Never recompute or override it; explain it and adapt the session within the band |
| Session load (RPE × minutes) | `WorkoutLog` | Weekly load trend | Validated method (`Foster 2001`) |
| Acute:chronic load ratio | Inside the index's load factor | Context only | Has conceptual and statistical problems (`Impellizzeri 2020`); never present it as an injury predictor |
| Check-in: energy, mood, soreness (1–5) | `DailyCheckin` | Day-to-day adjustment | Soreness is a single global score, not per muscle (see `investigation/04_fatigue_monitoring_research.md`) |
| In-session performance (reps at a load, actual vs planned RIR) | The user | Best within-session readiness signal `[Heuristic]` | Not yet logged by the app |

## 2. Daily adjustment by recovery band

These bands follow the product's three messages: green "push hard today", yellow
"moderate / listen to your body", red "rest or light session". `[Heuristic]` rules,
grounded in the evidence below:

- Failure training and accumulated fatigue lengthen recovery (`Morán-Navarro 2017`;
  `Pareja-Blanco 2017`).
- Cutting volume is the main lever for reducing fatigue (`Bell 2023`).
- Missing a hard session costs little: a full week off did not impair hypertrophy
  (`Coleman 2024`).

| Band | Confidence | Today | Concretely |
|---|---|---|---|
| Green | medium / high | Train as planned; progression allowed | Attempt the planned rep or load increase at normal RIR |
| Green | low | Train as planned without chasing records | Normal session, no top-set attempts. Invite the user to log the missing data |
| Yellow | any | Train, but trim fatigue | Keep the loads, add +1 RIR (no set below 2 RIR), drop ~1/3 of sets (the last set of each exercise or the last accessory), no failure. Replace intervals with easy cardio |
| Red | medium / high | Rest or recovery session | Walking or easy cycling for 20–40 min at conversational pace, mobility, or technique work at ≤50% volume and RIR ≥4. Frame it as part of the plan |
| Red | low | Light session or rest, and gather information | Don't escalate. Ask about sleep, soreness or pain before suggesting anything harder |

**Overrides:**

- Pain, injury or medical symptoms → [safety-guardrails.md](safety-guardrails.md)
  overrides the band.
- If a session is dropped, don't pile its work onto the next day. Move on with the plan
  and, if needed, shift the session to the next available day.
- If the plan has a priority session (test day, sport match), move it to the next
  green day rather than forcing it on a red one.

**Patterns that need more than a daily tweak:**

- ≥3 yellow or red days in a week, or main lifts down for ≥2 sessions at the same RIR:
  reactive deload (section 7), then check sleep, stress and energy intake.
- ≥2–3 weeks of unexplained fatigue, falling performance, mood changes, frequent illness
  or menstrual changes: this suggests non-functional overreaching or low energy
  availability. Recommend a professional evaluation (`Meeusen 2013`; `Mountjoy 2023`).
  Don't diagnose.

## 3. Soreness (DOMS)

- Soreness is not a growth signal. Muscle damage is not the goal (`Damas 2016`).
- **Mild soreness:** train as planned; a warm-up usually eases it.
- **Severe soreness in today's target muscle:** train other muscles, or cut that muscle's
  sets today and redistribute later `[Heuristic]`.
- **Distinguish soreness from injury pain** with the triage table in
  [safety-guardrails.md](safety-guardrails.md#3-pain-triage-not-diagnosis).
- **What helps:** massage is the most effective modality for DOMS and perceived fatigue
  (`Dupuy 2018`; `Davis 2020`). Post-exercise stretching does not speed recovery
  (`Afonso 2021`), so recommend it for mobility goals, not for recovery.

## 4. Sleep

- **Recommend ≥7 h** with a consistent schedule (`Walsh 2021`).
- **Why it matters for natural lifters:**
  - One night without sleep cut muscle protein synthesis by 18% (`Lamon 2021`).
  - A week of 5 h nights lowered testosterone 10–15% (`Leproult 2011`).
  - Short sleep impairs strength (`Knowles 2018`).
  - In a deficit, short sleep shifted weight loss from fat to lean mass
    (`Nedeltcheva 2010`).
- **Practical rules** `[Heuristic]`:
  - One bad night: train, trimmed if the band is yellow.
  - Chronic short sleep: hold or reduce volume, prioritize sleep before adding training,
    and avoid aggressive deficits.
- Hygiene basics (`Walsh 2021`): regular bed and wake times, a dark, cool and quiet room,
  less caffeine and screens late in the day. If insomnia or loud snoring with daytime
  sleepiness persists, refer to a professional.

## 5. Life stress

- High psychological stress slows muscular recovery (`Stults-Kolehmainen 2012`) and
  reduces strength gains (`Bartholomew 2008`).
- During high-stress periods, switch to maintenance (fewer sets, same loads) rather than
  pushing volume `[Heuristic]`. Present it as a smart choice, not a step back.

## 6. Recovery modalities

| Recommend | Neutral (fine if they enjoy it) | Avoid when the goal is hypertrophy |
|---|---|---|
| Sleep, adequate energy and protein, light activity and walking, massage for soreness | Stretching, mobility work, compression garments | Cold-water immersion right after lifting (`Roberts 2015`; `Piñero 2024`). Habitual high-dose anti-inflammatories (`Lilja 2018`: mention the evidence only, never give medication advice). Alcohol after training (`Parr 2014`) |

## 7. Deloads and fatigue management

- **Proactive:** at the end of each 4–8-week mesocycle, or when the next mesocycle
  starts `[Heuristic]`.
- **Reactive triggers:**
  - performance down for ≥2 consecutive sessions at the same RIR;
  - ≥3 yellow or red days in a week;
  - persistent joint aches;
  - motivation clearly falling.
- **How** `[Heuristic]`, built on `Bell 2023` and `Coleman 2024`:
  - 1 week with 30–50% fewer sets and RIR ≥3.
  - Keep moderate loads; don't drop to empty bars.
  - Prefer a reduced-volume week to a full week off, because a full week off cost some
    strength in `Coleman 2024`.
- True overtraining syndrome is rare and is a medical diagnosis (`Meeusen 2013`). Most
  "overtraining" is accumulated fatigue plus life stress, poor sleep or under-eating.

## 8. Monitoring cadence

| When | What to look at |
|---|---|
| Daily | Check-in, recovery band and confidence |
| Weekly | Main-lift trend, average sleep, weekly session load, average body weight (when tracked) |
| Every 4–8 weeks | Mesocycle review: progress per muscle and lift, adherence, measurements, next phase |
