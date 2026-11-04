# VOC-001 — Voice of customer from Google Play reviews (Spanish)

| Field | Value |
| ----- | ----- |
| **Date** | 2026-11-03 |
| **Owner** | Agent 24 — Lean Strategist (desk research; corroborating signal only) |
| **Why** | The founder can only survey their own network (EXP-001 recruitment miss, [`survey-v1-readout.md`](survey-v1-readout.md)). This adds the voice of strangers at no recruitment cost |
| **Question** | Do Spanish-speaking people who train describe **recovery/fatigue** as a pain or a job they hire apps for, compared with **consistency/motivation** and **time**? Do wearable users act on readiness scores? |
| **Status** | **Desk data. It never makes a canvas box `[evidenced]`** ([`lean-canvas.md`](lean-canvas.md) legend). It cannot open or close any gate |

---

## 1. Method

| Item | Value |
| ---- | ----- |
| Source | Google Play public reviews, `lang=es`, `country=co`, fetched 2026-11-03 with `google-play-scraper`. Per app: 600 newest + 300 most relevant, de-duplicated. **Usernames and avatars dropped at fetch** |
| Apps: training (11) | Hevy, Gym WP, Ejercicios en el Gimnasio, Symmetry, FitAI (Rutina de gimnasio), GYMDONE, Nike Training Club, Freeletics, Strava, Planfit, BodBot: 6,881 reviews |
| Apps: wearable (4) | Zepp (Amazfit), Mi Fitness (Xiaomi), Samsung Health, Garmin Connect: 2,998 reviews |
| Analyzed | 9,879 reviews. Theme coding uses reviews ≥ 60 characters: 4,186 training, 1,807 wearable |
| Coding frame | Fixed **before** any review was read (2026-11-03 21:12 −05). Themes match survey P11 (recovery, consistency, time, guidance, results, nutrition, injury/pain, coach cost) plus tracking. A mention counts only when the author talks about **their own** training life; pure app-quality text (bugs, sync, price of the app) is excluded |
| Procedure | Accent-insensitive keyword shortlist per theme, then manual coding: **every** shortlisted review for recovery (97) and time (53); a random sample (seed 20261103) for consistency (100 of 330) and guidance (40 of 157). Shortlist count × measured precision = estimate |
| Pre-registered reading rule | Within training apps: consistency + time ≥ 2× recovery → corroborates the survey direction (A-002 against, A-019 for). Recovery ≥ consistency → contradicts the survey; flag to Agent 26. Wearable apps are reported separately, because the app category itself invites recovery talk |

---

## 2. Result: training apps

| Theme | Shortlisted | Manual coding | Estimated true mentions |
| ----- | ----------- | ------------- | ----------------------- |
| **Consistency / motivation** | 330 | 71 / 100 sampled are true (95% CI 61–79%) | **≈ 234** (≈ 200–260) |
| Guidance (what to do, plan, progression) | 157 | 20 / 40 sampled are plan-type; another 11 are exercise-technique guidance | ≈ 80 (≈ 55–100) |
| **Recovery / fatigue** | 97 | 38 true (all coded) | **38** |
| **Time / schedule** | 53 | 24 true (all coded) | **24** |
| Tracking · results · nutrition · injury · coach cost | 440 · 191 · 119 · 100 · 15 | Not validated | — |

**Reading-rule outcome:** consistency + time ≈ 258 vs. recovery 38, which is **≈ 6.8×** (≈ 6.0× using the
lower bound). That is above the 2× line, so this **corroborates the survey direction**. Two independent
sources (16 people from the founder's network, and about 7,000 strangers' reviews) now point the same way.
Neither one is decision-grade.

### 2.1 What "recovery" means to these users (38 mentions)

| Kind | Count | Where | Valence |
| ---- | ----- | ----- | ------- |
| **Per-muscle fatigue / recovery map** ("which muscles are rested today") | 25 | Gym WP 16, FitAI 7, Ejercicios en el Gimnasio 1, Planfit 1 | Hired job / delight |
| Plan adapts load to reported fatigue or soreness | 9 | BodBot 7, Freeletics 2 | Hired job (1 complaint that it did not adapt) |
| Recovery or mobility content for rest days | 2 | Freeletics | Want |
| Other pains: overtraining from a repetitive plan; rest days the user does not understand | 2 | FitAI, NTC | Pain |

In these reviews recovery is almost never a pain the user brings to the app (3 of 38). It is a **feature
they value inside a plan**, mostly as "what can I train today". Representative quotes:

- "Lo que más rescato es la parte de recuperación; en ella puedes entrenar los músculos más descansados."
- "Me encanta el gráfico de fatiga muscular, pues la recuperación es fundamental para la hipertrofia."
- "Me pone muchos días de descanso, sinceramente no entiendo en qué se basa… mis niveles de agotamiento son 'normales' a mi parecer."

A separate cluster of **8 Nike Training Club reviews** complains that plan updates swap workouts for
rest days. They describe it as a defect, not as care.

### 2.2 Consistency and time, in their words

- "Como alguien que ha saltado de app en app sin encontrar constancia…"
- "Me ayuda a mantener mi disciplina y me motiva a realizar ejercicio, sin importar qué tan cansada termine de mi trabajo."
- "La constancia es problema de uno… pero de igual manera cuesta hacerse el tiempo."
- "Debería ser más flexible para gente como yo que no tenemos horarios o patrones de trabajo 'normales'."

Most consistency mentions (≈ 60% of the true ones in the sample) are the job "the app motivates me / helps
me keep the habit". About 30% are the belief "results depend on being consistent". Fewer than 10% are an
explicit pain. "Me motiva" is also a common review cliché, so read the size of this theme with care.

---

## 3. Result: wearable apps (readiness sub-frame)

| Mentions of recovery time, Body Battery, readiness, training load or status | Count (of 2,998) |
| -------------------------------------------------------------------------- | ---------------- |
| Values seeing it | 7 |
| Wants the watch's metric shown in the phone app | 6 |
| Disputes its accuracy | 2 |
| Does not understand it | 1 |
| **Acts on it to decide training** | **1** |
| **Total** | **17 (0.6%)** |

Another 7 reviews dispute adjacent metrics (PAI, stress): "Nunca guiarse por los PAI para un entrenamiento."
Samsung Health's energy score gets **zero** mentions. The single review describing action on a readiness
metric says: "…el tiempo de recuperación que tengo que tener, una vez no le hice caso y me dio fatiga."

**Reading:** readiness scores have very low salience in what wearable users write about. That fits
A-004 (wearables don't solve the problem), but it is also a warning about demand: almost nobody is
asking for a better readiness score.

---

## 4. What this adds beyond the survey

1. **Corroboration (A-002 against, A-019 for).** Strangers talk about consistency and time about 6–7× more
   than about recovery.
2. **Existing alternatives are stronger than the canvas says.** Apps already offered in Spanish on the
   Colombian store, such as Gym WP (10M+ installs) and FitAI (5M+), ship per-muscle recovery maps that
   users praise, and BodBot and Freeletics already adapt load to reported fatigue. "Recovery-aware training in Spanish" is not
   empty space.
3. **Recovery works as a feature, not as the product.** The valued job is "which muscles can I train
   today, inside my plan", not a standalone daily readiness number. This fits the v2 direction (guided
   plan with band adjustments, A-014) better than the original recovery-index wedge.
4. **A rest recommendation without a reason reads as a bug.** This supports the "and why" in the UVP
   and should shape the wording of yellow/red messages in the concierge pilot (A-007).
5. **Language (A-008), mixed signal.** Several reviews of global apps complain that audio is in English,
   but the most praised recovery features come from apps already offered in Spanish.

## 5. Limits

- Reviewers are not the segment. Anyone writing in Spanish on the Colombian store counts: many beginners,
  home training, other countries, no age or frequency filter.
- What an app offers shapes what its reviewers write about (feature priming). The training-app comparison
  reduces this but does not remove it.
- One coder (Agent 24), no inter-rater check. Keyword recall is unknown; precision is measured.
- Raw data and scripts were kept in the session scratchpad, outside the repo, and are not versioned.
  Re-running the method gives a new snapshot, not the same rows.
