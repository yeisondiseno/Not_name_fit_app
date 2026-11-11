# Evidence Library: Sports Nutrition, Diet Adherence & Body Recomposition for Natural Lifters

**Project:** Not_name_fit_app
**Date:** November 6, 2026
**Scope:** Peer-reviewed evidence for drug-free adults who lift, on energy balance, macronutrients, nutrient timing, food quality, alcohol, supplements, sleep × diet, dietary adherence and behavior change, progress monitoring, special populations, safety, and the Colombian food context.
**Used by:** the `nutrition-planning` skill ([.claude/skills/nutrition-planning/SKILL.md](../.claude/skills/nutrition-planning/SKILL.md)) and the `nutrition-coach` agent, which always works paired with `training-coach`. Rules cite this file by key (e.g. `Refalo 2025`).
**Companion library:** [05_natural_training_evidence.md](05_natural_training_evidence.md). Keys marked **→05** are already listed there with their link and are not repeated here.
**Source material:** four desk-research passes (2026-11-06). Their raw notes and the Spanish synthesis report were removed on 2026-11-07 once distilled: **this library is the canonical, verified version** (the notes carried the attribution errors listed in §1). New evidence enters only through §29.

---

## 1. How this library was built

- Four parallel desk-research passes on 2026-11-06: (1) energy and macronutrients, (2) timing, food quality and supplements, (3) adherence and behavior change, (4) implementation, monitoring, populations and Colombia.
- Every new entry was resolved against **PubMed E-utilities** or **Crossref** on 2026-11-06 (title, year and journal match), unless it carries a marker:
  - `◐` the numbers come from an abstract or a secondary summary, not the full text. Check before quoting exact figures in user-facing copy.
  - `⚠` contested, misattributed in secondary sources, or not verified. Read the note before using it.
  - `[vendor]` commercial or practitioner source, used only to describe a method, never as evidence of effect.
- **Attribution fixes made during verification** (the raw research notes had the wrong attribution):
  - PMID 25788405 is **Weijs 2016**, not "Verreijen 2015".
  - PMID 26627218 is **Dulloo 2015**, not "Müller 2015".
  - The +1.14 kg creatine lean-mass figure is **Desai 2024** (JSCR). PMID 37432300 is **Burke 2023** (→05).
  - The self-weighing safety meta-analysis is **Benn 2016** (PMC4917920).
  - **Trommelen 2023** (→05) studied *recreationally active* young men, not trained ones.
- **Limitations:**
  - Adherence evidence comes mostly from adults with overweight or obesity who do not lift, and often mostly women. Transfer to lean gym-goers is an extrapolation.
  - Protein-in-deficit and rate-of-loss evidence comes mostly from young (18–50), non-obese, mostly male lifters.
  - Few trials last more than 12 weeks. Body-composition methods have errors close to the effects being measured.

---

## 2. Key takeaways

1. **Hierarchy for recomposition:**
   1. Progressive resistance training.
   2. Energy from maintenance to a modest deficit.
   3. Enough total protein.
   4. Sleep of 7 h or more.
   5. Adherence sustained for months.

   Timing, meal count, carb-to-fat split, fasting schedule and most supplements are second order (`Aragon 2017`, `Aragon 2026` →05).
2. **Deficits blunt lean-mass gain but not strength** (ES −0.57; `Murphy 2022` →05). Larger deficits cost more fat-free mass (`Refalo 2025`).
3. **Protein:**
   - At maintenance or in a surplus, the benefit plateaus at ~1.6 g/kg (CI up to 2.2) (`Morton 2018` →05).
   - In a deficit the dose-response is linear. The average break-even point (no fat-free-mass loss) is ~1.9 g/kg body weight (≈2.5 g/kg FFM), and 1.9–3.2 g/kg applies when the risk of losing lean mass is high (`Refalo 2025`, exploratory).
4. **Adherence beats diet type.**
   - Named diets end up within ~0.5–1.5 kg of each other at 12 months (`Johnston 2014`, `Gardner 2018`).
   - Supervision (RR 1.65) and social support (RR 1.29) raise adherence (`Lemstra 2016`).
   - Self-monitoring combined with goals and feedback works best (0.42 vs 0.26; `Michie 2009`).
5. **Lapses are normal:** 2.7–11.8 per week, about +140 kcal per lapse day (`Goldstein 2022`). Habits take a median of 66 days, and a missed day does not reset them (`Lally 2010`). Design for recovery, not perfection.
6. **Early response predicts outcome:** missing ≥2% loss in month 1 means 5.6× the odds of missing 10% at 1 year (`Unick 2014`). These samples were people with obesity or type 2 diabetes, so the thresholds do not transfer to lean users.
7. **Measurement:** an intermediate lifter's expected lean-mass change over 8–12 weeks is within DXA and BIA error. Judge progress by smoothed weight, waist and strength together (`Dallman 2024`, `Tinsley 2021` →05).
8. **Food quality** acts through spontaneous intake: ultra-processed diets added ~508 kcal/day (`Hall 2019a`), and minimally processed diets lost about twice as much weight (`Dicken 2025`).
9. **Short sleep in a deficit** shifts the loss from fat toward fat-free mass (`Nedeltcheva 2010` →05; `Wang 2018`).
10. **Colombia:** adults eat ~67 g/day of protein (`Herrán 2022`), so the typical gap for a lifter is +50–80 g/day. Lentils, eggs, beans and chicken are the cheapest protein sources (own estimate ⚠, §24).

---

## 3. Practical consensus (numbers the skill builds on)

| Variable | Evidence-based default | Key sources | Evidence |
|---|---|---|---|
| Recomposition energy | Maintenance to small deficit (~5–15% below maintenance); avoid > ~500 kcal/day if lean gain is a goal | Murphy 2022 · Refalo 2025 · Barakat 2020 | MA (500-kcal cut-off contested) |
| Fat-loss rate | 0.5–1% BW/week; lean or advanced toward 0.5–0.7% | Helms 2014a · Garthe 2011 | Narrative review + RCT |
| Lean-gain rate | Novice to intermediate 0.25–0.5% BW/week; advanced 0.1–0.25% | Iraki 2019 · Trexler 2026 · Helms 2023 | Narrative review + RCT |
| Protein, maintenance or surplus | ≥1.6 g/kg/day (up to 2.2) | Morton 2018 · Nunes 2022 · Jäger 2017 | MA + position stand |
| Protein, deficit (non-obese, trained) | ≥1.9 g/kg BW (≈2.5 g/kg FFM); 1.9–3.2 g/kg if high risk | Refalo 2025 · Aragon 2026 · Helms 2014b | MA (exploratory) + position stand |
| Protein per meal | ~0.4 g/kg (0.25–0.55) across 3–5 meals; large doses are not wasted | Schoenfeld & Aragon 2018 · Trommelen 2023 | Acute studies, extrapolated |
| Protein, older adults | ≥1.0–1.2 g/kg/day (1.2–1.6 if training); ~0.4 g/kg or 25–30 g per meal | Bauer 2013 · Deutz 2014 · Moore 2015 · Nunes 2022 | Guideline + pooled analysis |
| Protein, obesity | Dose on reference, goal weight or FFM, not total weight | Weijs 2016 · Aragon 2026 | Exploratory + heuristic |
| Carbohydrate | ≥3 g/kg/day; 4–5 g/kg when muscle gain is the priority; endurance sport 6–12 | Trexler 2026 · Henselmans 2022 · Thomas 2016 | Narrative review + SR + consensus |
| Fat | 0.5–1.5 g/kg/day; ≥ ~20% of energy (never < 15%) | Trexler 2026 · Helms 2014a · Whittaker 2021 | Narrative review + MA |
| Energy availability floor | Keep > 30 kcal/kg FFM/day (~45 to maintain); 30 is debated | Mountjoy 2023 · Jeppesen 2025 | Consensus |
| Hard floor in this project | ≥1,200 kcal/day; no loss > ~1% BW/week | training-planning guardrails · Aragon 2026 | Product rule |
| Supplements with solid evidence | Creatine 3–5 g/day; caffeine 3–6 mg/kg; protein powder as food | Kreider 2017 · Desai 2024 · Guest 2021 | MA + position stand |
| Adherence engine | Goals + easy self-monitoring + feedback + accountability + autonomy-supportive tone | Michie 2009 · Samdal 2017 · Lemstra 2016 | MA / meta-regression |

---

## 4. Position stands and guidelines

- **Jäger 2017** →05 (ISSN protein) — 1.4–2.0 g/kg/day for most exercisers. 2.3–3.1 g/kg/day may be needed in hypocaloric periods; ⚠ the stand states this per kg body weight, while its source (`Helms 2014b`) states it per kg FFM. More than 3.0 g/kg may aid fat loss in trained people. Per meal: 0.25 g/kg or 20–40 g, with 700–3,000 mg leucine.
- **Aragon 2017** →05 (ISSN diets and body composition) — Many diet archetypes, from low-fat to ketogenic, work similarly once energy and protein are matched. Intermittent restriction has no significant advantage.
- **Aragon 2026** →05 (ISSN diets for body-weight reduction) — The current umbrella stand. Protein 1.2–1.6 (general), 1.6–2.2 (with resistance training) or 1.9–3.2 g/kg (lean, trained, in deficit). Ketogenic diets lose more FFM. VLED/LED have no long-term advantage.
- **Kerksick 2017** →05 (ISSN nutrient timing) — 20–40 g of high-quality protein from immediately to 2 h post-exercise, but the daily total decides.
- **Thomas 2016** →05 (ACSM/AND/DC) — Carbohydrate tiers: ~3–5 g/kg (low or skill-based), 5–7 (~1 h/day moderate), 6–10 (endurance 1–3 h/day), 8–12 (>4–5 h/day). ◐ These numbers were read via secondary sources in this pass.
- **Maughan 2018** →05 (IOC supplements) and **AIS Supplement Framework** →05 — Only a small group of supplements has good evidence. Contamination risk is real; prefer third-party-tested products.
- **Mountjoy 2023** →05 (IOC REDs) — Low energy availability is a spectrum from adaptable to problematic. ~45 kcal/kg FFM/day supports normal function and ≤30 is linked to health effects. The universal 30 cut-off is debated, and harm has been seen across ~9–25 kcal/kg FFM. The consensus introduces the IOC REDs CAT2 assessment tool.
- **KDIGO 2024** — Chronic kidney disease (CKD) stages G3–G5: ~0.8 g/kg/day protein, and avoid >1.3 g/kg/day when progression is a risk. ◐ Read via secondary summaries; verify in the guideline text. [doi](https://doi.org/10.1016/j.kint.2023.10.018)
- **Bauer 2013** (PROT-AGE) — Healthy adults over 65: 1.0–1.2 g/kg/day, more if active, 1.2–1.5 with illness. ~25–30 g protein per meal with ~2.5–2.8 g leucine. [doi](https://doi.org/10.1016/j.jamda.2013.05.021)
- **Deutz 2014** (ESPEN expert group) — ≥1.0–1.2 g/kg/day in healthy older adults, 1.2–1.5 if malnourished or at risk, plus exercise including resistance training. [doi](https://doi.org/10.1016/j.clnu.2014.04.007)
- **ADA 2025** (Standards of Care) ◐ — Treats obesity as a chronic disease and recommends screening for malnutrition in people on weight-loss treatment. [ADA](https://diabetes.org/newsroom/press-releases/american-diabetes-association-releases-standards-care-diabetes-2025)
- **GABA Colombia** (ICBF/FAO; technical document 2015) — "Plato saludable de la familia colombiana":
  - dairy and eggs daily;
  - legumes (fríjol, lenteja, arveja, garbanzo) at least twice a week;
  - fruit and vegetables at every meal;
  - fewer packaged products, sugary drinks and salt;
  - ≥30 min of physical activity per day.

  No gram targets are given. [FAO](https://www.fao.org/nutrition/education/dietary-guidelines/regions/colombia/en/) · [ICBF](https://www.icbf.gov.co/guias-alimentarias-basadas-en-alimentos-para-la-poblacion-colombiana-mayor-de-2-anos-0)

---

## 5. Recomposition: who can do it and how fast

- **Barakat 2020** →05 — Recomposition is documented in trained lifters, not only in novices or people with more body fat. Training status, program and starting composition modulate it.
- **Trexler 2026** — "Fat-free mass accretion: limits, targets and best practices" (Strength Cond J). Findings:
  - Natural men gain ~**1.4 kg FFM in 12 weeks** (IQR 1–2 kg). That figure comes mostly from less-trained people in neutral or positive energy balance.
  - Practical FFMI ceiling ≈ 28.5.
  - Women gain proportionally similar amounts.
  - The negative effect of a deficit outweighs any boost from protein or creatine.
  - Recommends a surplus of 0.1–0.25% BW/week, protein 1.6–2.2 g/kg, carbohydrate ≥3 (4–5) g/kg and fat 0.5–1.5 g/kg.

  [doi](https://doi.org/10.1519/SSC.0000000000000986)
- **Garthe 2011** →05 — Elite athletes lost ~5.5% of body weight either way. At ~0.7%/week, lean mass rose **+2.1%**; at ~1.4%/week it changed −0.2%. Protein was ~1.6 g/kg in both groups.
- **Helms 2023** →05 — Trained lifters, 8 weeks, maintenance vs moderate vs large surplus. Weight gain tracked skinfolds strongly and biceps thickness only weakly: bigger surpluses mostly add fat.
- **Vargas-Molina 2026** ⚠ — 30 trained participants, 10 weeks: isocaloric diet vs deficit vs unsupervised control, with protein matched. A secondary summary says both supervised groups lost fat and gained lean mass. The numbers are not verified. [doi](https://doi.org/10.1007/s00421-026-06209-6)
- **Bonilla 2024** — Editorial definition: recomposition is reducing fat while maintaining or increasing lean mass, often with little change in body weight. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11405322/)
- **MacroFactor recomposition guide** [vendor] — A practitioner heuristic (not study data): gaining muscle without a surplus becomes very hard below ~10% body fat in men and ~18% in women. [MacroFactor](https://macrofactor.com/recomposition/)

---

## 6. Energy, deficits, surpluses and metabolic adaptation

- **Murphy 2022** →05 — Meta-analysis: a deficit reduced lean-mass gains from resistance training (ES −0.57, p = 0.02), while strength gains were comparable. The meta-regression puts the cut-off at ~500 kcal/day. ⚠ Contested: one critique argues most groups below 500 kcal also lost lean mass on average, and lean mass is not muscle ([critique](https://buttondown.com/mdickens/archive/can-you-maintain-lean-mass-in-a-calorie-deficit/)). Treat 500 kcal as an upper bound, not a safe zone.
- **Refalo 2025** — Cites a meta-regression (52 studies, n=1,213): larger deficits produced more FFM loss even with resistance training. [doi](https://doi.org/10.1519/SSC.0000000000000888)
- **Helms 2014a** →05 — Lose 0.5–1% BW/week, slower as the person gets leaner. Fat 15–30% of energy, carbohydrate as the remainder. Adaptation shrinks the deficit's effect over time.
- **Iraki 2019** →05 — Off-season surplus of 10–20% over maintenance, gaining ~0.25–0.5% BW/week for novices and intermediates. Advanced lifters should be more conservative.
- **Nunes 2022b** — Systematic review of adaptive thermogenesis: present in 27 of 33 studies, but small or non-significant in the best-designed ones, and it fades once weight stabilizes. [PubMed](https://pubmed.ncbi.nlm.nih.gov/33762040/)
- **Dulloo 2015** — In some people, adaptive thermogenesis is large enough to contribute to resistance to obesity treatment. [PubMed](https://pubmed.ncbi.nlm.nih.gov/26627218/)
- **Peos 2021** — ICECAP secondary analysis in resistance-trained athletes. A 1-week diet break during intermittent restriction improved leg muscular endurance and reduced hunger. FFM rose ~0.7 kg, likely water and glycogen, with no change in fat mass. ◐ The main trial (no advantage for fat loss, FFM or REE) was not opened. [doi](https://doi.org/10.1371/journal.pone.0247292)
- **Byrne 2018** →05 (MATADOR) — 2 weeks on / 2 weeks off restriction gave more fat loss than continuous restriction in men with obesity who did no resistance training. Do not generalize to lean lifters.
- **Campbell 2020** →05 — 2-day refeeds (35% deficit on 5 days + 2 days at maintenance) vs a continuous 25% deficit. Dry FFM changed −0.2 vs −1.9 kg and RMR −38 vs −78 kcal. Small, per-protocol (21/58 dropouts), industry-funded, and disputed in a published letter.
- **Siedler 2023** ⚠ — Diet breaks during a 25% restriction in trained women. Results were not extracted. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10170537/)
- **Hall 2016** — Isocaloric switch to a ketogenic diet in a metabolic ward (men with overweight, no resistance training): no meaningful rise in energy expenditure. The reanalysis debate is settled against a robust "metabolic advantage" (**Hall 2019b**, [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6901214/)). [doi](https://doi.org/10.3945/ajcn.116.133561)
- **Jeppesen 2025** — 30 kcal/kg FFM is a suggested risk indicator, not a universal threshold. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC12180388/)

---

## 7. Protein

**Dose**

- **Morton 2018** →05 — Meta-analysis of 49 RCTs: breakpoint at 1.62 g/kg/day (95% CI 1.03–2.20).
- **Nunes 2022** →05 — Small extra gains at ≥1.6 g/kg/day in younger adults (SMD 0.40 vs 0.08 at 1.2–1.59). Fragile: excluding one study removes significance.
- **Tagawa 2020** →05 — Each +0.1 g/kg/day adds 0.39 kg lean mass below the threshold and 0.12 kg above it: diminishing returns, no hard ceiling.
- **Tagawa 2022** — Strength rises 0.72% per +0.1 g/kg/day up to ~1.5 g/kg/day, then plateaus. [doi](https://doi.org/10.1186/s40798-022-00508-w)
- **Refalo 2025** — Bayesian meta-regression in energy deficit. Population: 29 studies, 455 men and 274 women, non-obese, ≥3 months of resistance training. Findings:
  - The best model is linear, with no plateau.
  - The trend line crosses zero FFM change at ~1.9 g/kg BW/day (≈2.5 g/kg FFM).
  - Exploratory targets by risk of FFM loss: high, 1.9–3.2 g/kg BW (2.5–4.2 g/kg FFM); moderate, ≥1.9; low, up to 1.9.
  - The effect is stronger in men, in leaner people and in interventions over 4 weeks.

  [doi](https://doi.org/10.1519/SSC.0000000000000888)
- **López-Moreno 2026** — Opinion piece with an exploratory reanalysis: the higher the habitual protein intake, the smaller the added benefit. [PubMed](https://pubmed.ncbi.nlm.nih.gov/42560437/)
- **Helms 2014b** →05 — 2.3–3.1 g/kg FFM for lean athletes in a deficit. It rests on a systematic review of only 6 studies, now superseded by `Refalo 2025`.
- **Wycherley 2012** — Meta-analysis of 24 trials (n=1,063, ~12 weeks), energy restriction with higher vs standard protein: −0.79 kg weight, −0.87 kg fat mass and **0.43 kg less FFM loss**. Satiety improved in only 3 of 5 trials. [doi](https://doi.org/10.3945/ajcn.112.044321)

**Obesity, older adults**

- **Weijs 2016** — Older adults with obesity, 13 weeks of restriction plus resistance training. Protein above 1.2 g/kg BW (OR 5.4) or above 1.9 g/kg FFM (OR 8.1) was associated with muscle gain. ◐ Exploratory. [PubMed](https://pubmed.ncbi.nlm.nih.gov/25788405/)
- **Moore 2015** — Myofibrillar protein synthesis plateaus at 0.40 g/kg per meal in older men vs 0.24 g/kg in young men (p = 0.055; per kg lean mass 0.60 vs 0.25, p < 0.01). [PubMed](https://pubmed.ncbi.nlm.nih.gov/25056502/)
- See `Bauer 2013` and `Deutz 2014` (§4).

**Safety**

- **Devries 2018** — Meta-analysis, 28 papers, n=1,358 without CKD: intakes of ≥1.5 g/kg/day (or ≥20% of energy, or ≥100 g/day) did not adversely affect GFR. [doi](https://doi.org/10.1093/jn/nxy197)
- **Antonio 2016** →05 — ~2.5–3.3 g/kg/day for 1 year in 14 trained men: no adverse effects on blood lipids, liver or kidney function.
- **Schwingshackl 2014** — Advises caution with high-protein (especially animal-protein) diets in people with obesity, given their higher renal risk. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4031217/)
- See `KDIGO 2024` (§4).

---

## 8. Protein distribution, timing and quality

- **Schoenfeld & Aragon 2018** →05 — 0.4 g/kg per meal across ≥4 meals, up to 0.55 g/kg. Extrapolated from acute data.
- **Trommelen 2023** →05 — 36 recreationally active young men; 100 g vs 25 g of milk protein after whole-body training. Synthesis was ~20% higher at 0–4 h and ~40% higher at 4–12 h, and <15% of the extra protein was oxidized. This makes distribution advice more flexible, but it is acute (12 h), men only, and not evidence that 1–2 meals equal 4 for long-term hypertrophy.
- **Areta 2013** — 80 g whey over 12 h: 4 × 20 g every 3 h beat 8 × 10 g and 2 × 40 g for myofibrillar synthesis. Acute. [doi](https://doi.org/10.1113/jphysiol.2012.244897)
- **Macnaughton 2016** — After whole-body exercise, 40 g gave ~20% more synthesis than 20 g in trained men. [doi](https://doi.org/10.14814/phy2.12893)
- **Schoenfeld 2013** →05 — The apparent effect of protein timing disappears once total protein is accounted for.
- **Aragon 2013** — The post-exercise "window" is a wide "portal". Keep pre- and post-training protein meals no more than ~4–6 h apart; eating soon matters more after fasted training. [doi](https://doi.org/10.1186/1550-2783-10-5)
- **Snijders 2015** — 27.5 g casein before sleep for 12 weeks gave more strength and quadriceps size. Confounder: total protein was ~1.9 vs ~1.3 g/kg/day. [doi](https://doi.org/10.3945/jn.114.208371)
- **Reis 2021** — Systematic review of 9 studies: pre-sleep protein may help young adults, not older ones, but totals were unequal across groups. [PubMed](https://pubmed.ncbi.nlm.nih.gov/32811763/)
- **Joy 2018** — Daytime vs night-time casein at equal total protein: similar size and strength gains. [doi](https://doi.org/10.1186/s12970-018-0228-9)
- **Morgan 2021** — Higher-quality protein brings small gains in acute synthesis and strength, with no effect on lean-mass change. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8245874/)
- **Hevia-Larraín 2021** →05 — Vegans and omnivores at 1.6 g/kg gained equally.
- **Monteyne 2023** — High-protein vegan (mycoprotein) vs omnivorous diet: equal daily synthesis and +8.3% thigh volume in both groups over 10 weeks (n=22). [doi](https://doi.org/10.1016/j.tjnut.2023.02.023)
- **Reid-McCann 2025** — Meta-analysis: animal protein beat non-soy plant proteins for muscle mass, soy equalled milk, and strength did not differ. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC12166177/)
- **Lim 2021** — Animal protein tends to favor absolute lean mass, especially in younger adults, with no difference in strength. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7926405/)
- **Pinckaers 2021** — Plant proteins have less leucine and lysine and lower digestibility. Compensate with larger doses, blends or fortification. [doi](https://doi.org/10.1007/s40279-021-01540-8)

---

## 9. Meal frequency, breakfast and time-restricted eating

- **Schoenfeld 2015b** →05 — Meal frequency does not change body composition at equal energy. The apparent effect depended on one study.
- **Sievert 2019** — Meta-analysis of 13 RCTs: eating breakfast added ~260 kcal/day and +0.44 kg. Breakfast is not a weight-loss strategy. [doi](https://doi.org/10.1136/bmj.l42)
- **Moro 2016** →05 — 16/8 time-restricted feeding (TRF) in trained men at ~1.9 g/kg protein reduced fat and maintained FFM and strength. Testosterone and IGF-1 fell, with unclear practical relevance.
- **Tinsley 2017** — 4-h eating window on non-training days in untrained young men: strength gains equal, lean-mass gains numerically lower (not significant). [doi](https://doi.org/10.1080/17461391.2016.1223173)
- **Tinsley 2019a** — 8-h TRF with whey in resistance-trained women: FFM gain and strength similar to control, slightly more fat lost. HMB added nothing. [doi](https://doi.org/10.1093/ajcn/nqz126)
- **Lowe 2020** (TREAT) — 16:8 vs 3 structured meals in adults with overweight, no resistance training, protein not controlled. Weight loss did not differ, but time-restricted eating (TRE) lost more appendicular lean mass. ◐ Press figure: ~65% of the 1.70 kg lost was lean. [doi](https://doi.org/10.1001/jamainternmed.2020.4153)
- **Ho 2024** — Meta-analysis, 7 studies: TRF plus resistance training vs control plus resistance training gave −2.90 kg body mass and −1.52 kg fat mass, with no change in muscle or strength. [doi](https://doi.org/10.3390/nu16183066)
- **Semnani-Azad 2025** — Network meta-analysis of 99 RCTs: alternate-day fasting gave only −1.29 kg more than continuous restriction (moderate certainty). Long-term adherence is not established. [doi](https://doi.org/10.1136/bmj-2024-082007)

---

## 10. Carbohydrate, fat and ketogenic diets

- **Henselmans 2022** →05 — Carbohydrate is unlikely to affect strength performance when the lifter has eaten and does ≤10 sets per muscle per session. Long-term studies: 15 found no effect.
- **King 2022** — Acute carbohydrate has inconsistent effects; any benefit seems tied to longer sessions. [doi](https://doi.org/10.1007/s40279-022-01716-w)
- **Escobar 2016** →05 — ~3–5 g/kg/day is likely enough for strength-focused training.
- **Whittaker 2021** →05 — Low-fat diets lowered total and free testosterone in men (6 studies, n=206). Press figures: ~10–15% lower, up to 26%.
- **Vargas 2018** — Trained men in a surplus for 8 weeks: on keto, fat and visceral fat fell but lean mass did not change. Muscle rose only on the non-keto diet. [doi](https://doi.org/10.1186/s12970-018-0236-9)
- **Vargas-Molina 2022** — Systematic review in trained people: keto can support muscle gain only with a surplus. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9564904/)
- **Ashtary-Larky 2022** →05 — Ketogenic diets and FFM loss.
- ⚠ A 2024 medRxiv preprint (not peer-reviewed) found a slight FFM reduction with keto plus resistance training. Do not cite as evidence.

---

## 11. Food quality, satiety and protein leverage

- **Hall 2019a** — Inpatient crossover, 20 adults, 14 days per diet, eating as much as they wanted. The ultra-processed diet led to **+508 kcal/day** (mostly carbohydrate and fat; protein unchanged) and +0.9 vs −0.9 kg. [doi](https://doi.org/10.1016/j.cmet.2019.05.008)
- **Dicken 2025** (UPDATE) — Crossover, 55 adults, 8 weeks per diet, both diets meeting UK Eatwell guidance and eaten as desired. Minimally processed: −2.06% weight vs −1.05%; fat mass −0.98 kg; better craving control. [doi](https://doi.org/10.1038/s41591-025-03842-0)
- **Holt 1995** — Satiety index of 38 foods in 240-kcal portions (white bread = 100); boiled potatoes scored highest (~323). It measures satiety at ~2 h only. [PubMed](https://pubmed.ncbi.nlm.nih.gov/7498104/)
- Protein-leverage hypothesis (Simpson & Raubenheimer): people keep eating until a protein target is met, so low-protein diets drive overeating. ◐ Mixed, small human evidence; treat it as a hypothesis.
- ⚠ Not researched in this pass: energy-density programs, fiber–satiety trials and micronutrient adequacy during deficits. The skill's advice on these is tagged `[Heuristic]`.

---

## 12. Alcohol and hydration

- **Parr 2014** →05 — ~1.5 g/kg alcohol (~12 drinks) after training cut myofibrillar synthesis by 24% with protein and 37% with carbohydrate. Acute, n=8, binge dose. It does **not** show that one drink "ruins" a session.
- **Lakićević 2019** — Systematic review of alcohol after resistance exercise: cortisol tends to rise; testosterone, plasma amino acids and synthesis tend to fall. [doi](https://doi.org/10.3390/jfmk4030041)
- **Caceres-Ayala 2022** — Review: problematic alcohol use harms muscle recovery, more in men. Binge drinking is understudied. [PubMed](https://pubmed.ncbi.nlm.nih.gov/35389308/)
- **Vella 2010** — Dose-dependent effects on rehydration, glycogen and repair; alcohol provides 7 kcal/g. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3257708/)
- **Judelson 2007** — Hypohydration lowers strength (~2%), power (~3%) and high-intensity endurance (~10%). ◐ [doi](https://doi.org/10.2165/00007256-200737100-00006)
- **Sawka 2007** (ACSM fluid replacement) — Losses above 2% of body mass impair aerobic and cognitive performance; ~5–7 mL/kg about 4 h before exercise. [doi](https://doi.org/10.1249/mss.0b013e31802ca597)
- ⚠ The idea that "≤0.5 g/kg doesn't affect recovery" comes from Barnes 2010/2011, cited from memory and not verified. Do not quote it.

---

## 13. Supplements

- **Kreider 2017** →05 and **Antonio 2021** →05 — Creatine is the most effective legal ergogenic aid. 3–5 g/day, or a loading phase; safe in healthy people; water retention is mostly intracellular. It is not a steroid, and there is no solid evidence of kidney harm or hair loss.
- **Desai 2024** — Meta-analysis of 12 RCTs, adults under 50: creatine plus resistance training added **+1.14 kg lean mass** (95% CI 0.69–1.59) and −0.73 kg fat mass. ◐ Figures read from the abstract. [doi](https://doi.org/10.1519/JSC.0000000000004862)
- **Burke 2023** →05 — Direct measures of regional hypertrophy show only a very small effect (0.11). Part of the DXA or BIA "lean mass" gain from creatine is water.
- **Wang 2026** →05 — Creatine plus resistance training: strength g≈0.55, lean mass g≈0.30, no effect on fat mass.
- **Smith-Ryan 2021** — Benefits and safety of creatine across the female lifespan; there are fewer trials in women. [doi](https://doi.org/10.3390/nu13030877)
- **Guest 2021** →05 — Caffeine 3–6 mg/kg ~60 min before exercise; ~2 mg/kg is the minimum effective dose; ≥9 mg/kg raises side effects. Response varies between people.
- **Trexler 2015** →05 and **Saunders 2017** — Beta-alanine 4–6 g/day for ≥2–4 weeks. Small effect (ES ≈ 0.18) on efforts of 0.5–10 min; not a hypertrophy tool. [Saunders doi](https://doi.org/10.1136/bjsports-2016-096396)
- **Citrulline** (Trexler 2019 meta-analysis) — Small benefit for high-intensity strength and power (SMD 0.20); possible publication bias. ◐ [PDF](https://fisiologiadelejercicio.com/wp-content/uploads/2019/04/Acute-Efects-of-Citrulline-Supplementation-on-High‑Intensity-Strength.pdf)
- **Wolfe 2017** — The claim that BCAAs alone are anabolic is "unwarranted". They are redundant when total protein is adequate. [doi](https://doi.org/10.1186/s12970-017-0184-9)
- **Jakubowski 2020** — HMB does not improve resistance-training changes in body composition or strength in young people. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7285233/) · see also **Rathmacher 2025** →05.
- **Gleeson 2008** — Glutamine has no ergogenic effect in healthy people. [doi](https://doi.org/10.1093/jn/138.10.2045S)
- **Zhang 2019** and **Sist 2023** — Vitamin D brought no overall gain in strength in athletes; any effect appears only with low baseline levels. Supplement only when deficient. [Zhang PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6490896/) · [Sist PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10570740/)
- **Cornish 2022** and **Uchida 2024** — Omega-3 has no effect on lean mass, and at best a small effect on strength. [Cornish PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9182791/) · [Uchida PubMed](https://pubmed.ncbi.nlm.nih.gov/38777432/)
- **Bonilla 2021** — Ashwagandha: small-to-moderate improvements in strength and VO2max; small, mostly industry-funded studies. ⚠ Liver-safety and regulatory issues were not verified. [doi](https://doi.org/10.3390/jfmk6010020)
- **Jeukendrup 2011** — Most "fat burner" ingredients lack evidence of meaningful fat oxidation or weight loss. Caffeine and green-tea catechins have small effects. [doi](https://doi.org/10.1111/j.1467-789X.2011.00908.x)
- **AIS Group A** (performance) →05 — Caffeine, beta-alanine, bicarbonate, beetroot juice/nitrate, creatine and glycerol. ⚠ The current AIS groups for BCAAs, HMB, citrulline, ashwagandha and omega-3 were not verified.

---

## 14. Sleep × diet

- **Nedeltcheva 2010** →05 — 14 days of the same deficit with 8.5 h vs 5.5 h sleep: fat loss 1.4 vs 0.6 kg; FFM loss 1.5 vs 2.4 kg; more hunger. n=10, no resistance training.
- **Wang 2018** — 8 weeks of restriction with or without sleep restriction: similar absolute losses, but a **smaller proportion lost as fat** with short sleep. Weekend catch-up sleep did not fully undo the effect. Some secondary sources overstate this result. [doi](https://doi.org/10.1093/sleep/zsy027)
- **Lamon 2021** →05 — One night of total sleep deprivation: −18% muscle protein synthesis.
- **Saner 2020** — 5 nights of sleep restriction lowered myofibrillar synthesis; high-intensity interval exercise kept it at control levels. [doi](https://doi.org/10.1113/JP278828)
- **Tasali 2022** — Sleep extension (~+1.2 h) in adults with overweight who slept less than 6.5 h cut intake by ~270 kcal/day in real life. [doi](https://doi.org/10.1001/jamainternmed.2021.8098)

---

## 15. Adherence: does the diet type matter?

- **Dansinger 2005** — Atkins, Zone, Weight Watchers and Ornish, 40 people each, 1 year. Completion was 50–53% for the extreme diets vs 65% for the moderate ones. Weight loss tracked adherence, not diet type. ⚠ Intention-to-treat and completer figures differ between sources, so always state the method. [doi](https://doi.org/10.1001/jama.293.1.43)
- **Johnston 2014** — Network meta-analysis of 48 RCTs (n=7,286): differences between named diets were small; all gave ≈6 kg at 12 months with ~2 kg regain between months 6 and 12. "The ideal diet is one that is best adhered to." [doi](https://doi.org/10.1001/jama.2014.10397)
- **Gardner 2018** (DIETFITS) — n=609 at 12 months: healthy low-fat −5.3 kg vs healthy low-carb −6.0 kg (difference 0.7 kg, CI −0.2 to 1.6). There was no genotype (P = .20) or insulin-secretion (P = .47) interaction. [doi](https://doi.org/10.1001/jama.2018.0245)
- **Sacks 2009** (POUNDS Lost) — Weight loss was similar regardless of macronutrient proportions. Each group counseling session attended was worth ~0.2 kg. Intended macronutrient separation was not achieved. [doi](https://doi.org/10.1056/NEJMoa0804748)
- **Lemstra 2016** — Meta-analysis of 27 studies: pooled adherence 60.5% (CI 53.6–67.2). Supervised programs RR 1.65; social support RR 1.29; diet-only above exercise-only (RR 1.27). [doi](https://doi.org/10.2147/PPA.S103649)

---

## 16. Diet structure and adherence

- **Westenhoefer 1999** — n=54,517: rigid control was associated with more disinhibition, higher BMI and more binges; flexible control with lower BMI and more successful weight reduction. Cross-sectional. [doi](https://doi.org/10.1002/(SICI)1098-108X(199907)26:1%3C53::AID-EAT7%3E3.0.CO;2-N)
- **Teixeira 2015** — The most consistent mediators of long-term weight control are autonomous motivation, self-efficacy, self-regulation skills, flexible restraint and positive body image. [doi](https://doi.org/10.1186/s12916-015-0323-6)
- **Conlin 2021** — 23 resistance-trained adults at a ~20% deficit for 10 weeks: flexible vs rigid dieting gave no difference in weight or fat loss. [doi](https://doi.org/10.1186/s12970-021-00452-2)
- **Trepanowski 2017** — 12 months in adults with obesity. Dropout was 38% with alternate-day fasting vs 29% with daily restriction, with no advantage for alternate-day fasting. [doi](https://doi.org/10.1001/jamainternmed.2017.0936)
- **Astbury 2019** — Meal-replacement programs: −1.44 kg with no extra support, −2.22 kg with support, **−6.13 kg with enhanced support**. High heterogeneity. [doi](https://doi.org/10.1111/obr.12816)
- **Yancy 2015** — Letting people choose their diet did not improve weight loss, attendance or adherence. [doi](https://doi.org/10.7326/M14-2358)
- See also `Wycherley 2012` (§7, high protein), `Peos 2021` (§6, diet breaks) and `Semnani-Azad 2025` (§9, intermittent fasting).

---

## 17. Self-monitoring

- **Burke 2011** — Systematic review of 22 studies: self-monitoring is consistently associated with weight loss, and more complete records do better. The evidence was rated weak. [doi](https://doi.org/10.1016/j.jada.2010.10.008)
- **Michie 2009** — Meta-regression of 122 evaluations. Self-monitoring plus at least one other control-theory technique (goals, feedback, review) gave an effect of **0.42 vs 0.26**. [doi](https://doi.org/10.1037/a0016136)
- **Madigan 2015** — Within multi-component programs, self-weighing adds −1.7 kg. Daily and weekly weighing performed the same, and accountability helped. Alone, there was no evidence of effect. [doi](https://doi.org/10.1186/s12966-015-0267-4)
- **Benn 2016** — Meta-analysis: no evidence that self-weighing harms psychological wellbeing on average. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4917920/)
- **Harvey 2019** — Logging time fell from 23.2 to 14.6 min/day by month 6. How often people logged predicted success, not how long they spent: 2.4 vs 1.6 logins/day among those who did vs did not reach ≥5% loss. [doi](https://doi.org/10.1002/oby.22382)
- **Patel 2019** — RCT in MyFitnessPal: logging days per week were 5.3 (diet and weight tracked together), 2.9 (app only) and 1.9 (sequential), with no difference in weight loss at 3 months. [doi](https://doi.org/10.2196/12209)
- **Power 2026** ◐ — eHealth trial (N=363): 48.5% were low or declining engagers and none of them reached 5% loss. The decline was steepest in months 6–12. [summary](https://www.c4tbh.org/?p=20160)
- ⚠ No trial evidence was found for protein-only, partial or photo tracking. This is a candidate product experiment.

---

## 18. Behavior change techniques and digital delivery

- **Lally 2010** — Median **66 days** to 95% of automaticity, with a range of 18–254 days. Missing one opportunity did not derail habit formation; very inconsistent performers did not form habits. [doi](https://doi.org/10.1002/ejsp.674)
- **Adriaanse 2011** — Implementation intentions ("if–then" plans): d ≈ 0.51 for eating more healthily and d ≈ 0.29 for eating less unhealthily. ◐ Later meta-regressions give d ≈ 0.18–0.45; effects are larger when someone reviews the plan. [doi](https://doi.org/10.1016/j.appet.2010.10.012)
- **Samdal 2017** — Meta-regression of 48 RCTs in adults with obesity. Effect 0.37 short-term and 0.24 long-term. Goal setting and self-monitoring predicted both. Long-term effects were also linked to autonomy-supportive, person-centred methods and to feedback on outcomes. [doi](https://doi.org/10.1186/s12966-017-0494-y)
- **Teixeira 2012** — The type of motivation (autonomous vs controlled) matters, not only its amount. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3312817/)
- **Armstrong 2011** vs **Michalopoulou 2022** — Motivational interviewing: −1.47 kg in the earlier meta-analysis, but no added benefit over comparable programs in the later one. Use it as a communication style, not as a guaranteed effect. [Armstrong doi](https://doi.org/10.1111/j.1467-789X.2011.00892.x) · [Michalopoulou PubMed](https://pubmed.ncbi.nlm.nih.gov/35344379/)
- **Pujia 2025** and **Li 2025** — App interventions give ≈ −1.45 kg, and the benefit fades after ~6 months. [Pujia PubMed](https://pubmed.ncbi.nlm.nih.gov/40327853/) · [Li PubMed](https://pubmed.ncbi.nlm.nih.gov/40829125/)
- **Antoun 2022** — The largest effects came when apps were combined with trackers and human behavioral support. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9034427/)
- **Koh 2025** — Scoping review of just-in-time adaptive interventions: more engagement goes with better weight, waist and blood-pressure outcomes. [PubMed](https://pubmed.ncbi.nlm.nih.gov/41447266/)

---

## 19. Dropout, lapses and early response

- **Unick 2014** — Look AHEAD (type 2 diabetes): failing to lose ≥2% at month 1 meant 5.6× the odds of missing ≥10% loss at year 1. [doi](https://doi.org/10.1002/oby.20777)
- **Unick 2015** — Losing 2–4% (OR 1.28) or more than 4% (OR 1.77) in month 1 predicted ≥5% loss at year 8. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4481874/)
- **Goldstein 2022** — Lifestyle programs report 2.7–11.8 lapses per week. A lapse day averaged +139 kcal and +16 g added sugar. [doi](https://doi.org/10.1002/osp4.587)
- ◐ In a momentary-assessment study (n=159), lower confidence and less food planning predicted lapses. Both are modifiable targets.
- Other risk signals: extreme or rigid diets (`Dansinger 2005`, `Westenhoefer 1999`), alternate-day fasting (`Trepanowski 2017`), no supervision (`Lemstra 2016`), declining logging (`Power 2026`) and short sleep (`Nedeltcheva 2010`).
- ⚠ No quantitative evidence was found for weekend or social eating, stress, emotional eating or all-or-nothing thinking as predictors, nor for specific lapse-recovery protocols.

---

## 20. Maintenance, regain and GLP-1 medication

- **Wing 2005** — National Weight Control Registry members average ~1 h/day of activity; 78% eat breakfast daily, 75% weigh themselves at least weekly. Self-selected registry. [doi](https://doi.org/10.1093/ajcn/82.1.222S)
- **Polidori 2016** — Appetite rises **~100 kcal/day per kg lost**, more than 3× the drop in energy expenditure. ⚠ Type 2 diabetes drug-trial sample; the first author is a Janssen employee. [doi](https://doi.org/10.1002/oby.21653)
- **West 2026** — After stopping weight-management medication, regain averages 0.4 kg/month (0.3 kg/month faster than after behavioral programs), and ~0.8 kg/month for semaglutide or tirzepatide. Behavioral support during treatment did not slow regain after stopping. [doi](https://doi.org/10.1136/bmj-2025-085304)
- **Aronne 2024** (SURMOUNT-4) — Switching from tirzepatide to placebo led to ~14% regain over 52 weeks. [doi](https://doi.org/10.1001/jama.2023.24945)
- **Quimbayo-Cifuentes 2026** — Review framing regain after stopping GLP-1 therapy as failure, physiology or a follow-up gap. [PubMed](https://pubmed.ncbi.nlm.nih.gov/41909366/)
- ⚠ Not verified: the "~25% of tirzepatide loss is lean mass" figure from the SURMOUNT-1 DXA substudy, and the STEP-1 "two-thirds regained" figure.

---

## 21. Measuring progress

- **Bhutani 2017** — In free-living adults, ~84% of 2-week body-weight change was fat-free mass (water, glycogen, etc.), not fat. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5506524/)
- **Orsama 2014** — Weight is highest on Sunday–Monday and falls through the week. Compare whole weeks. [doi](https://doi.org/10.1159/000356147)
- **Dallman 2024** — DXA least significant change = 2.77 × precision error. Standardize the scan: fasted, no exercise, same device and technician. Meals and glycogen shift lean-mass readings, and fat-mass error is larger in lean athletes. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11346236/)
- **Nana 2015** →05, **Tinsley 2021** →05, **Kasper 2021** →05 — DXA protocol; individual method error; skinfolds in raw mm by the same assessor.
- **Leão 2017** — In young elite footballers, BIA underestimated body-fat % against DXA, mostly in the leanest players. ◐ [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5969018/)
- ⚠ No verified precision or least-significant-change figures (CV%, kg) for DXA, BIA, skinfolds, waist or ultrasound. The commonly quoted "DXA CV ~1–2% fat / 0.5–1% lean" is not verified. A 2026 AJCN methods-standards guide exists but was read only as a snippet ([ScienceDirect](https://www.sciencedirect.com/science/article/pii/S0002916526000924)).
- **MacroFactor trend weight and expenditure** [vendor] — Exponentially smoothed weight. Adaptive expenditure = logged intake − energy implied by the trend change; it settles in ~14–30 days. There is no independent peer-reviewed validation. [MacroFactor](https://macrofactor.com/macrofactors-algorithms-and-core-philosophy/)

---

## 22. Estimating energy needs

- **Tinsley 2019b** — In muscular physique athletes, most equations underestimated RMR. Cunningham and ten Haaf (FFM-based) were acceptable. [doi](https://doi.org/10.1139/apnm-2018-0412)
- **Fields 2022** — In athletes, all ten equations underestimated RMR in men; the best had an RMSPE of ~400 kcal/day. [doi](https://doi.org/10.1080/17461391.2022.2130098)
- **Thompson 1996** — In endurance athletes, Cunningham was the most accurate, within ~100–160 kcal/day. [PubMed](https://pubmed.ncbi.nlm.nih.gov/8537566/)
- **Hall 2011** →05 — Use dynamic models, not "3,500 kcal = 1 lb".

---

## 23. Populations

- **Tucker 2025** (online 2024) — Meta-analysis: energy intake is higher in the luteal phase (~170 kcal/day). Phase-identification methods were inconsistent. [doi](https://doi.org/10.1093/nutrit/nuae093)
- **McNulty 2020** →05, **Colenso-Semple 2023** →05, **Elliott-Sale 2020** →05, **Nolan 2024** →05 — Cycle phase and hormonal contraception have trivial effects on performance and resistance-training adaptation. Individualize by symptoms.
- **Greendale 2019** (SWAN) — In the menopause transition, the rate of fat gain doubles and lean mass starts to fall; both continue until ~2 years after the final period. [doi](https://doi.org/10.1172/jci.insight.124865)
- Older adults: `Bauer 2013`, `Deutz 2014`, `Moore 2015`, `Nunes 2022` →05.
- Obesity: `Weijs 2016`, `Schwingshackl 2014`, `Aragon 2026` →05.
- Vegan or vegetarian: `Hevia-Larraín 2021` →05, `Monteyne 2023`, `Reid-McCann 2025`.
- GLP-1 users: `West 2026`, `Aronne 2024`, `ADA 2025`.

---

## 24. Safety and referral

- **Mountjoy 2023** →05 — Signs of REDs (Relative Energy Deficiency in Sport): menstrual disruption, bone stress injury, low libido, persistent fatigue, frequent illness and mood change. The IOC REDs CAT2 tool supports assessment.
- **Simpson 2017** — In 493 university students, calorie-counting and fitness-tracking apps were associated with eating-disorder symptoms. Cross-sectional, so not causal. [doi](https://doi.org/10.1016/j.eatbeh.2017.02.002)
- **Eikey 2021** — Qualitative study: diet and fitness apps can reinforce disordered-eating behaviors in vulnerable users. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8485346/)
- **Helms 2014a** →05 — Aesthetic sports raise the risk of eating and body-image disorders, so access to mental-health professionals matters.
- `KDIGO 2024`, `ADA 2025` (§4) — Kidney disease, diabetes medication and weight-loss medication need clinical supervision.

---

## 25. Colombia and Latin America

- **Herrán 2022** — ENSIN 2015, 24-h recall:
  - Adults eat ~**67.3 g/day** of protein, 13.3% of energy, 58% of it animal.
  - Animal sources: beef 17.8%, chicken 16.3%, egg 10.5%, fish 9.1%, whole milk 7.1%, cheese 5.5%, pork 5.2%.
  - Plant sources: bread, arepa and pasta 20.0%; cereals, mostly rice, 19.8%; legumes 8.2%; potato 6.7%.
  - Animal protein rises with wealth and is highest in Bogotá.

  [doi](https://doi.org/10.1155/2022/2345400)
- **Herrán 2021** ◐ — Adult overweight was 56.5% and obesity 18.7% in 2015. [Cambridge PDF](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/719F3CCF2169E53C248F284B474471CA/S2048679021000021a.pdf/energy-and-protein-intake-in-the-colombian-population-results-of-the-2015-ensin-population-survey.pdf)
- **TCAC 2018** (ICBF) — Colombian food-composition table: 773 foods, 95 native, plus typical preparations. This is the reference for any food database. [ICBF](https://www.icbf.gov.co/tabla-de-composicion-de-alimentos-colombianos-tcac)
- **Protein cost ranking** ⚠ — An estimate built from wholesale prices of July 2026 ([Agronegocios](https://www.agronegocios.co/precios/huevo-rojo-aa)) and international protein contents. Approximate COP per g of protein: lentils ~18 < eggs, beans and chicken ~60–95 < beef ~150. Replace with TCAC values and DANE SIPSA retail prices before showing it to users.

---

## 26. Myths the app should correct

| Myth | What the evidence says | Keys |
|---|---|---|
| "You must eat protein within 30 min after training" | Daily total dominates; the window is hours wide | Schoenfeld 2013 · Aragon 2013 |
| "More than 25–30 g of protein per meal is wasted" | Large doses are used, with a longer response | Trommelen 2023 · Macnaughton 2016 |
| "Eat every 3 hours to stoke metabolism" / "breakfast boosts metabolism" | Meal frequency doesn't change composition; breakfast adds ~260 kcal | Schoenfeld 2015b · Sievert 2019 |
| "Carbs at night make you fat" | The daily energy balance dominates | Aragon 2017 |
| "Keto burns more fat / has a metabolic advantage" | No meaningful energy-expenditure advantage; worse for lean gain | Hall 2016 · Vargas 2018 |
| "BCAAs, glutamine, fat burners help recomp" | No useful effect when protein is adequate | Wolfe 2017 · Gleeson 2008 · Jeukendrup 2011 |
| "Creatine is a steroid / damages kidneys / it's just fat" | Safe in healthy people; early weight gain is water | Kreider 2017 · Antonio 2021 |
| "Starvation mode stops fat loss" | Adaptive thermogenesis is small and fades; check adherence and measurement first | Nunes 2022b |
| "One beer ruins your gains" | Harm evidence is for binge doses; total calories and sleep are the real costs | Parr 2014 |
| "You can't build muscle in a deficit" | Possible in novices, returners and with modest deficits; harder when lean | Garthe 2011 · Barakat 2020 · Murphy 2022 |
| "The right diet for your genes/insulin/type" | Matching by genotype, insulin or choice was null in RCTs | Gardner 2018 · Yancy 2015 |
| "Drinking more water burns fat" | No direct effect; can help satiety | Vella 2010 (context) `[Heuristic]` |

---

## 27. Unverified: do not quote as fact yet

- Precision and least-significant-change numbers for DXA, BIA, skinfolds, waist and ultrasound (§21).
- Lyle McDonald and Alan Aragon muscle-gain-per-year models (practitioner heuristics).
- Barnes 2010/2011 alcohol thresholds; Judelson 2007 exact figures.
- The STEP-1 extension figure ("two-thirds regained"); the SURMOUNT-1 lean-mass fraction; SEMALEAN.
- The main ICECAP paper; Liu 2022 (NEJM, time-restricted eating plus restriction); the results of Garthe 2013 primary and Vargas-Molina 2026; the Sanchez-Martinez 2018 HMB meta-analysis.
- Current AIS groups for non-Group-A products; DIAAS values per food.
- Protein per food from the TCAC and the Colombian cost-per-gram table (§25).
- A formula for adjusted body weight for protein dosing in obesity. No guideline standardizes one.
- Colombian professional and telehealth rules for nutrition advice (§28).

---

## 28. Open questions

- **Regulatory scope (Colombia):**
  - Nutrition and dietetics is a regulated profession (Ley 73 de 1979, to be confirmed by counsel).
  - The teleorientación frame used for physio (Resolución 1644 de 2026; see [library 06 §13](06_physiotherapy_rehab_recovery_evidence.md#13-regulatory-and-scope-of-practice-frame-colombia-first)) likely covers general nutrition education for healthy adults.
  - Individual medical nutrition therapy is likely outside the app's scope.
  - Needs legal review before any individualized nutrition feature ships.
- **Minimum effective tracking:** does protein-only, photo or habit tracking keep most of the benefit of full logging, with less dropout and less eating-disorder risk? This is a candidate lean experiment.
- **Early-response thresholds for lean recomposition users:** the scale is confounded by muscle, water and glycogen. Waist plus strength may be the right early signal.
- **Ruleset alignment:** `anchors.v1` gives `build_muscle` a band of +0.25 to +0.5% BW/week for everyone. `Trexler 2026` and `Helms 2023` support a lower band for trained lifters (0.1–0.25%). Change it only through a ruleset proposal (semver bump + parity fixtures).
- **Post-GLP-1 support:** whether lifestyle support prevents regain after stopping the medication. Current evidence is negative or absent (`West 2026`).

---

## 29. Maintaining this library

- Same rules as [library 05 §14](05_natural_training_evidence.md#14-maintaining-this-library). Add evidence only with a resolvable PubMed or DOI link, an `Author Year` key and a one-line finding, re-checked in PubMed or Crossref.
- When a new source changes a rule:
  1. Update the matching file in `.claude/skills/nutrition-planning/references/` and its tag in the same change.
  2. If behavior should change, add or adjust an eval case.
- If the change also affects training guidance (phase, energy, rates), notify the `training-coach` side: update `training-planning/references/nutrition-body-composition.md` in the same change.
- Changes that alter `rulesets/nutrition/anchors.v1.json` are ruleset changes. Propose them; never apply them from the skill.
