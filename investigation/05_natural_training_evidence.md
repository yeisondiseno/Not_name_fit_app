# Evidence Library: Training, Body Recomposition, Recovery & Nutrition for Natural Lifters

**Project:** Not_name_fit_app
**Date:** October 29, 2026
**Scope:** Peer-reviewed evidence for drug-free adults on hypertrophy, strength, body recomposition, training planning, recovery, nutrition and supplements.
**Used by:** the `training-planning` skill ([.claude/skills/training-planning/SKILL.md](../.claude/skills/training-planning/SKILL.md)) and the `training-coach` agent. Rules in the skill cite this file by key (e.g. `Pelland 2026`).
**Companion library:** nutrition, diet adherence and progress-monitoring evidence is extended in [07_nutrition_adherence_evidence.md](07_nutrition_adherence_evidence.md) (used by `nutrition-planning` / `nutrition-coach`; its keys marked →05 point back here).

---

## 1. How this library was built

- Every entry was resolved against **PubMed E-utilities** or **Crossref** on 2026-10-29. Titles, years, journals and DOIs match the index records; no reference is from memory alone.
- Links: `pmc.ncbi.nlm.nih.gov` = free full text; `doi.org` = publisher page (may be paywalled); `pubmed.ncbi.nlm.nih.gov` = abstract when no DOI is indexed.
- Evidence hierarchy used to write the skill's rules: position stands / consensus → meta-analyses → RCTs → narrative reviews / case studies. Where a rule is a practical extrapolation, the skill tags it `[Heuristic]`.
- **"Natural" scope:** almost every RCT in this field recruits non-users of anabolic drugs, so the literature already describes drug-free adaptation. What does *not* transfer are programs and diets of enhanced athletes (see `Bhasin 1996`, `Kouri 1995`).
- **Limitations:** most trials last 8–12 weeks, recruit young men, and show small effects in advanced lifters. Women and older adults are under-represented. For the 2026 ACSM and ISSN stands, the abstract and position statements were reviewed; consult the full text before quoting secondary details.

---

## 2. Practical consensus (numbers the skill builds on)

| Variable | Evidence-based default | Key sources |
|---|---|---|
| Protein (muscle gain) | ~1.6 g/kg/day, up to ~2.2 | Morton 2018 · Nunes 2022 · Aragon 2026 |
| Protein (lean, trained, in deficit) | 1.9–3.2 g/kg/day (≈2.3–3.1 g/kg FFM), ≥3–4 protein meals | Aragon 2026 · Helms 2014b |
| Weekly volume | ≥10 sets/muscle/week; diminishing returns; indirect sets count ~0.5 | ACSM 2026 · Schoenfeld 2017a · Pelland 2026 |
| Frequency | ≥2 sessions/week per muscle; matters for strength more than hypertrophy | ACSM 2026 · Pelland 2026 · Schoenfeld 2019 |
| Effort | 0–3 reps in reserve; failure not required; hypertrophy improves closer to failure | Refalo 2023 · Robinson 2024 · Refalo 2024 |
| Load | ~30–85% 1RM builds muscle if effort is high; ≥80% 1RM for max strength | Schoenfeld 2017b · Lopez 2021 · ACSM 2026 |
| Rest | >60–90 s; ~2–3 min on compounds | Singer 2024 · Schoenfeld 2016 |
| Recomposition | Maintenance or small deficit + high protein + progressive RT + sleep | Barakat 2020 · Longland 2016 · Murphy 2022 |
| Rate of change | Lose 0.5–1% BW/week; gain ~0.25–0.5% BW/week | Garthe 2011 · Helms 2014a · Iraki 2019 |
| Supplements with solid evidence | Creatine 3–5 g/day; caffeine 3–6 mg/kg | Kreider 2017 · Wang 2026 · Guest 2021 |

---

## 3. Position stands and consensus statements

- **ACSM 2026** (Currier … Phillips) — Overview of 137 systematic reviews (>30,000 participants). Hypertrophy enhanced by ≥10 sets/week and eccentric overload; strength by ≥80% 1RM, full ROM, 2–3 sets, early in the session, ≥2 sessions/week; power by 30–70% 1RM with fast concentrics. Training to failure, equipment type, set structure, time under tension, BFR and periodization did not consistently change outcomes. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/) · [Infographic](https://acsm.org/wp-content/uploads/2026/03/Resistance-Training-Position-Stand-infographic.pdf)
- **Aragon 2026** (ISSN: diets for body weight reduction) — Deficit drives loss; intermittent fasting ≈ continuous restriction; meal frequency flexible but ≥3 protein meals in active people; protein 1.2–1.6 (general) / 1.6–2.2 (with RT) / 1.9–3.2 g/kg (lean trained in deficit); keto loses more FFM; VLED/LED lack long-term advantage; adaptive thermogenesis is not inevitable. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC13665703/)
- **Aragon 2017** (ISSN: diets and body composition). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5470183/)
- **Jäger 2017** (ISSN: protein and exercise). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5477153/)
- **Kerksick 2017** (ISSN: nutrient timing). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5596471/)
- **Thomas 2016** (ACSM/AND/DC: nutrition and athletic performance). [doi](https://doi.org/10.1249/MSS.0000000000000852)
- **Kraemer 2004** (ACSM-era fundamentals of progression and prescription). [doi](https://doi.org/10.1249/01.mss.0000121945.36635.61)
- **Donnelly 2009** (ACSM: physical activity for weight loss and regain prevention). [doi](https://doi.org/10.1249/MSS.0b013e3181949333)
- **Bull 2020** (WHO physical activity and sedentary behaviour guidelines): 150–300 min/week moderate activity + muscle strengthening ≥2 days. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/)
- **Riebe 2015** (ACSM exercise pre-participation health screening). [doi](https://doi.org/10.1249/MSS.0000000000000664)
- **Warburton 2011** (PAR-Q+ evidence-based clearance). [doi](https://doi.org/10.1139/h11-060) · [PAR-Q+ forms](https://eparmedx.com/)
- **Meeusen 2013** (ECSS/ACSM overtraining syndrome consensus). [doi](https://doi.org/10.1249/MSS.0b013e318279a10a)
- **Walsh 2021** (Sleep and the athlete: expert consensus). [doi](https://doi.org/10.1136/bjsports-2020-102025)
- **Mountjoy 2023** (IOC: Relative Energy Deficiency in Sport, REDs). [doi](https://doi.org/10.1136/bjsports-2023-106994)
- **Maughan 2018** (IOC: dietary supplements; contamination risk). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5867441/)
- **AIS Supplement Framework** (ABCD evidence classification). [AIS](https://www.ausport.gov.au/ais/nutrition/supplements)
- **Fragala 2019** (NSCA: resistance training for older adults). [doi](https://doi.org/10.1519/JSC.0000000000003230)
- **Cruz-Jentoft 2019** (EWGSOP2 sarcopenia definition). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6322506/)
- **Sims 2023** (ISSN: nutritional concerns of the female athlete). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10210857/)
- **Bell 2023** (International Delphi consensus on deloading). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10511399/)

---

## 4. Body recomposition, fat loss and muscle gain phases

- **Barakat 2020** — Recomposition happens in trained individuals; levers are protein, progressive RT, sleep. [doi](https://doi.org/10.1519/SSC.0000000000000584)
- **Longland 2016** — ~40% deficit + intense training for 4 weeks: 2.4 g/kg protein gained +1.2 kg lean mass and lost −4.8 kg fat; 1.2 g/kg gained no lean mass. [doi](https://doi.org/10.3945/ajcn.115.119339)
- **Murphy 2022** — Energy deficits blunt lean-mass gains from RT (around ~500 kcal/day abolishes them) but not strength gains. [doi](https://doi.org/10.1111/sms.14075)
- **Garthe 2011** — Losing ~0.7% BW/week preserved/increased lean mass vs ~1.4%/week. [doi](https://doi.org/10.1123/ijsnem.21.2.97)
- **Trexler 2014** — Metabolic adaptation to weight loss and mitigation. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3943438/)
- **Peos 2019** — Intermittent dieting (diet breaks, refeeds) for athletes. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6359485/)
- **Campbell 2020** — RCT, trained: 2 refeed days/week attenuated FFM loss vs continuous restriction. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7739314/)
- **Byrne 2018** (MATADOR) — 2 weeks on / 2 weeks off restriction improved fat-loss efficiency in men with obesity. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5803575/)
- **Hall 2011** — Dynamic energy-balance model; the 3,500 kcal rule overestimates loss. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3880593/) · [NIH Body Weight Planner](https://www.niddk.nih.gov/bwp)
- **Slater 2019** — A surplus likely helps hypertrophy but should be modest. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6710320/)
- **Helms 2023** — 5% vs 15% surplus for 8 weeks: the larger surplus mainly added fat. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10620361/)
- **Iraki 2019** — Off-season nutrition for bodybuilders; slow gain (~0.25–0.5% BW/week). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6680710/)
- **Sardeli 2018** — RT during caloric restriction prevents most muscle loss in older adults with obesity. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5946208/)

## 5. Natural bodybuilding and natural limits

- **Helms 2014a** — Natural contest prep nutrition: 2.3–3.1 g/kg FFM protein, 0.5–1% BW/week loss, 15–30% kcal from fat. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4033492/)
- **Helms 2015** — Natural contest prep: resistance and cardiovascular training. [PubMed](https://pubmed.ncbi.nlm.nih.gov/24998610/)
- **Roberts 2020a** — Nutritional recommendations for physique athletes. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7052702/)
- **Chappell 2018** — Nutritional strategies of high-level natural bodybuilders. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5769537/)
- **Rossow 2013** — 12-month case study: testosterone collapsed during prep and took months to recover. [doi](https://doi.org/10.1123/ijspp.8.5.582)
- **Escalante 2021** — Evidence-based peak week. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8201693/)
- **Buechel 2025** — The harder the prep, the harder the recovery (qualitative). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC12536638/)
- **Kouri 1995** — FFMI ~25 as an approximate ceiling in non-users. [doi](https://doi.org/10.1097/00042752-199510000-00003)
- **Bhasin 1996** — Supraphysiological testosterone without training added more FFM than training without it: enhanced-athlete programs do not transfer. [doi](https://doi.org/10.1056/NEJM199607043350101)
- **Fuchs 2026** — Visceromegaly in bodybuilders is not attributable to high protein; more likely drug use. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC13446919/)
- **West 2009** — Acute post-exercise hormone spikes do not enhance muscle protein synthesis. [doi](https://doi.org/10.1113/jphysiol.2009.177220)
- **Morton 2016** — Neither load nor systemic hormones determine hypertrophy in trained men. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4967245/)
- **Van Every 2024** — Physiological hormone fluctuations have little influence on exercise-induced hypertrophy. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11460760/)
- **Hubal 2005** — Same program, muscle size change from −2% to +59%: large individual variability. [PubMed](https://pubmed.ncbi.nlm.nih.gov/15947721/)
- **Ahtiainen 2016** — Heterogeneity of responses by sex and age. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5005877/)

## 6. Hypertrophy and strength: training variables

**Volume**
- **Schoenfeld 2017a** — Dose-response: ≥10 sets/week > <5; each added set ≈ +0.37% growth. [doi](https://doi.org/10.1080/02640414.2016.1210197)
- **Pelland 2026** — 67 studies, 2,058 participants: volume increases hypertrophy and strength with diminishing returns (sharper for strength); frequency matters for strength, negligibly for hypertrophy; "fractional" set counting (indirect = 0.5) fits best. [doi](https://doi.org/10.1007/s40279-025-02344-w) · [Data/code](https://osf.io/6z3xu)
- **Ralston 2017** — Weekly set volume and strength. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5684266/)

**Frequency**
- **Schoenfeld 2019** — Volume-equated, frequency does not change hypertrophy. [doi](https://doi.org/10.1080/02640414.2018.1555906)
- **Grgic 2018** — Higher frequency → more strength, largely via volume. [doi](https://doi.org/10.1007/s40279-018-0872-x)

**Load**
- **Schoenfeld 2017b** — Low vs high loads: similar hypertrophy; high loads better for 1RM. [doi](https://doi.org/10.1519/JSC.0000000000002200)
- **Lopez 2021** — Network meta-analysis, same conclusion. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8126497/)
- **Currier 2023** — Bayesian network meta-analysis: most prescriptions build muscle; heavier multi-set work best for strength. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10579494/)

**Effort / proximity to failure**
- **Refalo 2023** — Failure not required for hypertrophy. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9935748/)
- **Robinson 2024** — Hypertrophy improves as sets approach failure; strength similar across a wide RIR range. [doi](https://doi.org/10.1007/s40279-024-02069-2)
- **Refalo 2024** — Trained lifters, 8 weeks: failure vs 1–2 RIR gave similar hypertrophy. [doi](https://doi.org/10.1080/02640414.2024.2321021)
- **Grgic 2022** — Failure vs non-failure: similar strength and hypertrophy. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9068575/)
- **Zourdos 2016** — RIR-based RPE scale. [doi](https://doi.org/10.1519/JSC.0000000000001049)
- **Helms 2016** — Applying the RIR-based RPE scale. [doi](https://doi.org/10.1519/SSC.0000000000000218)
- **Halperin 2022** — People tend to underestimate reps left; accuracy improves near failure. [doi](https://doi.org/10.1007/s40279-021-01559-x)

**Range of motion and muscle length**
- **Wolf 2023** — Lengthened partials ≥ full ROM > short partials for hypertrophy (small pooled effect). [doi](https://doi.org/10.47206/ijsc.v3i1.182)
- **Wolf 2026** — Long-muscle-length training may produce more longitudinal growth (size and fascicle length). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC12869050/)
- **Pedrosa 2021** — Partial ROM at long lengths favorable for quadriceps adaptations. [doi](https://doi.org/10.1080/17461391.2021.1927199)
- **Maeo 2023** — Overhead triceps extensions: ~40% more triceps growth than neutral position. [doi](https://doi.org/10.1080/17461391.2022.2100279)
- **Kassiano 2023** — Calves: lengthened partials outperform full and short partials. [doi](https://doi.org/10.1519/JSC.0000000000004460)

**Rest, tempo, exercise variation, progression**
- **Singer 2024** — Rest >60 s slightly better for hypertrophy; little added beyond ~90 s. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11349676/)
- **Schoenfeld 2016** — 3 min vs 1 min rest: more strength and hypertrophy in trained men. [doi](https://doi.org/10.1519/JSC.0000000000001272)
- **Schoenfeld 2015a** — Rep durations 0.5–8 s give similar hypertrophy. [doi](https://doi.org/10.1007/s40279-015-0304-0)
- **Kassiano 2022** — Systematic exercise variation helps; excessive/random variation can hurt. [doi](https://doi.org/10.1519/JSC.0000000000004258)
- **Plotkin 2022** — Progressing reps or progressing load: similar outcomes. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9528903/)

**Minimum dose, maintenance, time efficiency, mechanisms**
- **Androulakis-Korakakis 2020** — Minimum dose for strength in trained men: 1 set of 6–12 reps at 70–85% 1RM, 2–3×/week. [doi](https://doi.org/10.1007/s40279-019-01236-0)
- **Bickel 2011** — Reduced doses retain adaptations for months in young adults; older adults need more. [doi](https://doi.org/10.1249/MSS.0b013e318207c15d)
- **Spiering 2021** — Minimal dose to maintain strength and endurance over time. [doi](https://doi.org/10.1519/JSC.0000000000003964)
- **Iversen 2021** — Designing time-efficient programs (supersets, compounds, etc.). [doi](https://doi.org/10.1007/s40279-021-01490-1)
- **Schoenfeld 2010** — Mechanisms of hypertrophy (mechanical tension as primary driver). [doi](https://doi.org/10.1519/JSC.0b013e3181e840f3)
- **Damas 2016** — MPS tracks hypertrophy only after muscle damage subsides; soreness is not the goal. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5023708/)

## 7. Planning, periodization and autoregulation

- **Williams 2017** — Periodized > non-periodized for maximal strength. [doi](https://doi.org/10.1007/s40279-017-0734-y)
- **Moesgaard 2022** — Volume-equated: periodization does not improve hypertrophy; small strength benefit. [doi](https://doi.org/10.1007/s40279-021-01636-1)
- **Grgic 2017** — Linear vs daily undulating: similar hypertrophy. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5571788/)
- **Hickmott 2022** — Load and volume autoregulation for strength and hypertrophy. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8762534/)
- **Helms 2018** — RPE vs %1RM loading in matched programs. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5877330/)
- **Jukic 2023** — Velocity-loss thresholds to dose fatigue. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9807551/)
- **Coleman 2024** — A 1-week training cessation mid-program did not impair hypertrophy but cost some strength. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10809978/)
- **Schumann 2022** — Concurrent aerobic training does not impair hypertrophy or maximal strength; it can impair explosive strength, especially same-session. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8891239/)
- **Psilander 2019** — Training, detraining and retraining: strength, hypertrophy, myonuclei. [doi](https://doi.org/10.1152/japplphysiol.00917.2018)
- **Cumming 2024** — Myonuclei are retained during detraining, but retraining responses were not clearly superior. [doi](https://doi.org/10.1113/JP285675)
- **Foster 2001** — Session-RPE (RPE × minutes) to monitor training load. [PubMed](https://pubmed.ncbi.nlm.nih.gov/11708692/)
- **Impellizzeri 2020** — Conceptual and statistical pitfalls of the acute:chronic workload ratio. [doi](https://doi.org/10.1123/ijspp.2019-0864)

## 8. Nutrition

> Extended in [library 07](07_nutrition_adherence_evidence.md): e.g. protein in a deficit (`Refalo 2025`, which library 07 treats as superseding `Helms 2014b`), lean-gain rates (`Trexler 2026`), adherence and monitoring.

**Protein**
- **Morton 2018** — Protein's benefit on RT gains plateaus ~1.62 g/kg/day (CI to ~2.2). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5867436/)
- **Nunes 2022** — ≥1.6 g/kg/day under 65 with RT; 1.2–1.59 g/kg/day at ≥65. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8978023/)
- **Tagawa 2020** — Dose-response of protein intake and lean mass. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7727026/)
- **Helms 2014b** — Lean trained athletes in deficit: 2.3–3.1 g/kg FFM. [doi](https://doi.org/10.1123/ijsnem.2013-0054)
- **Hector 2018** — Weight loss in athletes: 1.6–2.4 g/kg/day. [doi](https://doi.org/10.1123/ijsnem.2017-0273)
- **Schoenfeld & Aragon 2018** — ~0.4–0.55 g/kg per meal across ≥4 meals. [doi](https://doi.org/10.1186/s12970-018-0215-1)
- **Trommelen 2023** — 100 g produced a larger, longer anabolic response than 25 g: no strict per-meal ceiling. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10772463/)
- **Schoenfeld 2013** — Protein timing matters little once daily total is matched. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3879660/)
- **Trommelen 2016** — Pre-sleep protein to support adaptation. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5188418/)
- **Hevia-Larraín 2021** — High-protein vegan diet = omnivorous diet for RT gains (protein-matched, 1.6 g/kg). [doi](https://doi.org/10.1007/s40279-021-01434-9)
- **Antonio 2016** — ~3 g/kg/day for one year: no harmful effects in healthy trained men. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5078648/)

**Carbohydrate, fat, diet patterns**
- **Escobar 2016** — Carbohydrate needs for resistance exercise are lower than often recommended. [doi](https://doi.org/10.1017/S0007114516003949)
- **Henselmans 2022** — More carbohydrate rarely improves resistance training performance. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8878406/)
- **Whittaker 2021** — Low-fat diets associated with ~10–15% lower testosterone in men. [doi](https://doi.org/10.1016/j.jsbmb.2021.105878)
- **Ashtary-Larky 2022** — Ketogenic diets, activity and body composition. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9244428/)
- **Schoenfeld 2015b** — Meal frequency does not meaningfully change fat loss at equal energy. [doi](https://doi.org/10.1093/nutrit/nuu017)
- **Moro 2016** — 16/8 time-restricted feeding in trained men: fat loss with FFM and strength maintained. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5064803/)

## 9. Supplements

- **Kreider 2017** (ISSN creatine). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5469049/)
- **Antonio 2021** — Creatine myths and misconceptions. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7871530/)
- **Wang 2026** — Creatine + RT (63 studies, n=1,489): ↑strength (g≈0.55), ↑lean mass (g≈0.30), no effect on fat mass. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC13600305/)
- **Burke 2023** — Creatine + RT on regional hypertrophy. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10180745/)
- **Pashayee-Khamene 2024** — Creatine protocols and body composition (GRADE, dose-response). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11268231/)
- **Guest 2021** (ISSN caffeine): 3–6 mg/kg. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7777221/)
- **Grgic 2020** — Umbrella review of 21 caffeine meta-analyses. [doi](https://doi.org/10.1136/bjsports-2018-100278)
- **Trexler 2015** (ISSN beta-alanine): useful for ~1–4 min efforts. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4501114/)
- **Rathmacher 2025** (ISSN HMB): benefit in already-trained people remains debated. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11740297/)

## 10. Recovery, sleep and stress

- **Nedeltcheva 2010** — In a deficit, 5.5 h vs 8.5 h sleep: ~55% less fat lost, ~60% more FFM lost. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC2951287/)
- **Lamon 2021** — One night of total sleep deprivation: −18% muscle protein synthesis. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7785053/)
- **Leproult 2011** — One week of 5 h sleep lowered daytime testosterone 10–15% in young men. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4445839/)
- **Knowles 2018** — Inadequate sleep and muscle strength. [doi](https://doi.org/10.1016/j.jsams.2018.01.012)
- **Morán-Navarro 2017** — Training to failure lengthens recovery vs not to failure. [doi](https://doi.org/10.1007/s00421-017-3725-7)
- **Pareja-Blanco 2017** — Acute and delayed response to failure vs non-failure. [doi](https://doi.org/10.1111/cpf.12348)
- **Dupuy 2018** — Massage is the most effective modality for DOMS and perceived fatigue. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5932411/)
- **Davis 2020** — Sports massage: helps flexibility and DOMS, not performance. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7228568/)
- **Afonso 2021** — Post-exercise stretching does not speed recovery. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8133317/)
- **Roberts 2015** — Post-exercise cold water immersion blunted 12-week muscle and strength gains. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4594298/)
- **Piñero 2024** — Meta-analysis: post-exercise cold water immersion attenuates hypertrophy. [doi](https://doi.org/10.1002/ejsc.12074)
- **Lilja 2018** — High-dose ibuprofen blunted hypertrophy in young adults. [doi](https://doi.org/10.1111/apha.12948)
- **Parr 2014** — Alcohol after training reduced MPS by 24–37% even with protein. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3922864/)
- **Stults-Kolehmainen 2012** — Chronic psychological stress slows muscular recovery. [doi](https://doi.org/10.1249/MSS.0b013e31825f67a0)
- **Bartholomew 2008** — Stressful life events reduce strength gains. [doi](https://doi.org/10.1519/JSC.0b013e318173d0bf)

## 11. Cardio, daily activity and health

- **Momma 2022** — 30–60 min/week of muscle strengthening: ~10–20% lower mortality and NCD risk. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9209691/)
- **Paluch 2022** — Daily steps and all-cause mortality (15 cohorts). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9289978/)
- **Ding 2025** — ~7,000 steps/day linked to clinically meaningful improvements; inflection ~5,000–7,000. [doi](https://doi.org/10.1016/S2468-2667(25)00164-1)
- **Wewege 2017** — HIIT ≈ moderate continuous training for fat loss, in less time. [doi](https://doi.org/10.1111/obr.12532)
- **Viana 2019** — Interval training: slightly greater fat loss than continuous; small absolute difference. [doi](https://doi.org/10.1136/bjsports-2018-099928)
- **Schoenfeld 2014** — Fasted vs fed cardio: same fat loss in a deficit. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4242477/)
- **Pontzer 2016** — Constrained total energy expenditure: exercise alone is a weak fat-loss tool. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4803033/)

## 12. Women

- **Roberts 2020b** — Similar relative hypertrophy to men; greater relative upper-body strength gains. [doi](https://doi.org/10.1519/JSC.0000000000003521)
- **Nuzzo 2023** — Narrative review of sex differences in strength training. [doi](https://doi.org/10.1519/JSC.0000000000004329)
- **McNulty 2020** — Menstrual cycle phase effects on performance are trivial and low-certainty. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7497427/)
- **Colenso-Semple 2023** — No evidence that cycle phase changes strength or RT adaptations. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10076834/)
- **Elliott-Sale 2020** — Oral contraceptives and exercise performance. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7497464/)
- **Nolan 2024** — Hormonal contraceptives do not appear to compromise RT adaptations. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10798924/)

## 13. Measuring body composition

- **Tinsley 2021** — Validation of DXA, BIA, skinfolds and others vs a 5-component model. [doi](https://doi.org/10.1017/S0007114520003578)
- **Nana 2015** — Standardized DXA protocol for athletes. [doi](https://doi.org/10.1123/ijsnem.2013-0228)
- **Kasper 2021** — Skinfolds (raw mm, same assessor) are practical for tracking change. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8065383/)

---

## 14. Maintaining this library

- Add new evidence only with a resolvable PubMed/DOI link, the key (`Author Year`), and a one-line finding. Re-check the record in PubMed/Crossref; never cite from memory.
- When a new source changes a rule, update the matching file in `.claude/skills/training-planning/references/` and its evidence tag in the same change.
- Changes that would alter recovery-index weights are ruleset changes (`rulesets/`, TRD §6: semver bump + parity fixtures). Propose them; do not apply them from the skill.
