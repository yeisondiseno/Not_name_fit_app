# Adherence system

Adherence decides outcomes more than diet type. Citations use keys from
[library 07 §15–20](../../../../investigation/07_nutrition_adherence_evidence.md#15-adherence-does-the-diet-type-matter).
Tags: `[Consensus]` `[Meta-analysis]` `[RCT]` `[Heuristic]`.

> **Generalization warning.** Most of this evidence comes from adults with overweight
> or obesity who don't lift. Energy-balance and behavior-change logic transfers to
> lean gym-goers; specific thresholds (e.g. early-loss cut-offs) do not.

## Contents

1. What the evidence says
2. Choose the diet structure
3. Tracking tiers
4. The behavior-change engine
5. Lapse protocol
6. Early warnings and escalation
7. Hunger toolkit
8. Maintenance phase
9. Language

---

## 1. What the evidence says

- **Diet type matters little.**
  - Named diets end up within ~0.5–1.5 kg of each other at 12 months: all ≈6 kg, with ~2 kg regain between months 6 and 12 (`Johnston 2014`; `Gardner 2018`) `[Meta-analysis]`.
  - Weight loss tracks adherence, not diet type (`Dansinger 2005`).
- **Who sticks:**
  - Pooled program adherence is ~60%. Supervision raises it (RR 1.65), and so does social support (RR 1.29) (`Lemstra 2016`).
  - Each counseling session attended was worth ~0.2 kg (`Sacks 2009`).
- **Structure:**
  - Extreme diets had more dropout: 50–53% completion vs 65% for moderate ones (`Dansinger 2005`).
  - Rigid control goes with more disinhibition and binges; flexible control with better outcomes (`Westenhoefer 1999`; `Teixeira 2015`).
  - In trained lifters, flexible and rigid dieting gave equal results (`Conlin 2021`).
- **Matching doesn't help:** letting people choose, or matching by genotype or insulin secretion, did not improve outcomes (`Yancy 2015`; `Gardner 2018`).
- **Apps alone** give ≈ −1.5 kg, fading after ~6 months. Hybrid human-plus-app works best (`Pujia 2025`; `Antoun 2022`).

## 2. Choose the diet structure

Offer two suitable options and let the person choose. Autonomy supports motivation
(`Teixeira 2012`), but never claim that the chosen structure works better (`Yancy 2015`).

| Structure | Good for | Watch-outs | Evidence |
|---|---|---|---|
| **Flexible targets** (protein + energy or portions, any foods, ~80/20) | Default in Studio; people who like data | Logging fatigue | `Westenhoefer 1999`; `Conlin 2021` |
| **Plate and anchors** (GABA plate + protein anchor every meal) | Default in Client mode; no tracking; people at eating-disorder risk | Less precise for lean gain | GABA; `anchors.v1` `[Heuristic]` |
| **Meal templates** (2–3 rotating breakfasts and lunches) | Busy people, those who eat out | Monotony → rotate every 2–4 weeks | `[Heuristic]` |
| **Time-restricted eating, 8–10 h** | People who prefer fewer meals | Requires resistance training + ≥1.6 g/kg protein ([macros-timing.md §4](macros-timing.md#4-meal-frequency-and-fasting-schedules)) | `Ho 2024`; `Lowe 2020` |
| **One meal replacement a day** (shake; kumis + fruit) | Simplifies one hard meal | Works mainly with support around it | `Astbury 2019` |
| **Planned diet breaks** | Long cuts, persistent hunger or fatigue | Expect a water-weight rise | `Peos 2021` |

**Not as defaults:**

- alternate-day fasting (more dropout, `Trepanowski 2017`);
- very-low-carb in lean gain;
- lists of forbidden foods;
- detoxes and cleanses;
- anything below 1,200 kcal/day.

## 3. Tracking tiers

Choose the **minimum effective dose** of tracking. There is no trial evidence for
partial tracking yet (library 07 §17), so lower tiers are `[Heuristic]` and a candidate
lean experiment.

| Tier | What is tracked | Best for | Evidence |
|---|---|---|---|
| **0: Habits** | 3–4 anchors per day (protein each meal, vegetables, water, sleep) + the app's nutrition-adherence check-in | Client mode, eating-disorder risk, maintenance, people who hate tracking | `[Heuristic]`; matches the MVP |
| **1: Protein + weight** | Protein servings per day + morning weight (trend) | Most recomposition users | `Madigan 2015`; `Benn 2016` |
| **2: Full logging** | kcal + protein in an app; short, frequent entries ("repeat yesterday", barcode) | Studio plans, cuts, plateaus, people who like data | `Burke 2011`; `Harvey 2019`; `Patel 2019` |
| **Pause** | 1–2 weeks with habits only | Logging fatigue, after a cut | `Power 2026` ◐ |

**Rules:**

- **Frequent short logs beat long sessions.** Successful people logged in 2.4 vs 1.6 times a day (`Harvey 2019`).
- **Always close the loop with feedback.** Self-monitoring plus goals plus feedback scores 0.42, vs 0.26 without them (`Michie 2009`) `[Meta-analysis]`.
- **Expect decay in months 6–12.** About half of eHealth users become low or declining engagers (`Power 2026` ◐). Plan a lighter tier before burnout, not after.
- **Weighing** daily or weekly works equally well; show the trend, not the daily number. No average psychological harm (`Madigan 2015`; `Benn 2016`).
- **Never track kcal** when there are eating-disorder signals (`Simpson 2017`; `Eikey 2021`). Use Tier 0 and refer.

## 4. The behavior-change engine

Every plan includes these elements (`Samdal 2017`; `Michie 2009`; `Lemstra 2016`):

1. **Specific goals co-set with the person.** Behavior goals ("proteína en 4 comidas, 5 días") beat outcome goals.
2. **A tracking tier** (§3).
3. **Feedback** on progress against goals every 1–2 weeks.
4. **Goal review** at each check-in.
5. **An accountability touchpoint:** the coach check-in, a weekly review, or a training partner.
6. **Autonomy-supportive language:** options plus the reason, no shaming. Motivational interviewing works as a style, not as a guaranteed effect (`Armstrong 2011` vs `Michalopoulou 2022`).
7. **If–then plans** for the 2–3 riskiest situations (`Adriaanse 2011`, d ≈ 0.2–0.5; larger when someone reviews the plan). Format: *"Si [situación], entonces [acción concreta]"*. Colombian examples:
   - "Si el viernes hay asado, entonces lleno medio plato con carne y ensalada primero y me quedo en máximo 2 cervezas."
   - "Si llego tarde sin almorzar, entonces pido corrientazo con doble proteína y un solo almidón."
   - "Si me da antojo de dulce en la noche, entonces me como un yogur con fruta y espero 15 minutos."
8. **Habit framing:** about two months of repetition. Missing a day doesn't reset progress (median 66 days, range 18–254; `Lally 2010`).

## 5. Lapse protocol

Lapses are expected: 2.7–11.8 per week, about +139 kcal per lapse day (`Goldstein 2022`).
The goal is fast recovery, not zero lapses.

1. **Normalize.** No guilt language: "Pasa; lo importante es la próxima comida."
2. **No compensation.** No fasting the next day, no extra cardio "to burn it off", no crash days. Resume the usual plan at the next meal. Recurrent compensation is an eating-disorder red flag ([populations-safety.md §3](populations-safety.md#3-eating-disorder-risk-and-tracking)).
3. **Quick reflection:** what triggered it (hunger, social, stress, sleep, alcohol)? Turn the answer into one if–then plan.
4. **Planning and confidence.** Lower confidence and less food planning predict the next lapse ◐. A short morning planning prompt helps.
5. **Clustered lapses** (≥3 days a week for 2 weeks) mean the structure is too strict. Move energy toward maintenance, add flexible calories, or switch structure. Don't add rules.
6. **Context:** one weekend rarely moves the trend. Compare weekly averages; weight peaks on Sunday or Monday anyway (`Orsama 2014`).

## 6. Early warnings and escalation

- **Engagement drops** (fewer logs, missed check-ins): reduce the burden, move down a tracking tier and reconnect. Never add rules.
- **No progress at week 4** by phase-specific signals ([monitoring-adjustment.md](monitoring-adjustment.md)): plan review covering measurement, adherence and energy, plus more support.
- **Early-loss thresholds** (missing ≥2% in month 1 meant 5.6× the odds of missing 10% at 1 year) apply **only** to people with obesity in a fat-loss phase (`Unick 2014`; `Unick 2015`). For lean recomposition, use waist + strength at weeks 4–6.

## 7. Hunger toolkit

- Protein at every meal (`Wycherley 2012`).
- Volume foods: vegetables, soups, papa cocida, whole fruit (`Holt 1995`).
- Minimally processed foods (`Hall 2019a`).
- Cut liquid calories.
- Sleep ≥7 h (`Tasali 2022`).
- Check the deficit size.
- A diet break if hunger stays high (`Peos 2021`).
- Eating slowly and mindful plating `[Heuristic]`.

## 8. Maintenance phase

- **Every cut ends in a planned maintenance phase.** Raise intake to maintenance over 2–4 weeks `[Heuristic]`.
- **Expect more hunger than before the diet** (~100 kcal/day per kg lost; `Polidori 2016` ⚠ type 2 diabetes sample). Frame it as physiology, not weakness.
- **Keep the habits** of successful maintainers: weekly weighing, high activity, a protein floor, resistance training, regular meals (`Wing 2005`).
- **Regain trigger** `[Heuristic]`: if the trend runs 2–3% above the band for 3–4 weeks, re-tighten anchors and tracking. No crash diet.
- **GLP-1 users:**
  - Resistance training and protein during and after treatment.
  - An explicit plan for discontinuation made with their physician.
  - Never promise that lifestyle will prevent regain (`West 2026`: ~0.8 kg/month after semaglutide or tirzepatide; `Aronne 2024`).
  - Dosing belongs to the physician.

## 9. Language (es / en)

| Avoid | Prefer |
|---|---|
| "Rompiste la dieta" · "you blew your diet" | "Un fin de semana no define tu tendencia; volvemos en la próxima comida" · "One weekend doesn't define your trend; we pick up at the next meal" |
| "Comida prohibida / mala" · "bad food" | "Esto lo dejamos para ocasiones; esto otro te llena más" · "keep this for occasions; this keeps you fuller" |
| "Tienes que compensar" · "make up for it" | "No hace falta compensar; sigue tu plan normal" · "No need to compensate; just carry on with your plan" |
| "Falta de disciplina" · "no discipline" | "Ajustemos el plan para que sea más fácil de cumplir" · "Let's make the plan easier to follow" |
| "Ganaste peso" (after a refeed or creatine) | "Es agua y glucógeno; mira el promedio de la semana" · "That's water and glycogen; look at the weekly average" |
