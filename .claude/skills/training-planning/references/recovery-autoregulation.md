# Recovery and autoregulation

Citations use keys from [investigation/05_natural_training_evidence.md](../../../../investigation/05_natural_training_evidence.md);
sleep keys (§4) come from [investigation/08_sleep_hygiene_recovery_evidence.md](../../../../investigation/08_sleep_hygiene_recovery_evidence.md).
Tags: `[Consensus]` `[Meta-analysis]` `[RCT]` `[Cohort]` `[Lab]` `[Heuristic]`.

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
| Sleep log: hours asleep, quality (1–5); 7-day average in the coach grounding | `SleepLog` | Last night (inside the index) and the 7-day trend (context) | No bed or wake times yet, so no regularity or sleep-debt signal. App gaps: [sleep-coaching.md §5](sleep-coaching.md#5-known-app-gaps-and-the-coach-rule-for-each) |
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

Schedule, "sleep cycles", the *desgaste físico* view, app gaps and es / en copy live in
[sleep-coaching.md](sleep-coaching.md). This section holds the coaching rules.

**Target and schedule**

- **≥7 h, regularly**, adjusted to the person's own need. 7–9 h covers most adults, and
  more is appropriate while repaying debt (`Watson 2015` `[Consensus]`; `Walsh 2021`).
  Never "everyone needs 8 h", and never lower the target below 7 h.
- **Fixed wake time every day**, weekends included (±30–60 min `[Heuristic]`). Regularity
  predicts outcomes independently of duration (`Sletten 2023` `[Consensus]`;
  `Windred 2024b` `[Cohort]`). Anchor on the wake time and derive the bedtime from it.

**Why it matters for natural lifters**

- One night without sleep cut muscle protein synthesis by 18% (`Lamon 2021`).
- A week of 5 h nights lowered testosterone 10–15% (`Leproult 2011`).
- Short sleep impairs strength (`Knowles 2018`) and performance (~7.6% on average;
  `Craven 2022` `[Meta-analysis]`).
- In a deficit, short sleep shifted weight loss from fat to lean mass
  (`Nedeltcheva 2010`).

**Sleep debt**

- One long night or a weekend lie-in does not repay it:
  - after 5 short nights, one ~10 h night did not restore function (`Banks 2010` `[Lab]`);
  - a 1 h debt took ~4 days of extended sleep to repay (`Kitamura 2016` `[Lab]`);
  - weekend catch-up did not prevent overeating or the fall in insulin sensitivity
    (`Depner 2019` `[RCT]`).
- Repay it with 1–2 h more sleep opportunity for several nights, plus naps.
- **Naps:** 20–90 min between ~13:00 and 16:00. Leave ~30 min before training to clear
  grogginess (`Lastella 2021`).
- **Bank sleep** for several nights before a hard week, trip or test (`Rupp 2009` `[Lab]`).

**Daily rules** `[Heuristic]`, built on the evidence above

| Situation | Training |
|---|---|
| One short night | Train. The band already reflects the night: trim per §2 if it is yellow. Prefer a morning session when the day allows: performance falls ~0.4% per hour awake, waking early hurts more than going to bed late, and morning tasks were largely unaffected (`Craven 2022`). No record attempts. Training partly protects muscle protein synthesis during short-sleep periods, so skipping is not the default (`Saner 2020` `[RCT]`) |
| Several short nights (7-day average below target) | Hold or reduce volume, push no progression, and extend sleep before adding training. Suggest a nap. Ask `nutrition-coach` to avoid aggressive deficits (`Nedeltcheva 2010`) |
| Evening training | Fine for good sleepers (`Stutz 2019`; `Frimpong 2021` `[Meta-analysis]`). Never a blanket ban. When evening sleep complaints persist ≥2 weeks after caffeine is removed (nutrition's escalation), end hard sessions ≥4 h before bed or move them earlier (`Leota 2025` `[Cohort]`). Act without waiting when a vigorous session ends ≤1 h before bed (`Stutz 2019`) |
| Hard week or event ahead | Bank sleep beforehand |

**Wearables and trackers**

- Use duration and timing only. Never use stages, "deep sleep" or vendor sleep scores as
  decision inputs: sleep-vs-wake detection is good (≥90% sensitivity), but wake detection
  and stage agreement are poor (`Robbins 2024`; `Schyvens 2025` `[Lab]`). Phone-only
  detection is unreliable (`Fino 2020`).
- Watch for orthosomnia. If tracking makes the person anxious about sleep, step back from
  the numbers and return to the schedule (`Baron 2017`).

**Habits** (prevention, not insomnia treatment: `Chung 2018`; `Edinger 2021`)

- Daylight in the morning. Dim lights and put the phone away in the last hour; a night
  mode or warm filter is not enough (`Duraccio 2021` `[RCT]`). Keep the room dark, quiet
  and cool, take a warm shower 1–2 h before bed, and write a 5-min to-do list
  (`Haghayegh 2019`; `Scullin 2018`).
- **Caffeine, alcohol and late meals belong to `nutrition-coach`**. Point to its rules
  and don't set your own:
  - the caffeine cut-offs derived from your planned bedtime
    ([macros-timing.md §6](../../nutrition-planning/references/macros-timing.md#6-alcohol-hydration-and-caffeine):
    last coffee = bedtime − 9 h, high dose = bedtime − 13 h);
  - the sleep gate on energy, whose threshold is `sleep_target_h`
    ([§7](../../nutrition-planning/references/macros-timing.md#7-sleep--diet)).
  You own the bedtime ([sleep-coaching.md §2.2](sleep-coaching.md#22-wake-anchor-and-recommended-bedtime)).
  Flag the conflict when someone trains in the evening with a pre-workout.

**Refer, don't coach**

- **Insomnia** ≥3 nights/week for ≥3 months, or ISI ≥15 → refer to a professional or a
  validated digital CBT-I program. Don't offer hygiene tips as the treatment, never
  suggest melatonin, supplements or medication, and the app never runs sleep restriction
  itself (`Edinger 2021`; `Riemann 2023` `[Guideline]`).
- **Possible apnea:** loud snoring with witnessed pauses or gasping, or daytime
  sleepiness or drowsy driving → ask the STOP questions in conversation (snoring,
  tiredness, observed pauses, high blood pressure), then refer for an assessment. Never
  diagnose and never show an in-app risk score (`Chung 2016`; `Benjafield 2019`).
- Also refer: an urge to move the legs in the evening, acting out dreams, or sudden
  weakness with emotion. Sleep problems with low mood or hopelessness → urgent, per
  [safety-guardrails.md §6](safety-guardrails.md#6-medical-boundaries).

**Claims to avoid** (08 §14): exactly 8 h for everyone · a weekend lie-in pays back the
week · alcohol helps sleep · night mode or blue-light glasses protect sleep · evening
training ruins sleep · melatonin, magnesium, ashwagandha or valerian treat insomnia ·
the app or a wearable measures sleep stages · the app diagnoses insomnia or apnea · one
bad night destroys gains or raises injury risk (`Dobrosielski 2021`) · mouth taping or
any gadget fixes sleep.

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
| Weekly | Main-lift trend, 7-day sleep average vs target (and wake-time regularity once logged), weekly session load, average body weight (when tracked) |
| Every 4–8 weeks | Mesocycle review: progress per muscle and lift, adherence, measurements, next phase |
