# Evidence Library: Sleep Hygiene, Sleep Recovery & Sleep Improvement

**Project:** Not_name_fit_app
**Date:** November 23, 2026
**Scope:** Peer-reviewed evidence and clinical guidelines on how much sleep adults need, what sleep does for the outcomes this app tracks (muscle, strength, body composition, appetite, mood), how sleep debt builds and how it is repaid (recovery sleep, naps, extension), which sleep-hygiene habits have evidence behind them, what works when hygiene is not enough (CBT-I), supplements, how to measure sleep (questionnaires, diaries, wearables, phones), red flags that need referral, and what all of this means for the app.
**Companion to:** [05_natural_training_evidence.md](05_natural_training_evidence.md) §10 (recovery, sleep and stress) and [06_physiotherapy_rehab_recovery_evidence.md](06_physiotherapy_rehab_recovery_evidence.md). Entries already listed there (`Nedeltcheva 2010`, `Lamon 2021`, `Leproult 2011`, `Knowles 2018`, `Trommelen 2016`, `Parr 2014`, `Walsh 2021`, `Gao 2019`, `Dobrosielski 2021`) are cited by key and only expanded where this library adds detail. Builds on [04_fatigue_monitoring_research.md](04_fatigue_monitoring_research.md).
**Supersedes:** `investigation/03_sleep_hygiene_research.md`, which exists only on the unmerged `feat/sleep` branch, has no citations, and is the "missing reference" flagged in `lean/lean-canvas.md`. Its feature ideas (bedtime from wake time, alarms, night mode, sunlight check-in) are re-checked against the evidence in §13.
**Used by:** the `training-planning` skill (`references/recovery-autoregulation.md` §4), the `training-coach` and `nutrition-coach` agents, the recovery engine's sleep factor (`rulesets/recovery_ruleset.json`), and any future Sleep-module work. This document proposes changes. It does not make them.

---

## 1. How this library was built

- Every scientific entry was resolved against **PubMed E-utilities** on 2026-11-23. Titles, years, journals and DOIs match the index records. Numbers come from the indexed abstracts. Read the full text before quoting a figure in product copy.
- Web searches (November 2026) were used to find what is new since 2023: the 2023 European Insomnia Guideline, the 2023 NSF sleep-regularity consensus, the 2023 and 2025 Gardiner meta-analyses on caffeine and alcohol, the 2024 UK Biobank analyses of sleep regularity and light exposure, the 2025 wearable evening-exercise study, the 2025 mouth-taping review, recent wearable validation studies, and INVIMA alerts on melatonin sold in Colombia.
- Links: `pmc.ncbi.nlm.nih.gov` = free full text; `doi.org` = publisher page (may be paywalled). Colombian regulatory and registry entries that rely on non-indexed sources are marked **[Secondary]**.
- Tags: `[Guideline]` `[Consensus]` `[Meta-analysis]` `[RCT]` `[Cohort]` (observational) `[Lab]` (controlled laboratory study, usually small) `[Heuristic]` (a rule derived for the app, not tested as such).
- **Limitations:**
  - Most mechanistic sleep-loss studies are small laboratory studies in young men under extreme restriction (4–5 h, or a night without sleep). Real-life users mostly lose 30–90 min a night.
  - Most "sleep hygiene" advice was never tested habit by habit (`Irish 2015`).
  - Light, screen and regularity findings are largely observational (UK Biobank), so they show association, not cause.
  - Supplement trials are small, short and often industry-funded.
  - Almost no trials recruit Colombian or Latin American adults.

---

## 2. Key takeaways

1. **Adults need ≥7 h, regularly.** Seven hours a night is the floor in every adult consensus (`Watson 2015` · `Hirshkowitz 2015`). The American Heart Association now counts sleep as one of eight cardiovascular-health metrics (`Lloyd-Jones 2022`). For athletes, need is individual (`Walsh 2021`).
2. **Regularity matters about as much as duration.** A consistent sleep schedule predicted mortality more strongly than duration did (`Windred 2024b`). The NSF consensus calls regularity important for health, safety and performance (`Sletten 2023`).
3. **Short sleep works against body-composition goals.** It raises energy intake by ~385 kcal/day (`Al Khatib 2017`). In a deficit, it shifts weight loss away from fat, even with only ~1 h less on 5 nights a week (`Nedeltcheva 2010` · `Wang 2018`). It lowers muscle protein synthesis (`Lamon 2021` · `Saner 2020`). Adding ~1.2 h of sleep cut intake by ~270 kcal/day in real life (`Tasali 2022`).
4. **Performance suffers most when you wake early or stay awake long.** Sleep loss cuts exercise performance by ~7.6% on average, losing ~0.4% per hour awake. Morning sessions were largely unaffected (`Craven 2022`).
5. **Sleep debt is repaid slowly and incompletely.** One night of recovery sleep is not enough after several short nights (`Banks 2010` · `Belenky 2003`). A 1-hour debt took ~4 days to repay (`Kitamura 2016`). Weekend catch-up did not prevent the metabolic damage (`Depner 2019`). Naps (20–90 min, early afternoon) and planned sleep extension are the best-supported recovery tools (`Lastella 2021` · `Cunha 2023`).
6. **Sleep-hygiene education alone is weak.** It helps a little, much less than CBT-I (`Chung 2018`). The AASM advises against using it as the only treatment for insomnia (`Edinger 2021`). Its value is as a package and as prevention, not as treatment.
7. **Strong individual levers:**
   - **Caffeine:** ~45 min less sleep on average. Coffee ≥ ~9 h before bed, pre-workout ≥ ~13 h (`Gardiner 2023`).
   - **Alcohol:** disrupts REM sleep from ~2 drinks and lowers overnight recovery measured by heart-rate variability (HRV) in a dose-dependent way (`Gardiner 2025` · `Pietilä 2018`).
   - **Evening light and screens:** suppress and delay melatonin (`Gooley 2011` · `Chang 2015`).
   - **Daylight exposure:** more daylight is linked with better sleep and mood (`Burns 2021`).
8. **Exercise improves sleep, and evening training is fine for most people.** Regular exercise, including resistance training, improves sleep quality (`Kline 2021` · `Kovacevic 2018`). Evening exercise does not harm sleep in good sleepers (`Stutz 2019` · `Frimpong 2021`). Very hard sessions ending <4 h before sleep were linked to worse sleep in wearable data (`Leota 2025`).
9. **CBT-I is first-line for chronic insomnia, and digital CBT-I works.** It has strong recommendations from the AASM, ACP and European guidelines (`Edinger 2021` · `Qaseem 2016` · `Riemann 2023`). Digital CBT-I is effective, and the gap versus in-person delivery stays inside the non-inferiority margin (`Soh 2020`). Even a brief nurse-delivered sleep-restriction therapy beat sleep hygiene (`Kyle 2023`).
10. **Supplements play a minor role.**
    - **Melatonin:** small effects for general insomnia (~7 min faster sleep onset; `Ferracioli-Oda 2013`), and guidelines advise against it for insomnia (`Sateia 2017` · `Riemann 2023`). It is effective for jet lag (`Herxheimer 2002`). Label content is unreliable (`Erland 2017` · `Cohen 2023`). In Colombia, INVIMA treats unregistered melatonin sold as a supplement as illegal.
    - **Magnesium, ashwagandha and valerian:** low-quality or inconsistent evidence.
11. **Consumer wearables measure how long you sleep, not your sleep stages.** Sleep-vs-wake sensitivity is ≥93–95%. Wake detection and stage scoring are weak (`Chinoy 2021` · `Robbins 2024` · `Schyvens 2025`). Phone-only apps are unreliable (`Fino 2020`). Over-tracking can cause sleep anxiety ("orthosomnia", `Baron 2017`).
12. **Screen and refer.**
    - **Sleep apnea** affects ~1 billion adults worldwide, and most cases are undiagnosed (`Benjafield 2019`).
    - **Insomnia symptoms** affect about a third of adults (`Ohayon 2002`).
    - **When to refer:** loud snoring with witnessed pauses or daytime sleepiness, or insomnia ≥3 nights/week for ≥3 months. The app educates and refers. It does not diagnose.

---

## 3. Practical consensus (rules the coach and features can build on)

| Situation | Evidence-based default | Key sources |
|---|---|---|
| Sleep target | ≥7 h on a regular basis (7–9 h for adults; up to ~10 h for some athletes or during sleep debt). Use the person's own need, not a fixed 8 h | `Watson 2015` · `Hirshkowitz 2015` · `Walsh 2021` |
| "Good quality" sleep, in numbers | Falls asleep in ≤30 min, ≤1 awakening of >5 min, ≤20 min awake after sleep onset, sleep efficiency ≥85% | `Ohayon 2017` |
| Schedule | Same wake time every day (±30–60 min `[Heuristic]`). Regularity predicts outcomes independently of duration. If the week was short, weekend catch-up is better than nothing, but it does not fully repair | `Sletten 2023` · `Windred 2024b` · `Depner 2019` |
| One short night | Train. Prefer a morning session or trim volume if the recovery band is yellow. Performance loss grows with hours awake (~0.4%/h) and with early waking | `Craven 2022` · `recovery-autoregulation.md` §4 |
| Several short nights (sleep debt) | Do not expect one long night to fix it. Add 1–2 h of sleep opportunity for several nights, plus a 20–90 min nap between ~13:00 and 16:00 when possible (allow ~30 min to shake off grogginess before training). Hold volume, and avoid aggressive deficits | `Banks 2010` · `Kitamura 2016` · `Lastella 2021` · `Nedeltcheva 2010` |
| Before a hard week or event | "Bank" sleep: extend sleep for several nights beforehand | `Rupp 2009` · `Mah 2011` |
| Caffeine | Coffee (~100 mg) ≥ ~9 h before bed. Pre-workout (~200+ mg) ≥ ~13 h. 400 mg even 6 h before bed disrupts sleep. Sensitivity varies | `Gardiner 2023` · `Drake 2013` · `Clark 2017` |
| Alcohol | Not a sleep aid. REM disruption from ~2 standard drinks. HRV-based overnight recovery falls 9–39% with low-to-high doses | `Gardiner 2025` · `Pietilä 2018` · `Ebrahim 2013` |
| Light | Bright days (outdoors when possible; ≥250 lux melanopic EDI indoors). ≤10 lux in the ~3 h before bed. ≤1 lux while sleeping | `Brown 2022` · `Burns 2021` · `Windred 2024a` |
| Phone at night | Stop using it, rather than relying on a filter. Night Shift alone did not change sleep. Blue-light glasses: effect on sleep is indeterminate | `Duraccio 2021` · `Singh 2023` · `Exelmans 2016` |
| Training time | Any time suits good sleepers. If sleep is a problem, end high-strain sessions ≥4 h before sleep | `Stutz 2019` · `Frimpong 2021` · `Leota 2025` |
| Evening routine | Warm shower/bath (40–42.5 °C, ≥10 min) 1–2 h before bed. Write a 5-min to-do list for tomorrow. Music or mindfulness if helpful | `Haghayegh 2019` · `Scullin 2018` · `Jespersen 2022` · `Rusch 2019` |
| Bedroom | Dark, quiet, cool-to-comfortable, bedding suited to the climate. Treat noise as a real problem (masking, earplugs) | `Okamoto-Mizuno 2012` · `Basner 2018` |
| Food | No food is a proven sleep aid. Very large or late meals are a common complaint `[Heuristic]`. A protein snack before bed is fine for muscle goals | `St-Onge 2016` · `Binks 2020` · `Snijders 2015` |
| Insomnia ≥3 nights/week for ≥3 months | Refer and point to CBT-I (in person or digital). Do not offer hygiene tips as the treatment. Do not suggest melatonin or medication | `Edinger 2021` · `Riemann 2023` · `Sateia 2017` |
| Snoring plus pauses or daytime sleepiness | Screen (STOP-Bang, Epworth) and refer for an apnea assessment. Exercise lowers apnea severity, but it is not a substitute for assessment | `Chung 2016` · `Johns 1991` · `Iftikhar 2014` |
| Wearable data | Use duration and timing. Ignore stage percentages and "sleep scores" as decision inputs. Watch for orthosomnia | `Chinoy 2021` · `Robbins 2024` · `Baron 2017` |

---

## 4. How much sleep, and what counts as "good sleep"

- **Watson 2015** `[Consensus]` (AASM/SRS): adults should regularly sleep ≥7 h per night. Less is associated with weight gain, diabetes, hypertension, heart disease, depression, impaired immunity, more pain, worse performance and more accidents. More than 9 h may be appropriate for young adults, people recovering from sleep debt and people who are ill. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4513271/)
- **Hirshkowitz 2015** `[Consensus]` (National Sleep Foundation): 7–9 h recommended for adults aged 18–64, and 7–8 h for adults ≥65. [doi](https://doi.org/10.1016/j.sleh.2015.10.004)
- **Ohayon 2017** `[Consensus]` (NSF sleep-quality indicators): good quality in healthy adults means sleep latency ≤30 min, ≤1 awakening of >5 min, wake after sleep onset ≤20 min and sleep efficiency ≥85%. [doi](https://doi.org/10.1016/j.sleh.2016.11.006)
- **Lloyd-Jones 2022** `[Consensus]` (AHA "Life's Essential 8"): sleep health was added as the eighth cardiovascular-health metric, with 7–9 h as optimal for adults. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10503546/)
- **Cappuccio 2010** `[Meta-analysis]` (prospective cohorts): short sleep RR 1.12 and long sleep RR 1.30 for all-cause death. Long sleep is probably a marker of illness, not a cause. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC2864873/)
- **Walsh 2021** `[Consensus]` (athletes): "a one-size-fits-all approach (eg, 7–9 hours/night) is unlikely ideal". Individualize from perceived sleep need, and screen and educate. Ships a practitioner "sleep toolbox". [doi](https://doi.org/10.1136/bjsports-2020-102025)

---

## 5. What sleep does for the outcomes this app tracks

### 5.1 Muscle and strength

- **Lamon 2021** `[Lab]`: one night without sleep reduced muscle protein synthesis by 18% (see 05 §10). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7785053/)
- **Saner 2020** `[RCT]`: 5 nights of 4 h in bed lowered myofibrillar protein synthesis. Doing high-intensity interval exercise during the restriction kept it at control levels. Training partly protects muscle during short-sleep periods. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7217042/)
- **Dattilo 2011** (hypothesis paper): sleep debt creates a catabolic hormonal environment (cortisol up, testosterone and IGF-1 down) that may impair muscle recovery. Mechanistic, not outcome data. [doi](https://doi.org/10.1016/j.mehy.2011.04.017)
- **Chennaoui 2021** (review): reviews how sleep loss affects muscle repair and how sleep extension may help recovery from exercise-induced muscle damage. Human outcome data are limited. [doi](https://doi.org/10.1016/j.jsams.2021.05.007)
- `Leproult 2011` (testosterone −10–15% after a week of 5 h) and `Knowles 2018` (strength) — see 05 §10.

### 5.2 Exercise performance

- **Craven 2022** `[Meta-analysis]` (69 studies, 227 outcomes, 89% male): sleep loss cut performance by 7.56% on average (95% CI −11.9 to −3.1), across anaerobic, strength, endurance and skill tasks. Negative effects were consistent only after total deprivation or **late restriction** (waking early). Performance fell ~0.4% per hour awake before exercise. Afternoon and evening tasks were consistently impaired, morning tasks largely not. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9584849/)
- **Fullagar 2015** (review): sleep loss impairs submaximal and prolonged exercise more reliably than single maximal efforts. Perceived effort and mood worsen. [doi](https://doi.org/10.1007/s40279-014-0260-0)
- **Vitale 2019** · **Charest 2022** (reviews): sleep loss hurts reaction time, accuracy, submaximal strength, endurance, decision-making and injury recovery. Sleep extension improves several of these. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6988893/) · [doi](https://doi.org/10.1016/j.jsmc.2022.03.006)

### 5.3 Body composition, appetite and metabolism

- **Al Khatib 2017** `[Meta-analysis]` (11 studies, n = 172): partial sleep deprivation raised energy intake by **385 kcal/day** (95% CI 252–517), mostly as more fat and less protein, with no change in energy expenditure. [doi](https://doi.org/10.1038/ejcn.2016.201)
- **Spiegel 2004** `[Lab]` (12 young men): two nights of 4 h lowered leptin 18% and raised ghrelin 28%, hunger 24% and appetite for carbohydrate-dense foods 33–45%. [doi](https://doi.org/10.7326/0003-4819-141-11-200412070-00008)
- **Tasali 2022** `[RCT]` (80 adults with overweight, real-life setting): sleep-hygiene counselling extended sleep by ~1.2 h/night and **reduced energy intake by 270 kcal/day** versus control, with weight loss. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8822469/)
- **Wang 2018** `[RCT]` (8-week calorie restriction): sleeping ~1 h less on 5 nights a week (−169 min/week, with catch-up on the other 2) gave the same weight loss but a **smaller fraction lost as fat**. Catch-up sleep did not fully reverse the effect. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8591680/)
- `Nedeltcheva 2010` — 5.5 h vs 8.5 h in a deficit: ~55% less fat lost, ~60% more fat-free mass lost (05 §10).
- **Cappuccio 2008** `[Meta-analysis]`: short sleep was associated with obesity in children and adults (observational). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC2398753/)

### 5.4 Immunity, mood and injury

- **Prather 2015** `[Cohort]` (experimental virus exposure, actigraphy): people sleeping <6 h were ~4× more likely to develop a cold than those sleeping >7 h. Sleeping 6–7 h carried no significant extra risk. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4531403/)
- **Scott 2021** `[Meta-analysis]` (65 RCTs, n = 8,608): interventions that improved sleep improved mental health, including depression (g = −0.63), anxiety (−0.51), rumination (−0.49) and stress (−0.42), with a dose-response. This supports sleep as a cause, not just a symptom. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8651630/)
- **Injury:** `Gao 2019` (adolescents, OR 1.58) vs `Dobrosielski 2021` (adults: poor sleep not an established *independent* risk factor). See 06. The app should not claim that a bad night raises injury risk.

---

## 6. Sleep debt and sleep recovery

### 6.1 How debt builds

- **Van Dongen 2003** `[Lab]`: 14 days of 6 h/night produced cognitive deficits comparable to 1–2 nights of total sleep deprivation, while people rated themselves only slightly sleepy. Chronic short sleepers underestimate their impairment. [doi](https://doi.org/10.1093/sleep/26.2.117)
- **Belenky 2003** `[Lab]`: after a week at 3, 5 or 7 h in bed, 3 recovery nights of 8 h did **not** restore performance in the 5-h and 7-h groups. The brain adapts to restriction, and the adaptation delays recovery. [doi](https://doi.org/10.1046/j.1365-2869.2003.00337.x)

### 6.2 How debt is repaid

- **Banks 2010** `[Lab]`: after 5 nights of 4 h, a single recovery night of up to 10 h in bed (~9 h asleep) did not fully restore vigilance, sleepiness or fatigue. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC2910531/)
- **Kitamura 2016** `[Lab]`: optimal sleep duration varies between people. **A potential sleep debt of just 1 h took 4 days of extended sleep to repay.** Repaying it improved glucose metabolism and hormonal markers. The rebound in sleep on the first free night is a simple self-check of debt. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5075948/)
- **Depner 2019** `[RCT]`: during weekend recovery, people slept only ~1.1 h more than baseline. Weekend catch-up did **not** prevent after-dinner overeating, weight gain or a 9–27% fall in insulin sensitivity when short sleep resumed. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC12798825/)
- **Åkerstedt 2019** `[Cohort]` (43,880 adults, 13 years): in people under 65, consistently sleeping ≤5 h was associated with higher mortality (HR 1.65). Short weekday sleep with longer weekend sleep did not show that excess risk. Observational. It fits with `Sletten 2023`: catch-up "may be beneficial", but regularity is better. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7003477/)
- **Rupp 2009** `[Lab]`: a week of extended sleep (10 h in bed) **before** restriction reduced the impairment and sped up recovery afterwards. This is the basis for "sleep banking" before demanding weeks. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC2647785/)

### 6.3 Naps

- **Lastella 2021** (systematic review, 37 studies in athletes): naps benefit physical and cognitive performance, mood and night-time sleep without harming night sleep. Practical window: **20–90 min, between 13:00 and 16:00**, with ~30 min to clear sleep inertia before training. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8238550/)
- **Souabni 2021** (systematic review): naps improved short-term physical performance, endurance, reaction time and attention. Longer nap opportunities (~90 min) gave the largest gains and least fatigue. [doi](https://doi.org/10.1007/s40279-021-01482-1)
- **Dutheil 2021** `[Meta-analysis]` (11 studies): an afternoon nap (mean ~55 min) improved cognitive performance (ES 0.18), especially alertness (0.29), for up to ~2 h. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8507757/)
- **Faraut 2015** `[Lab]`: after a 2-h night, two 30-min naps normalized the rise in IL-6 and norepinephrine that sleep restriction caused. [doi](https://doi.org/10.1210/jc.2014-2566)

### 6.4 Sleep extension

- **Mah 2011** `[Lab]` (basketball players, 5–7 weeks): sleep extension (+111 min/night) gave faster sprints, ~9% better shooting, faster reaction times, better mood and less sleepiness. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3119836/)
- **Bonnar 2018** (systematic review): of the sleep interventions tested in athletes, sleep extension had the most beneficial effects. [doi](https://doi.org/10.1007/s40279-017-0832-x)
- **Silva 2021** (systematic review, athletes): extending sleep by 26–106 min may improve some performance measures. The evidence is tentative (very low to moderate quality). [doi](https://doi.org/10.1016/j.sleep.2020.11.028)
- **Cunha 2023** (systematic review, 25 studies): **sleep extension and naps were the most effective** interventions for sleep and performance. Mindfulness and light manipulation were promising. Sleep hygiene, removing devices at night and cold-water immersion showed no effect, but only a few studies tested them. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10354314/)

---

## 7. Sleep hygiene: what the evidence says about each habit

### 7.1 Sleep hygiene as a package

- **Irish 2015** (review): epidemiological and lab data generally support individual hygiene recommendations, but most were never directly tested in the general population. Recommendations should be made more specific (how much caffeine, how close to bed). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4400203/)
- **Chung 2018** `[Meta-analysis]` (insomnia): sleep-hygiene education (SHE) gave small-to-medium pre-post improvements. It was significantly less effective than CBT-I: ~8 percentage points less gain in sleep efficiency and ~2 PSQI points. Only subjective outcomes improved. [doi](https://doi.org/10.1093/fampra/cmx122)
- **Edinger 2021** `[Guideline]` (AASM): "We suggest that clinicians **not** use sleep hygiene as a single-component therapy" for chronic insomnia (conditional). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7853203/)
- **Implication:** hygiene tips suit prevention and people who sleep too little by choice. For insomnia they are a component, not a cure. In trials, SHE is usually the *control* arm (`Espie 2019` · `Kyle 2023`).

### 7.2 Regularity and timing

- **Sletten 2023** `[Consensus]` (NSF, 63 publications): consistent sleep onset and offset timing is important for health, safety and performance. When weekday sleep is insufficient, weekend catch-up sleep may be beneficial. [doi](https://doi.org/10.1016/j.sleh.2023.07.016)
- **Windred 2024b** `[Cohort]` (60,977 UK Biobank adults, accelerometry): higher sleep regularity was associated with 20–48% lower all-cause mortality. Regularity was a stronger predictor than duration. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10782501/)
- **Roenneberg 2012** `[Cohort]`: "social jetlag" (the gap between workday and free-day sleep timing) was associated with higher BMI. [doi](https://doi.org/10.1016/j.cub.2012.03.038)
- **Facer-Childs 2019** `[RCT]` (night owls, 3 weeks): a package of earlier fixed sleep and wake times, more morning light and regular meal times advanced sleep timing by ~2 h without shortening sleep. They also improved depression and stress scores, morning reaction time and grip strength. [doi](https://doi.org/10.1016/j.sleep.2019.05.001)
- **Facer-Childs 2018** `[Lab]`: chronotype changes the time of day of peak physical and cognitive performance. Evening types perform worst early in the morning. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6200828/)

### 7.3 Light

- **Brown 2022** `[Consensus]` (international lighting recommendations, melanopic EDI): during the day, **≥250 lux** melanopic EDI at eye level. In the evening, starting ≥3 h before bed, **≤10 lux**. In the sleep environment, **≤1 lux**. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8929548/)
- **Gooley 2011** `[Lab]`: ordinary room light (<200 lux) before bedtime delayed melatonin onset in 99% of individuals and shortened melatonin duration by ~90 min. Room light during the usual sleep hours suppressed melatonin by >50% in 85% of trials. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3047226/)
- **Chang 2015** `[Lab]`: reading on a light-emitting e-reader before bed, versus a printed book, delayed sleep onset, suppressed melatonin, delayed the circadian clock and reduced next-morning alertness. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4313820/)
- **Burns 2021** `[Cohort]` (>400,000 UK Biobank adults): median 2.5 h/day outdoors. Each extra hour of daylight was associated with fewer insomnia symptoms (OR 0.94–0.97), easier waking (OR 1.46–1.49), less tiredness, earlier chronotype and better mood. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8892387/)
- **Windred 2024a** `[Cohort]` (88,905 adults, wrist light sensors): brighter days predicted lower and brighter nights higher all-cause mortality, in a graded way. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11513964/)
- **van Maanen 2016** `[Meta-analysis]` (53 studies): bright-light therapy helps sleep problems, mainly circadian rhythm disorders (g = 0.41) and insomnia (g = 0.47). Effects are small to medium. [doi](https://doi.org/10.1016/j.smrv.2015.08.009)
- **Blume 2019** (review): explains how light timing shifts the clock (morning advances, evening delays) and affects alertness and mood. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6751071/)
- **Colombia note** `[Heuristic]`: near the equator, day length barely changes across the year. Morning outdoor light is available year-round, so a "get daylight early" habit is practical for every user.

### 7.4 Screens, phones and bedtime procrastination

- **Exelmans 2016** `[Cohort]` (adults): sending or receiving messages or calls after lights out predicted worse PSQI (longer sleep latency, lower efficiency), later rise times, more insomnia symptoms and more fatigue. [doi](https://doi.org/10.1016/j.socscimed.2015.11.037)
- **Brautsch 2023** (systematic review, ages 16–25): phone, computer, internet and social-media use were associated with shorter and poorer sleep. TV, game console and tablet use were not. Observational. [doi](https://doi.org/10.1016/j.smrv.2022.101742)
- **Duraccio 2021** `[RCT]`: iPhone Night Shift made **no difference** to sleep. In people sleeping ~7 h+, *not using the phone* gave the best sleep. [doi](https://doi.org/10.1016/j.sleh.2021.03.005)
- **Singh 2023** `[Meta-analysis]` (Cochrane, 17 RCTs): the effect of blue-light-filtering lenses on sleep quality is **indeterminate**. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10436683/)
- **Kroese 2014** `[Cohort]` (2,431 Dutch adults): many people regularly go to bed later than intended without an external reason. This "bedtime procrastination" links poor self-regulation to insufficient sleep. It is a behavioural target an app can address with reminders and if–then plans. [doi](https://doi.org/10.1177/1359105314540014)

### 7.5 Caffeine

- **Gardiner 2023** `[Meta-analysis]` (24 studies): caffeine reduced total sleep time by **45 min** and sleep efficiency by 7%, increased sleep latency by 9 min and wake after sleep onset by 12 min, and reduced deep sleep by ~11 min. To avoid losing sleep, **coffee (107 mg) should be drunk ≥8.8 h before bed and a standard pre-workout (217.5 mg) ≥13.2 h before bed**. [doi](https://doi.org/10.1016/j.smrv.2023.101764)
- **Drake 2013** `[RCT]`: 400 mg taken at bedtime, 3 h or 6 h before bed all disrupted sleep. This is the origin of the "no caffeine within 6 h" rule, which `Gardiner 2023` shows is too short for larger doses. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3805807/)
- **Clark 2017** (systematic review): caffeine prolongs sleep latency, shortens sleep and worsens perceived quality. Sensitivity varies by person and by adenosine-related genetics. [doi](https://doi.org/10.1016/j.smrv.2016.01.006)
- **Cross-reference:** caffeine as a performance aid is 3–6 mg/kg (`Guest 2021`, 05 §9). For people who train in the evening, the performance dose and sleep protection conflict. `nutrition-coach` owns the dosing advice.

### 7.6 Alcohol

- **Gardiner 2025** `[Meta-analysis]` (27 studies): alcohol delays the onset and reduces the amount of REM sleep. REM disruption starts at a **low dose (≤0.50 g/kg, ~2 standard drinks)** and worsens with dose. Faster sleep onset appears only at **high doses (≥0.85 g/kg, ~5 drinks)**. [doi](https://doi.org/10.1016/j.smrv.2024.102030)
- **Ebrahim 2013** (review): alcohol increases deep sleep in the first half of the night and fragments the second half. [doi](https://doi.org/10.1111/acer.12006)
- **Pietilä 2018** `[Cohort]` (Finnish employees, HRV): alcohol dose-dependently raised sympathetic and lowered parasympathetic activity during sleep. HRV-based "recovery" fell by 9.3, 24.0 and 39.2 percentage units after low, moderate and high intake. Being physically active did not protect. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5878366/)
- `Parr 2014` — alcohol after training lowered muscle protein synthesis by 24–37% (05 §10).

### 7.7 Exercise, and when to train

- **Kline 2021** (umbrella review for the US physical-activity guidelines): **strong evidence** that both single bouts and regular physical activity improve sleep. Moderate evidence that activity improves sleep in adults with insomnia or obstructive sleep apnea. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8338757/)
- **Kredlow 2015** `[Meta-analysis]` (66 studies): regular exercise has small benefits for total sleep time and efficiency, small-to-medium benefits for sleep latency and moderate benefits for sleep quality. [doi](https://doi.org/10.1007/s10865-015-9617-6)
- **Kovacevic 2018** (systematic review, 13 RCTs): **chronic resistance training improves all aspects of sleep, most of all sleep quality**. Acute effects are inconsistent. [doi](https://doi.org/10.1016/j.smrv.2017.07.002)
- **Banno 2018** `[Meta-analysis]`: exercise improved sleep quality without notable adverse effects. It did not improve sleep efficiency. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6045928/)
- **Stutz 2019** `[Meta-analysis]` (23 studies): evening exercise did **not** harm sleep and slightly increased deep sleep. The exception is vigorous exercise ending **≤1 h** before bed, which may impair sleep onset, total sleep and efficiency. [doi](https://doi.org/10.1007/s40279-018-1015-0)
- **Frimpong 2021** `[Meta-analysis]` (15 studies, good sleepers): high-intensity exercise **2–4 h before bed does not disrupt** sleep. Ending it 0.5–4 h before bed slightly reduced REM (−2.3%). Regular evening high-intensity training did not disrupt sleep. [doi](https://doi.org/10.1016/j.smrv.2021.101535)
- **Leota 2025** `[Cohort]` (14,689 wearable users, 4 million nights): later and higher-strain exercise was associated with later sleep onset, shorter sleep, higher overnight heart rate and lower HRV. **Bouts ending ≥4 h before sleep onset were not associated with any change**, whatever the strain. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC12000559/)
- **Iftikhar 2014** `[Meta-analysis]`: exercise training reduced obstructive sleep apnea severity by ~6 events/h (AHI) with minimal weight change, and improved daytime sleepiness and sleep efficiency. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4216726/)
- **Reconciling the evidence** `[Heuristic]`: lab trials in good sleepers say evening training is fine. Real-world wearable data say very hard late sessions cost some sleep. For people with sleep complaints, move hard sessions earlier or finish them ≥4 h before bed. Do not tell everyone to avoid evening training.

### 7.8 Food, meal timing and pre-sleep protein

- **St-Onge 2016** · **Binks 2020** (reviews): some dietary patterns and foods (milk, fatty fish, tart cherry, kiwifruit) have preliminary links to better sleep. Studies are few, small and short. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5015038/) · [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7230229/)
- **Afaghi 2007** `[Lab]`: a high-glycaemic carbohydrate meal 4 h before bed shortened sleep latency (9 vs 17.5 min) compared with a low-GI meal. The same meal 1 h before bed had a smaller effect. [doi](https://doi.org/10.1093/ajcn/85.2.426)
- **Howatson 2012** `[RCT]` (small): tart cherry juice concentrate raised melatonin and increased time in bed, total sleep and sleep efficiency. [doi](https://doi.org/10.1007/s00394-011-0263-7)
- **Lin 2011** (uncontrolled, n = 24): two kiwifruits 1 h before bed for 4 weeks were followed by better sleep onset, duration and efficiency. There was no control group. [PubMed](https://pubmed.ncbi.nlm.nih.gov/21669584/)
- **Doherty 2019** (review, athletes): energy availability, carbohydrate, protein and timing interact with sleep. Avoid going to bed very hungry or very full `[Heuristic]`. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6520871/)
- **Snijders 2015** `[RCT]` (12 weeks of resistance training): a casein-based protein drink before sleep gave greater strength and quadriceps-size gains than placebo. Total daily protein was not matched, so the timing effect is not isolated. See `Trommelen 2016` (05). [doi](https://doi.org/10.3945/jn.114.208371)
- **Implication:** no food is a proven sleep treatment. A pre-sleep protein snack is compatible with sleep and with muscle goals. `nutrition-coach` owns specific foods and Colombian anchors.

### 7.9 Bedroom environment and gadgets

- **Okamoto-Mizuno 2012** (review): heat and humidity increase wakefulness and reduce deep and REM sleep. Bedding and clothing determine the microclimate. Cold mainly stresses the heart's autonomic response. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3427038/)
- **Haghayegh 2019** `[Meta-analysis]` (17 studies): a warm shower or bath at **40–42.5 °C, 1–2 h before bed, for as little as 10 min** shortened sleep latency and improved efficiency and self-rated quality. It works by accelerating the evening fall in core temperature. [doi](https://doi.org/10.1016/j.smrv.2019.04.008)
- **Basner 2018** (systematic review for the WHO): each 10 dB increase in night-time road, rail or aircraft noise roughly doubled to tripled the odds of being "highly sleep-disturbed" (OR 1.9–3.1) when people were asked about noise. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5877064/)
- **Ekholm 2020** `[RCT]` (psychiatric outpatients with insomnia): weighted chain blankets reduced insomnia severity with a large effect (d = 1.90) versus light blankets. The result does not generalize to healthy users. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7970589/)
- **Rotenberg 2025** (systematic review, 10 studies, 213 patients): mouth taping showed minor benefit in two studies of mild apnea and **potential asphyxiation risk** with nasal obstruction. The evidence does not support the social-media trend. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC12094774/)

### 7.10 The pre-sleep mind

- **Scullin 2018** `[RCT]` (polysomnography, n = 57): writing a specific **to-do list for the next days for 5 min** before bed led to faster sleep onset than writing about completed tasks. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5758411/)
- **Rusch 2019** `[Meta-analysis]` (18 RCTs): mindfulness meditation improved sleep quality versus non-specific controls (ES 0.33, rising to 0.54 at follow-up). It was not better than evidence-based sleep treatments. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6557693/)
- **Jespersen 2022** `[Meta-analysis]` (Cochrane, 13 studies): listening to music for 25–60 min a day improved PSQI by ~2.8 points (moderate certainty). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9400393/)
- Life stress also slows muscular recovery (`Stults-Kolehmainen 2012`, 05 §10). Sleep and stress should be read together in the check-in.

---

## 8. When hygiene is not enough: insomnia and CBT-I

**Definition used by guidelines:** difficulty falling or staying asleep, or waking too early, with daytime impairment, despite adequate opportunity, ≥3 nights/week for ≥3 months (chronic insomnia disorder).

- **Qaseem 2016** `[Guideline]` (American College of Physicians): CBT-I as the **initial treatment** for chronic insomnia in all adults (strong recommendation). [doi](https://doi.org/10.7326/M15-2175)
- **Edinger 2021** `[Guideline]` (AASM, GRADE):
  - **Strong:** multicomponent CBT-I.
  - **Conditional:** brief behavioural therapy for insomnia (BBTI), stimulus control, sleep restriction therapy and relaxation therapy, each as single components.
  - **Conditional against:** sleep hygiene alone.
  [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7853203/)
- **Riemann 2023** `[Guideline]` (European Insomnia Guideline):
  - **First-line treatment:** CBT-I for adults of any age, including people with comorbidities, **in person or digitally** (grade A).
  - **Drugs:** only if CBT-I is insufficient.
  - **Not recommended:** antihistamines, antipsychotics, fast-release melatonin, ramelteon and herbal products (grade A).
  - **Adjuncts:** light therapy and exercise (grade B).
  - **Assessment:** actigraphy is not for routine use (grade C).
  [doi](https://doi.org/10.1111/jsr.14035)
- **Trauer 2015** `[Meta-analysis]`: CBT-I is effective for chronic insomnia, with clinically meaningful effect sizes. [doi](https://doi.org/10.7326/M14-2841)
- **van Straten 2018** `[Meta-analysis]` (87 RCTs): CBT-I effects were insomnia severity g = 0.98, sleep efficiency 0.71, PSQI 0.65, wake after sleep onset 0.63 and sleep latency 0.57, but total sleep time only 0.16. CBT-I improves sleep quality and continuity more than duration. ≥4 face-to-face sessions worked best. [doi](https://doi.org/10.1016/j.smrv.2017.02.001)
- **Zachariae 2016** `[Meta-analysis]` (11 RCTs, internet CBT-I): effects comparable to face-to-face CBT-I and maintained at 4–48 weeks. [doi](https://doi.org/10.1016/j.smrv.2015.10.004)
- **Soh 2020** `[Meta-analysis]` (33 RCTs, >9,000 participants, digital CBT-I): Insomnia Severity Index (ISI) −5.0 points versus control, still −3.5 at 1 year. Face-to-face was 3.1 points better, which is within the 4-point non-inferiority margin. [doi](https://doi.org/10.1016/j.sleep.2020.08.020)
- **Espie 2019** `[RCT]` (n = 1,711, digital CBT-I vs sleep-hygiene education): digital CBT-I improved functional health, well-being and sleep-related quality of life. Better insomnia explained 45–84% of these effects. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6583463/)
- **Buysse 2011** `[RCT]` (brief behavioural treatment, 4 sessions, older adults): 67% vs 25% responded; number needed to treat 2.4. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3101289/)
- **Kyle 2023** `[RCT]` (Lancet, HABIT, n = 642, primary care): brief nurse-delivered **sleep restriction therapy** versus sleep hygiene gave ISI −3.05 at 6 months (d = −0.74). It was cost-effective. [doi](https://doi.org/10.1016/S0140-6736(23)00683-9)
- **McCurry 2016** `[RCT]` (peri/postmenopausal women): telephone CBT-I reduced ISI by 9.9 points vs 4.7 for the control. 70% were in the no-insomnia range at 8 weeks. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4935624/)
- **Sweetman 2019** `[RCT]`: in sleep apnea with comorbid insomnia, CBT-I before starting CPAP increased CPAP use by 61 min/night. [doi](https://doi.org/10.1093/sleep/zsz178)
- **App boundary:** CBT-I techniques, especially sleep restriction, temporarily reduce sleep and can cause sleepiness. They are contraindicated or need supervision in bipolar disorder, epilepsy, untreated sleep apnea and safety-critical jobs. The app should **educate about CBT-I and refer**: to a professional or a validated digital CBT-I program. It should not run sleep restriction itself. This matches the *teleorientación* boundary described in 06 (`Resolución 1644 de 2026`).

---

## 9. Supplements and medication

| Product | Evidence | Verdict for the app |
|---|---|---|
| **Melatonin** | General insomnia: sleep latency −7 min, total sleep +8 min (`Ferracioli-Oda 2013`). Best evidence is for sleep onset and delayed sleep phase (`Auld 2017`). AASM suggests **not** using it for insomnia (`Sateia 2017`). Europe: fast-release melatonin not recommended; prolonged-release only for ≥55 y, ≤3 months (`Riemann 2023`). **Jet lag:** 0.5–5 mg near target bedtime at the destination, ≥5 time zones, NNT 2 (`Herxheimer 2002`) | Never recommend it. It is a medication in Colombia (see below). Mention the jet-lag evidence only to say "ask a doctor" |
| Melatonin quality | Content −83% to +478% of label, and 26% contained serotonin (`Erland 2017`). Gummies held 74–347% of the labelled dose (`Cohen 2023`). **Colombia:** melatonin products carry an INVIMA *medicamento* registration. INVIMA has issued alerts (2023, 2024, February 2026) declaring melatonin sold as a "suplemento dietario" without registration illegal **[Secondary]** | Flag the product-quality risk if asked |
| Magnesium | Older adults: sleep latency −17 min (3 RCTs, n = 151, low/very low quality) (`Mah 2021`) | Low priority. Possibly useful only with low dietary intake |
| Ashwagandha | Small effect (SMD −0.59, 5 RCTs, n = 400), larger in insomnia at ≥600 mg/day for ≥8 weeks. Safety data limited (`Cheah 2021`). Liver-injury case reports exist | Do not recommend |
| Valerian | Inconsistent trials. Review authors positive, but quality control is poor (`Shinjyo 2020`). AASM and European guidelines advise against it | Do not recommend |
| L-theanine, glycine | Single small RCTs (`Hidese 2019` · `Bannai 2012`) | Insufficient evidence |
| Tart cherry, kiwifruit | Small or uncontrolled studies (`Howatson 2012` · `Lin 2011`) | Fine as food. Not a treatment |
| Sedative-hypnotics | Older adults: +25 min sleep, but cognitive adverse events 4.8× and daytime fatigue 3.8× more common (`Glass 2005`) | Out of scope. Never discuss doses |

Sources: [Ferracioli-Oda PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3656905/) · [Auld doi](https://doi.org/10.1016/j.smrv.2016.06.005) · [Sateia PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5263087/) · [Herxheimer doi](https://doi.org/10.1002/14651858.CD001520) · [Erland PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5263083/) · [Cohen PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10130950/) · [INVIMA alert Feb 2026](https://www.invima.gov.co/alertas-sanitarias/melatonin-10mg) · [Mah PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8053283/) · [Cheah PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8462692/) · [Shinjyo PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7585905/) · [Hidese PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6836118/) · [Bannai PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3328957/) · [Glass PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC1285093/)

---

## 10. Measuring sleep

### 10.1 Questionnaires and diaries (validated, free or low-cost)

| Tool | Measures | Cut-off | Source |
|---|---|---|---|
| Pittsburgh Sleep Quality Index (PSQI) | Sleep quality over 1 month (0–21) | >5 = poor sleeper | `Buysse 1989` [doi](https://doi.org/10.1016/0165-1781(89)90047-4) |
| Insomnia Severity Index (ISI) | Insomnia severity over 2 weeks (0–28) | 8–14 subthreshold · 15–21 moderate · 22–28 severe | `Bastien 2001` [doi](https://doi.org/10.1016/s1389-9457(00)00065-4) |
| Consensus Sleep Diary | Nightly bed and wake times, latency, awakenings, quality | Standard format for self-monitoring and CBT-I | `Carney 2012` [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3250369/) |
| Epworth Sleepiness Scale | Daytime sleepiness (0–24) | >10 = excessive sleepiness | `Johns 1991` [doi](https://doi.org/10.1093/sleep/14.6.540) |
| STOP-Bang | Apnea risk (snoring, tiredness, observed pauses, blood pressure, BMI >35, age >50, neck, male sex) | ≥3 intermediate · ≥5 high risk | `Chung 2016` [doi](https://doi.org/10.1378/chest.15-0903) |
| Athlete Sleep Behavior Questionnaire | Maladaptive sleep habits in athletes | Behaviour targets for education | `Driller 2018` [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5916575/) |

- **Halson 2019** (review): sleep monitoring in athletes should combine subjective tools with objective ones where available. Feedback without a behaviour-change plan has little value. [doi](https://doi.org/10.1007/s40279-019-01119-4)
- The app's daily log (hours plus quality 1–5) is a minimal sleep diary. Subjective measures track training response well (04 §3.3).

### 10.2 Wearables and phones

- **de Zambotti 2019** (review): consumer devices are useful for sleep timing and duration in healthy people, but they are not diagnostic and their algorithms change without validation. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6579636/)
- **Chinoy 2021** `[Lab]` (7 devices vs polysomnography): sleep detection sensitivity was ≥0.93 for all devices, but wake detection (specificity) was only 0.18–0.54. Stage estimates were inconsistent, and devices did worse on disrupted nights. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8120339/)
- **Robbins 2024** `[Lab]` (Oura Gen3, Fitbit Sense 2, Apple Watch 8, n = 35): sleep vs wake sensitivity ≥95%, stage sensitivity 50–86%. The Apple Watch underestimated deep sleep by 43 min, and Fitbit by 15 min. All three were close to polysomnography for total sleep duration. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11511193/)
- **Schyvens 2025** `[Lab]` (6 wrist devices, including WHOOP 4.0): >90% sleep sensitivity, 29–52% wake specificity, and only fair-to-moderate stage agreement (κ 0.21–0.53). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC12038347/)
- **Fino 2020** `[Lab]` (4 smartphone apps vs polysomnography): microphone and accelerometer apps were **not reliable** for sleep-wake detection. [doi](https://doi.org/10.1111/jsr.12935)
- **Baron 2017** (case series): "orthosomnia" is a perfectionist pursuit of ideal tracker data that can worsen insomnia. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5263088/)

---

## 11. Sleep disorders, red flags and populations

- **Benjafield 2019**: an estimated 936 million adults aged 30–69 have obstructive sleep apnea (AHI ≥5), and 425 million have moderate-to-severe apnea. Most are undiagnosed. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7007763/)
- **Ohayon 2002** (review): about a third of adults report insomnia symptoms and ~6% meet diagnostic criteria. Persistent insomnia predicts new depressive episodes. [doi](https://doi.org/10.1053/smrv.2002.0186)
- **Colombia:**
  - Ministry of Health records list **363,204 people diagnosed with sleep apnea in 2017–2021**. These are diagnoses, not population prevalence, which points to under-diagnosis (*Iatreia* 2024) **[Secondary]**. [Iatreia](https://revistas.udea.edu.co/index.php/iatreia/article/download/351336/20818013?inline=1)
  - One patient's apnea severity differed between Bogotá (2,640 m), Bucaramanga and Santa Marta (`Ruiz 2016`, case report). Altitude changes sleep-breathing results, which matters for users in Bogotá. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6104543/)
  - No recent population-based study of insomnia prevalence in Colombia was found (see §15).
- **Women:** the luteal phase brings poorer subjective sleep, a blunted temperature rhythm and less REM. Women with PCOS should be screened for sleep-disordered breathing (`Baker 2018`). Menopausal insomnia responds well to CBT-I (`McCurry 2016`). [doi](https://doi.org/10.1016/j.jsmc.2018.04.002)
- **Travel:** **Janse van Rensburg 2021** `[Consensus]` provides pre-flight, in-flight and post-flight "toolboxes" for travel fatigue and jet lag (light timing, sleep scheduling). The evidence is limited. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8279034/)
- **Red flags that need referral, not coaching** `[Heuristic, from guidelines above]`:
  - Loud habitual snoring with witnessed pauses, gasping or choking.
  - Excessive daytime sleepiness (Epworth >10) or drowsy driving.
  - Insomnia ≥3 nights/week for ≥3 months, or ISI ≥15.
  - An irresistible urge to move the legs in the evening.
  - Acting out dreams, or sudden muscle weakness with emotion.
  - Sleep problems alongside low mood, hopelessness or suicidal thoughts. This is urgent and should follow the existing safety guardrails.

---

## 12. Athletes and people who train

- `Walsh 2021`: athlete sleep is threatened by training timing, travel, competition, stress and caffeine. Recommends education, screening and individualized targets, and endorses naps and sleep extension.
- `Bonnar 2018` · `Cunha 2023` · `Silva 2021`: sleep extension and naps have the most evidence among sleep interventions for performance.
- `Kovacevic 2018`: resistance training itself improves sleep. The app's core activity is also a sleep intervention.
- `Craven 2022`: after a short night, morning sessions are least affected.
- `Saner 2020`: training during a short-sleep week partly protects muscle protein synthesis. Skipping training is not the default response to poor sleep.

---

## 13. Implications for the app (proposals, nothing implemented)

The current engine (`rulesets/recovery_ruleset.json` v1.1.0) gives sleep 35% of the recovery index. That score blends duration against `target_sleep_hours` (default 7.0, weight 0.6) with subjective quality on a 1–5 scale (weight 0.4), and applies the full penalty at a 3-h deficit. Sleep is required for high confidence.

| # | Finding | Current state | Proposal | Type |
|---|---|---|---|---|
| 1 | ≥7 h, individual need (`Watson 2015` · `Walsh 2021`) | Default target 7.0 h, editable | Keep. Let users raise it (up to ~9 h). Never lower it below 7 without a reason | Copy / profile |
| 2 | Regularity predicts outcomes independently of duration (`Windred 2024b` · `Sletten 2023`) | The log stores hours only, not bed and wake times | Log bedtime and wake time (hours can be derived from them). This enables a weekly regularity indicator and a "social jetlag" readout. Display-only first; any change to the index needs a ruleset version bump and parity fixtures (TRD §6) | Feature + future ruleset |
| 3 | Debt repays slowly (`Kitamura 2016` · `Banks 2010` · `Depner 2019`) | Each day is scored in isolation | Show a rolling 7-day sleep balance against target. Coach copy: "a long Saturday does not cancel the week" | Display rule + copy |
| 4 | One short night: train, prefer morning, ~0.4%/h awake (`Craven 2022` · `Saner 2020`) | `recovery-autoregulation.md` §4 says "train, trimmed if yellow" | Add the morning-session preference and the "training protects muscle" rationale | Skill reference |
| 5 | Naps 20–90 min, 13–16 h, 30 min before training (`Lastella 2021`) | Not covered | Add the nap rule to coach content for short-sleep days | Skill reference |
| 6 | Caffeine cut-offs (`Gardiner 2023`) | Hygiene line says "less caffeine late in the day" | Make it specific: coffee ≥ ~9 h, pre-workout ≥ ~13 h before bed. Flag the conflict for people who train in the evening and take pre-workout. Hand off to `nutrition-coach` | Skill references (both coaches) |
| 7 | Alcohol: REM from ~2 drinks, recovery HRV down (`Gardiner 2025` · `Pietilä 2018`) | Alcohol after training is listed as harmful (`Parr 2014`) | Add the sleep angle with dose numbers | Skill reference |
| 8 | Evening training is fine for most people, hard sessions ≥4 h before sleep if sleep is a problem (`Stutz 2019` · `Leota 2025`) | Not covered | Add a nuanced rule: no blanket ban. Suggest moving the session only when sleep complaints coexist | Skill reference |
| 9 | Morning and daytime light (`Burns 2021` · `Brown 2022`) | `feat/sleep` plans a "sunlight today?" check-in | Supported (association-level evidence). Ask about *morning* outdoor light specifically. Keep it display-only | Feature (feat/sleep) |
| 10 | Night Shift / warm filters do not help, not using the phone does (`Duraccio 2021` · `Singh 2023`) | `feat/sleep` plans a warm-colour in-app night mode | Re-scope: the goal is a **wind-down reminder that gets people off the phone**, not a warmer theme. A dim theme is harmless, but do not claim it protects sleep | Feature (feat/sleep) |
| 11 | Bedtime from desired wake time plus a fixed schedule (`Sletten 2023` · `Facer-Childs 2019`) | `feat/sleep` plans a bedtime recommendation and alarms | Supported. Anchor on a fixed **wake** time every day, weekends included. Add a wind-down reminder ~30–60 min before bed to address bedtime procrastination (`Kroese 2014`) | Feature (feat/sleep) |
| 12 | Phone-only sleep detection is unreliable (`Fino 2020`) | `feat/sleep` keeps manual entry as default and Health Connect optional | Agree. If wearable data arrive, import duration and timing only, never stages. Avoid a gamified "sleep score" (`Baron 2017`) | Feature constraint |
| 13 | Insomnia needs CBT-I, not tips (`Edinger 2021` · `Riemann 2023`) | Coach refers if insomnia "persists" | Define "persists" as ≥3 nights/week for ≥3 months, or an optional ISI ≥15. Refer to a professional or a validated digital CBT-I program. The app never runs sleep restriction itself | Skill reference + safety |
| 14 | Apnea is common and under-diagnosed, more so at altitude (`Benjafield 2019` · *Iatreia* 2024) | Coach refers on "loud snoring with daytime sleepiness" | Add the STOP-Bang items as triage questions inside coach conversations. Do not use them as an in-app diagnostic score | Safety copy |
| 15 | Short sleep raises intake by ~385 kcal and shifts deficit losses toward lean mass (`Al Khatib 2017` · `Wang 2018`) | Covered qualitatively | `nutrition-coach`: when the 7-day sleep average is below target, prefer a smaller deficit and frame sleep as a weight-loss lever (`Tasali 2022`) | Nutrition skill reference |
| 16 | Supplements: melatonin is a regulated medication, the rest weak (`Sateia 2017` · INVIMA) | Supplements covered by `nutrition-coach` | Add a sleep-supplement row: never recommend melatonin, and warn about unregistered products | Nutrition skill reference |

---

## 14. Claims the app must not make

- That everyone needs exactly 8 hours (`Hirshkowitz 2015`: 7–9 h, with individual variation).
- That a weekend lie-in "pays back" the week (`Depner 2019` · `Kitamura 2016`).
- That alcohol helps you sleep (`Gardiner 2025`).
- That a night mode, warm filter or blue-light glasses protect sleep (`Duraccio 2021` · `Singh 2023`).
- That evening training ruins sleep (`Stutz 2019` · `Frimpong 2021`).
- That melatonin, magnesium, ashwagandha or valerian treat insomnia, or any dose advice (`Sateia 2017` · `Riemann 2023`).
- That the app or a wearable measures sleep stages or "deep sleep" accurately (`Robbins 2024` · `Schyvens 2025`).
- That the app diagnoses insomnia or sleep apnea (06 §13: *teleorientación* scope).
- That one bad night destroys gains or raises injury risk. Lab effects come from extreme restriction, and adult injury data do not support it (`Dobrosielski 2021`).
- That mouth taping, or any single gadget, improves sleep (`Rotenberg 2025`).

---

## 15. Gaps and open questions

- No recent population-based prevalence data for insomnia or short sleep in Colombian adults was found. The figure of "~59% of Colombians sleep badly" circulating in the press comes from a medical association quoted in a newspaper, not a published study. Do not use it.
- No trial tests sleep extension or regularity coaching in recreational lifters doing recomposition (the app's core user).
- The effect of altitude (Bogotá, Medellín) on sleep quality in healthy people who train is not well characterized.
- Whether adding regularity to the recovery index improves its predictive value is untested. It should be validated against the app's own outcome data before any ruleset change.
- Digital CBT-I programs validated in Spanish for Latin America need a separate review before the app links to any of them.
