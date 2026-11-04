# Evidence Library: Physiotherapy, Injury Rehabilitation & Physical Recovery

**Project:** Not_name_fit_app
**Date:** October 30, 2026
**Scope:** Peer-reviewed evidence and clinical guidelines on musculoskeletal (MSK) physiotherapy: pain science, acute and muscle injuries, tendinopathy, the body regions most often hurt by the app's users, injury prevention, recovery after training, return to training, red flags, app-delivered physiotherapy, and the Colombian regulatory frame for offering any of this in the app.
**Companion to:** [05_natural_training_evidence.md](05_natural_training_evidence.md) (training, nutrition, sleep). Recovery modalities already listed there (`Dupuy 2018`, `Davis 2020`, `Afonso 2021`, `Roberts 2015`, `Piñero 2024`, `Lilja 2018`, `Impellizzeri 2020`, `Damas 2016`) are cited by key and not repeated. Also builds on [04_fatigue_monitoring_research.md](04_fatigue_monitoring_research.md).
**Used by:** the `training-planning` skill's safety and recovery references, the `training-coach` agent, and any physiotherapy feature on `feat/fisio_test`.

---

## 1. How this library was built

- Every scientific entry was resolved against **PubMed E-utilities** on 2026-10-30 (one record found through Crossref, then confirmed in PubMed). Titles, years, journals and DOIs match the index records. Findings come from the indexed abstracts.
- Web searches (October 2026) were used to find what is new since 2024: the 2024–2025 JOSPT guidelines (Achilles, rotator cuff, hip OA), the 2026 BJSM blood-flow-restriction meta-analysis, the 2025 cold-water-immersion network meta-analysis, the 2025 ACWR meta-analysis, the 2025 CHAMP rhabdomyolysis guideline, Colombia's Resolución 1644 de 2026 and the FDA's 2026 General Wellness guidance.
- **Clinical practice guidelines (CPGs)** were summarized from their abstracts plus secondary summaries. Read the full text before quoting a recommendation grade.
- Links: `pmc.ncbi.nlm.nih.gov` = free full text; `doi.org` = publisher page (may be paywalled). Regulatory entries link to official texts where available; the two that rely on secondary sources are marked **[Secondary]**.
- Tags as in 05: `[Consensus]` `[Meta-analysis]` `[RCT]` `[Heuristic]`.
- **Limitations:** most rehabilitation trials are small and short, and recruit athletes or older adults with osteoarthritis, not 25–45-year-old recreational lifters. Few trials test what an app can deliver without a clinician. Many guideline statements (e.g. ACL return-to-sport criteria) are expert consensus, not trial results.
- **Scope of practice:** physiotherapy is a regulated profession in Colombia (`Ley 528 de 1999`). This library informs product design and coach guardrails. It is not a treatment protocol.

---

## 2. Key takeaways

1. **Active care beats passive care.** Modern MSK guidelines agree on education, exercise and staying active. Manual therapy, electrotherapy, taping and ultrasound are adjuncts at most (`Lin 2020` · `Hayden 2021` · `Desmeules 2025` · `Vuurberg 2018` · `Parreira 2014`).
2. **Rest is not the treatment.** Starting rehabilitation 2 days after a muscle strain instead of 9 shortened return to sport (`Bayer 2017`). Five days of immobilization cost ~9% of strength (`Wall 2014`).
3. **Some pain during rehab exercise is acceptable.** Painful exercise was slightly better in the short term and no worse later (`Smith 2017`). Pain-threshold hamstring rehab kept more strength than pain-free rehab (`Hickey 2020`). Continuing activity under a pain-monitoring model did not harm Achilles tendons (`Silbernagel 2007`).
4. **Scan findings are common in people without pain** (`Brinjikji 2015` · `Girish 2011`). Lumbar flexion while lifting is not an established cause of back pain (`Saraceni 2020`). Fear-inducing structural language is a risk in itself.
5. **Exercise matches several common surgeries.** Subacromial decompression did no better than placebo surgery (`Beard 2018` · `Paavola 2018`). Partial meniscectomy for degenerative tears matched sham surgery and exercise (`Sihvonen 2013` · `Kise 2016` · `Berg 2025`). After an ACL tear, rehab plus optional later reconstruction matched early reconstruction (`Frobell 2010`).
6. **Strength training is the best injury-prevention tool** (`Lauersen 2014` · `Lauersen 2018`). Stretching prevents nothing (`Lauersen 2014`). Specific programs work: Nordic hamstring curls (`van Dyk 2019`), FIFA 11+ (`Thorborg 2017`), ACL programs (`Webster 2018`).
7. **Lifting is relatively safe.** Weight-training sports have low injury rates compared with team sports (`Keogh 2017`), and CrossFit is comparable to other strength training (`Klimek 2018`). The shoulder, lower back and knee are hurt most often. Supervision and sudden load jumps matter (`Mehrab 2023` · `Bonilla 2022`).
8. **Recovery tools have small, short-lived effects.** None replaces sleep, load management and nutrition. Massage helps soreness most (`Dupuy 2018`). Cold water helps soreness but blunts hypertrophy when used after lifting (`Moore 2022` · `Roberts 2015` · `Piñero 2024`). Compression helps a little (`Brown 2017`). Foam rolling is better as a warm-up (`Wiewelhove 2019`). Massage guns give only short-term range of motion (`Ferreira 2023`).
9. **App-delivered physiotherapy works modestly.** An app added to usual care had a small effect (`Sandal 2021`). Digital and remote programs matched in-person physiotherapy when clinicians were involved (`Cui 2023` · `Hinman 2024`). Apps with remote support improve adherence (`Lambert 2017`), but most back-pain apps are low quality (`Machado 2016`).
10. **Regulation draws a clear line.** In Colombia, general health orientation and education are *teleorientación* and need no licence (*habilitación*) under `Resolución 1644 de 2026`. Individual clinical assessment and remote clinical follow-up are telemedicine (*teleconsulta* / *telemonitoreo*), which requires a licensed (*habilitado*) provider. AI may support care but "en ningún caso … podrá sustituir el juicio clínico" (Art. 23). Today's app, a wellness coach that refers people on, sits on the *teleorientación* side. A "fisio" feature that assesses injuries or prescribes rehab would cross into telemedicine.

---

## 3. Practical consensus (rules the coach and features can build on)

| Situation | Evidence-based default | Key sources |
|---|---|---|
| New soft-tissue injury (sprain, strain, knock) | **PEACE** first days (Protect 1–3 days, Elevate, Avoid anti-inflammatory modalities, Compress, Educate), then **LOVE** (Load, Optimism, Vascularisation, Exercise). Ice/RICE: insufficient evidence either way | `Dubois 2020` · `van den Bekerom 2012` |
| When to start loading after a muscle strain | Early (~day 2), graded, as tolerated. Same rehab started at day 2 vs day 9: median 62.5 vs 83 days to return to sport, no extra reinjury | `Bayer 2017` · `Askling 2013` · `Hickey 2020` |
| Training a painful area | Pain-monitoring model: pain up to ~5/10 during activity is allowed if it settles by the next morning and does not rise week to week `[Heuristic: protocol from a supervised Achilles cohort]` | `Silbernagel 2007` · `Smith 2017` |
| Tendon pain | ≥12 weeks of progressive loading. Heavy slow resistance (HSR) ≈ eccentrics, with better adherence for HSR. Isometrics are not superior. Corticosteroid injections relieve short-term but give worse outcomes at 1 year for the elbow | `Beyer 2015` · `Clifford 2020` · `Coombes 2013` · `Chimenti 2024` · `Desmeules 2025` |
| Non-specific low back pain | Stay active. Any exercise the person will do (Pilates, motor control, resistance and aerobic training rank similarly). Education. No routine imaging | `Hayden 2021` · `Owen 2020` · `George 2021` · `WHO 2023` |
| Preventing injuries | Strength training (risk to <1/3), proprioception and multi-component programs. Stretching: no effect | `Lauersen 2014` · `Lauersen 2018` |
| Preventing low-back-pain recurrence | Exercise, alone or with education. Back belts, insoles and education alone do not work | `Steffens 2016` · `de Campos 2021` |
| Load progression | Avoid spikes relative to the recent norm. ACWR shows associations, not prediction | `Soligard 2016` · `Gabbett 2016` · `Qin 2025` · `Impellizzeri 2020` |
| Cost of stopping | 5 days immobilized: −3.5% quadriceps size, −9% strength. 14 days: −8.4%, −23%. Keep training everything that does not hurt | `Wall 2014` |
| Nutrition while injured | Balanced diet with enough energy and protein. Extra protein does not prevent disuse atrophy. Creatine may help regain muscle during rehab training | `Tipton 2015` · `Hughes 2024` · `Hespel 2001` |
| Return to sport | Criteria-based, shared decision. A continuum: participation → sport → performance | `Ardern 2016` · `Kotsifaki 2023` |
| Recovery after training | Sleep, food and load first. Massage for soreness. Cold water only when tomorrow's performance matters more than hypertrophy | `Dupuy 2018` · `Moore 2022` · `Piñero 2024` |

---

## 4. Principles of modern musculoskeletal care

- **Raja 2020** (IASP revised definition of pain): "An unpleasant sensory and emotional experience associated with, or resembling that associated with, actual or potential tissue damage." Pain and nociception are different phenomena. Pain is shaped by biological, psychological and social factors. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7680716/)
- **Lin 2020** — 11 recommendations consistent across high-quality MSK guidelines: patient-centred care; screen for serious pathology; assess psychosocial factors; discourage routine imaging; physical examination; monitor progress; education; physical activity/exercise; manual therapy only as an adjunct; high-quality non-surgical care before surgery; try to keep people at work. [doi](https://doi.org/10.1136/bjsports-2018-099878)
- **Brinjikji 2015** — Spine imaging in people *without* pain: disc degeneration in 37% at age 20 rising to 96% at 80; protrusions and annular fissures also common. Many findings are normal ageing. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4464797/)
- **Girish 2011** — 96% of 51 asymptomatic men had at least one shoulder ultrasound abnormality (bursal thickening, AC-joint OA, supraspinatus tendinosis). [doi](https://doi.org/10.2214/AJR.11.6971)
- **Saraceni 2020** — Low-quality evidence that greater lumbar flexion while lifting is *not* a risk factor for back-pain onset or persistence. [doi](https://doi.org/10.2519/jospt.2020.9218)
- **Smith 2017** — Exercising into pain gave a small short-term benefit over pain-free exercise for chronic MSK pain, with no difference later. Pain "need not be a barrier." [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5739826/)
- **Geneen 2017** (Cochrane overview) — Physical activity and exercise for chronic pain: few adverse events; may improve pain severity, function and quality of life. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5461882/)
- **Rice 2019** — Exercise-induced hypoalgesia: a single session lowers pain sensitivity in pain-free people; the response is variable and sometimes blunted in chronic pain. [doi](https://doi.org/10.1016/j.jpain.2019.03.005)
- **Siddall 2022** — Pain neuroscience education (PNE) plus exercise beat exercise alone in the short term for pain, disability, kinesiophobia and catastrophizing (low-to-moderate certainty). [doi](https://doi.org/10.1097/j.pain.0000000000002308)
- **Bülow 2021** — PNE alone: safe, small-to-moderate effects on pain; low-quality evidence. [doi](https://doi.org/10.1093/pm/pnaa484)
- **Kent 2023** (RESTORE RCT, *Lancet*) — Cognitive functional therapy produced large, sustained improvements in chronic disabling low back pain at lower societal cost than usual care. [doi](https://doi.org/10.1016/S0140-6736(23)00441-5)

**Language rule `[Heuristic]`:** avoid structural, fear-inducing phrases ("degenerated disc", "bone on bone", "bad posture", "your back is fragile"). Reassure, explain that pain is not a damage meter, and encourage movement. This follows `Lin 2020`, `Brinjikji 2015` and the PNE evidence.

---

## 5. Acute injuries, muscle injuries and staying active

- **Dubois 2020** — PEACE & LOVE: replaces RICE with a framework that adds education, avoids anti-inflammatory modalities early, and emphasises progressive load, optimism and cardiovascular activity. Expert framework; components vary in evidence. [doi](https://doi.org/10.1136/bjsports-2019-101253)
- **van den Bekerom 2012** — Insufficient RCT evidence to determine the effectiveness of RICE for acute ankle sprains. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3396304/)
- **Doherty 2017** — Acute ankle sprain overview: strong evidence for NSAIDs and early mobilisation; moderate for exercise and manual therapy; insufficient for ultrasound. Exercise and bracing prevent chronic instability. (Medication is a medical decision, outside the coach's scope.) [doi](https://doi.org/10.1136/bjsports-2016-096178)
- **Vuurberg 2018** — Ankle sprain guideline: supervised exercise-based programs over passive modalities; surgery only after failed comprehensive rehab; braces to prevent recurrence. [doi](https://doi.org/10.1136/bjsports-2017-098106)
- **Mueller-Wohlfahrt 2013** (Munich consensus) and **Pollock 2014** (British Athletics Muscle Injury Classification, grades 0–4 by site) — shared terminology for muscle injuries. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3607100/) · [doi](https://doi.org/10.1136/bjsports-2013-093302)
- **Bayer 2017** (*NEJM* letter, RCT) — 50 recreational athletes with acute thigh or calf strains: the same program started at day 2 vs day 9 shortened return to sport (median 62.5 vs 83 days), with no increase in reinjury. [doi](https://doi.org/10.1056/NEJMc1708134)
- **Askling 2013** — Lengthening-type (L-protocol) hamstring rehab beat conventional exercises: sprint-type injuries 23 vs 41 days, stretch-type 43 vs 74 days. [doi](https://doi.org/10.1136/bjsports-2013-092165)
- **Hickey 2020** — Pain-threshold vs pain-free hamstring rehab: same return-to-play time, but better strength recovery and fascicle length with pain-threshold. [doi](https://doi.org/10.2519/jospt.2020.8895)
- **Wall 2014** — Young men, one leg immobilized: quadriceps cross-sectional area −3.5% (5 d) and −8.4% (14 d); strength −9.0% and −22.9%. [doi](https://doi.org/10.1111/apha.12190)
- **Hughes 2017** — Low-load blood-flow-restriction (BFR) training in MSK rehab: more effective than low-load training, less effective than heavy loads for strength. [doi](https://doi.org/10.1136/bjsports-2016-097071)
- **Ferlito 2026** (*BJSM*, 45 RCTs, 1,652 patients) — Low-load BFR vs low-load: better strength and disability (low certainty). Vs heavy loads: no clear strength difference (moderate certainty). Adverse events similar but inconsistently reported. Useful when heavy loading is not tolerated. [doi](https://doi.org/10.1136/bjsports-2025-111452)
- **Patterson 2019** — BFR methodology and safety: cuff pressure set individually from limb occlusion pressure, plus screening. (Its "position stand" label was later removed by corrigendum.) [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6530612/)
- **Tipton 2015** — Nutrition for injured exercisers: avoid energy deficits that worsen muscle loss, ensure adequate protein, eat a balanced whole-food diet; weak evidence for omega-3 and creatine. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4672013/)
- **Hughes 2024** — Meta-analysis: insufficient evidence that protein or amino-acid supplements prevent immobilization-induced muscle loss. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11140175/)
- **Hespel 2001** — Creatine increased muscle regrowth during rehabilitation strength training after immobilization. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC2278864/)
- **Shaw 2017** — 15 g vitamin-C-enriched gelatin 1 h before intermittent exercise doubled a blood marker of collagen synthesis. Mechanistic only; no injury outcomes. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5183725/)
- **CHAMP 2025** — Clinical Practice Guideline for exertional rhabdomyolysis (US Uniformed Services University): risk-stratify; high-risk markers include delayed recovery after 1–2 weeks of restriction and persistently raised CK; low-risk patients return gradually. [PDF](https://champ.usuhs.edu/sites/default/files/2025-09/WHEC_Clinical_Practice_Guidelines_ER.pdf)

---

## 6. Tendinopathy

- **Scott 2020** (ICON 2019) — Use "tendinopathy" for persistent tendon pain and loss of function related to loading. [doi](https://doi.org/10.1136/bjsports-2019-100885)
- **Malliaras 2013** — Achilles and patellar loading programs (eccentric, heavy slow resistance and others): no clear superiority of eccentric-only work. [doi](https://doi.org/10.1007/s40279-013-0019-z)
- **Beyer 2015** (RCT) — Achilles: heavy slow resistance = eccentric training at 52 weeks; adherence was higher with HSR (92% vs 78%). [doi](https://doi.org/10.1177/0363546515584760)
- **Kongsgaard 2009** (RCT) — Patellar: HSR and eccentric squats kept their gains at 6 months; corticosteroid injections helped short-term but deteriorated. Satisfaction was highest with HSR. [doi](https://doi.org/10.1111/j.1600-0838.2009.00949.x)
- **Challoumas 2021** (network meta-analysis) — Patellar: eccentric loading remains first line; moderate slow resistance is promising. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8634001/)
- **Rio 2015** — Isometrics gave ~45 min of pain relief in patellar tendinopathy (n = 6 volleyball players). [doi](https://doi.org/10.1136/bjsports-2014-094386)
- **Clifford 2020** — Meta-analysis: isometrics not superior to isotonic exercise for chronic tendinopathy (limited evidence). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7406028/)
- **Silbernagel 2007** (RCT) — Achilles: continued running and jumping under a pain-monitoring model caused no harm and outcomes improved. [doi](https://doi.org/10.1177/0363546506298279)
- **Coombes 2010** (*Lancet*) — Corticosteroid injections reduce pain short-term, but the effect reverses at intermediate and long term (clearest for lateral elbow pain). [doi](https://doi.org/10.1016/S0140-6736(10)61160-9)
- **Coombes 2013** (*JAMA*, RCT) — Lateral elbow: corticosteroid vs placebo injection gave worse outcomes at 1 year; physiotherapy made no significant difference at 1 year. [doi](https://doi.org/10.1001/jama.2013.129)
- **Guidelines:** Achilles CPG 2024 revision (`Chimenti 2024`) [doi](https://doi.org/10.2519/jospt.2024.0302) · earlier 2018 version (`Martin 2018`) [doi](https://doi.org/10.2519/jospt.2018.0302) · Rotator cuff tendinopathy CPG 2025 (`Desmeules 2025`): exercise is the core treatment; imaging not first-line; return to sport based on load tolerance [doi](https://doi.org/10.2519/jospt.2025.13182).

---

## 7. By body region

The most common injury sites in weight training and CrossFit are the **shoulder, lower back and knee** (`Keogh 2017` · `Mehrab 2023` · `Klimek 2018`). These are the app's `PAIN_AREA_IDS` (`front/src/pain/types.ts`).

### 7.1 Lower back

- **Hartvigsen 2018** (*Lancet*) — Low back pain is the leading cause of disability worldwide; most is non-specific. [doi](https://doi.org/10.1016/S0140-6736(18)30480-X)
- **Foster 2018** (*Lancet*) — Guidelines agree on a biopsychosocial approach: education for self-management, resuming normal activity and exercise, psychological programmes for persistent pain, and prudent use of medication, imaging and surgery. In practice, imaging, rest, opioids, spinal injections and surgery are overused. [doi](https://doi.org/10.1016/S0140-6736(18)30489-6)
- **Hayden 2021** (Cochrane) — Moderate-certainty evidence that exercise probably reduces chronic low back pain compared with no treatment, usual care or placebo; the effect on function is small. Compared with other conservative treatments, differences are small. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8477273/)
- **Owen 2020** (network meta-analysis) — Pilates, motor control, resistance and aerobic training ranked highest; exercise may beat hands-on therapy (low quality). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7588406/)
- **George 2021** — JOSPT CPG for acute and chronic low back pain (2021 revision). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10508241/)
- **WHO 2023** — Guideline for chronic primary low back pain in adults (primary/community care): conditional recommendations for structured exercise, education, spinal manipulation, needling, CBT and judicious NSAIDs; against opioids. [WHO](https://www.who.int/news/item/07-12-2023-who-releases-guidelines-on-chronic-low-back-pain)
- **Steffens 2016** (*JAMA Intern Med*) — Exercise, alone or with education, prevents low back pain; education alone, back belts and insoles do not. [doi](https://doi.org/10.1001/jamainternmed.2015.7431)
- **de Campos 2021** — Exercise programs reduce future low-back-pain intensity and disability (moderate quality). [doi](https://doi.org/10.1136/bjsports-2019-101436)
- See also `Kent 2023` and `Saraceni 2020` (§4) and spinal red flags (§11).

### 7.2 Neck

- **Blanpied 2017** — Neck pain CPG: exercise plus manual therapy by classification. [doi](https://doi.org/10.2519/jospt.2017.0302)
- **Rushton 2023** — IFOMPT framework for screening vascular pathology of the neck (§11). [doi](https://doi.org/10.2519/jospt.2022.11147)

### 7.3 Shoulder

- **Desmeules 2025** — Rotator cuff tendinopathy CPG (see §6). [doi](https://doi.org/10.2519/jospt.2025.13182)
- **Beard 2018** (CSAW, *Lancet*) — Subacromial decompression did no better than arthroscopy alone; the difference from no treatment was not clinically important. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5803129/)
- **Paavola 2018** (FIMPACT, *BMJ*) — Decompression gave no benefit over diagnostic arthroscopy at 24 months. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6052435/)
- `Girish 2011` (§4): abnormal findings are near-universal in shoulders without symptoms.

### 7.4 Knee

- **Patellofemoral pain:** `Crossley 2016` consensus: hip and knee exercise therapy is the core, combined interventions are recommended, foot orthoses help short-term and electrophysical agents are not recommended [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4975825/) · `Willy 2019` JOSPT CPG [doi](https://doi.org/10.2519/jospt.2019.0302).
- **Osteoarthritis:** `Bannuru 2019` (OARSI): structured land-based exercise (strengthening, aerobic, mind-body) and education are core [doi](https://doi.org/10.1016/j.joca.2019.06.011) · `Juhl 2014`: best programs have one aim, are supervised and run 3×/week; the effect is independent of radiographic severity [doi](https://doi.org/10.1002/art.38290) · `Skou 2017`: GLA:D education plus neuromuscular exercise, delivered nationwide [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5297181/) · `Roos 2025`: practical guide to neuromuscular exercise [doi](https://doi.org/10.2519/jospt.2025.13041).
- **Loading is safe for joints:** `Bricca 2019`: knee-loading exercise does not seem to harm cartilage in people at risk of or with OA [doi](https://doi.org/10.1136/bjsports-2017-098661) · `Alentorn-Geli 2017`: hip/knee OA prevalence was 3.5% in recreational runners, 13.3% in competitive runners and 10.2% in sedentary controls [doi](https://doi.org/10.2519/jospt.2017.7137).
- **Degenerative meniscal tears:** `Sihvonen 2013`: meniscectomy no better than sham [doi](https://doi.org/10.1056/NEJMoa1305189) · `Kise 2016`: exercise therapy matched surgery and gave more thigh strength in the short term [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4957588/) · `Berg 2025`: same at 10 years, with no difference in OA progression [doi](https://doi.org/10.1136/bjsports-2024-108644).
- **ACL:** `Frobell 2010`: rehab plus optional delayed reconstruction was not inferior to early reconstruction and avoided many surgeries [doi](https://doi.org/10.1056/NEJMoa0907797) · `van Melick 2016` rehab guideline [doi](https://doi.org/10.1136/bjsports-2015-095898) · `Kotsifaki 2023` Aspetar post-reconstruction guideline: criteria-based progression, very low certainty for most components [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11785408/) · `Webster 2018`: prevention programs halve all ACL injuries and cut non-contact ACL injuries in women by two-thirds [doi](https://doi.org/10.1002/jor.24043).

### 7.5 Hip

- **Koc 2025** — Hip OA CPG 2025 revision: exercise therapy remains the primary intervention. [doi](https://doi.org/10.2519/jospt.2025.0301)
- **Griffin 2016** (Warwick Agreement) — FAI syndrome requires symptoms, signs and imaging together; options are conservative care, physiotherapist-led rehab or surgery. [doi](https://doi.org/10.1136/bjsports-2016-096743)

### 7.6 Ankle and foot

- `Vuurberg 2018`, `Doherty 2017` (§5) · **Koc 2023** — Heel pain/plantar fasciitis CPG 2023 revision (multimodal conservative care; read the full text for grades). [doi](https://doi.org/10.2519/jospt.2023.0303)

---

## 8. Injury epidemiology and prevention for the app's users

- **Keogh 2017** — Weight-training sports have relatively low injury rates compared with common team sports. Most data are retrospective. [doi](https://doi.org/10.1007/s40279-016-0575-0)
- **Kerr 2010** — US emergency-department weight-training injuries: free-weight injuries include a larger share of fractures and dislocations (23.6% vs 9.7% on machines); a larger share of injuries in people ≥55 involve machines. [doi](https://doi.org/10.1177/0363546509351560)
- **Klimek 2018** — CrossFit injury risk is comparable to or lower than other strength training; injuries are more common without supervision. [doi](https://doi.org/10.1123/jsr.2016-0040)
- **Mehrab 2023** — CrossFit risk factors: switching between prescribed and scaled loads raises risk; longer participation protects. Novices and people ramping up load need closer supervision. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10072928/)
- **Bonilla 2022** (Colombian authors) — Gym injuries: exercise selection, technique and professional supervision as mitigation. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9565175/)
- **Lauersen 2014** — Exercise-based prevention: strength training RR 0.315 (injuries cut to <1/3), proprioception RR 0.55; stretching no effect; overuse injuries almost halved. [doi](https://doi.org/10.1136/bjsports-2013-092538)
- **Lauersen 2018** — Strength training prevention is dose-dependent and safe; more volume and intensity give more protection. [doi](https://doi.org/10.1136/bjsports-2018-099078)
- **van Dyk 2019** — Programs including the Nordic hamstring exercise halve hamstring injuries (RR 0.49). [doi](https://doi.org/10.1136/bjsports-2018-100045)
- **Thorborg 2017** — FIFA 11+ reduces football injuries by 39%. [doi](https://doi.org/10.1136/bjsports-2016-097066)
- **Behm 2016** — Stretching gives small, short-lived ROM gains. Include it in a warm-up followed by dynamic activity; effects on performance are inconsequential. [doi](https://doi.org/10.1139/apnm-2015-0235)
- **Afonso 2021b** — Strength training improves range of motion as much as stretching. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8067745/)
- **Load:** `Soligard 2016` IOC consensus on load and injury [doi](https://doi.org/10.1136/bjsports-2016-096581) · `Schwellnus 2016` load and illness [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5013087/) · `Gabbett 2016`: high chronic load protects, spikes harm [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4789704/) · `Qin 2025`: ACWR is associated with injury (lowest incidence at 0.8–1.3) but heterogeneous; "use it with caution" [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC12487117/) · `Impellizzeri 2020` critique (see 05).
- **Sleep:** `Gao 2019`: adolescents who chronically sleep poorly have more injuries (OR 1.58) [doi](https://doi.org/10.1097/BPO.0000000000001306) · `Dobrosielski 2021`: in adults, evidence does not support poor sleep as an *independent* injury risk factor [doi](https://doi.org/10.1007/s40279-020-01416-3). The app should not claim that one bad night raises injury risk.

---

## 9. Recovery after training (muscle damage and DOMS)

- **Hyldahl 2017** — The repeated bout effect: one exposure to unaccustomed (especially eccentric) exercise protects against damage from the next. This is why soreness fades as a program continues. [doi](https://doi.org/10.1249/JES.0000000000000095)
- `Damas 2016` (in 05): early muscle protein synthesis goes into repairing damage; hypertrophy tracks it only once damage subsides. Consistent progression beats novelty.

| Modality | What it does | Key sources | Fit for the app's users |
|---|---|---|---|
| Sleep, energy and protein, load management | Foundation of recovery | 05 §8, §10 | Always first |
| Massage | Most effective for DOMS and perceived fatigue | `Dupuy 2018` · `Davis 2020` (05) | Good, if accessible |
| Active recovery (light movement) | Small-to-moderate DOMS reduction | `Dupuy 2018` (05) | Free; default suggestion on red days |
| Cold-water immersion | Less soreness and CK, better power at 24 h after high-intensity exercise; after eccentric exercise only power improves. Best dose: 10–15 min at 11–15 °C for soreness, 5–10 °C for CK and neuromuscular recovery | `Bleakley 2012` · `Moore 2022` · `Wang 2025` | **Avoid right after resistance sessions when the goal is hypertrophy or recomposition**: it blunts gains (`Roberts 2015`, `Piñero 2024`) |
| Heat vs cold within 1 h | Both reduce DOMS pain at 24 h; no clear difference between them | `Wang 2021` | Heat is a reasonable option for lifters |
| Whole-body cryotherapy | Insufficient evidence | `Costello 2015` | Not worth recommending |
| Compression garments | Modest benefit, mainly strength recovery >24 h after resistance exercise | `Brown 2017` | Optional |
| Foam rolling | Minor effects; better as a warm-up than as a recovery tool | `Wiewelhove 2019` | Optional |
| Massage gun | Short-term ROM and flexibility; no benefit for strength or power performance | `Ferreira 2023` | Optional, not before heavy or explosive work |
| Post-exercise stretching | Does not speed recovery | `Afonso 2021` (05) · `Behm 2016` | Do not recommend it for recovery |
| Kinesio tape | Not supported | `Parreira 2014` | Do not recommend |
| NSAIDs | High doses blunted hypertrophy | `Lilja 2018` (05) | Medical decision; never recommended by the coach |

**Sources:** `Bleakley 2012` [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6492480/) · `Moore 2022` [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9213381/) · `Wang 2025` [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11897523/) · `Wang 2021` [doi](https://doi.org/10.1016/j.ptsp.2021.01.004) · `Costello 2015` [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC9579836/) · `Brown 2017` [doi](https://doi.org/10.1007/s40279-017-0728-9) · `Wiewelhove 2019` [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6465761/) · `Ferreira 2023` [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10532323/) · `Parreira 2014` [doi](https://doi.org/10.1016/j.jphys.2013.12.008)

---

## 10. Return to training and sport

- **Ardern 2016** (Bern consensus) — Return to sport is a continuum: return to participation → return to sport → return to performance. Decisions are shared, using the StARRT risk/tolerance framework. Supporting evidence is scarce. [doi](https://doi.org/10.1136/bjsports-2016-096278)
- **Kotsifaki 2023** — ACL: return-to-running and return-to-sport milestones are criteria-based, mostly by expert consensus. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11785408/)
- Pain-monitored progression (`Silbernagel 2007`, `Hickey 2020`) is the most transferable rule for an app: progress load when pain during activity stays tolerable and settles by the next morning. Step back when it does not.
- `[Heuristic]` After a pain area is cleared, rebuild that region's volume over 1–3 weeks rather than returning straight to the pre-injury load. This is consistent with `Soligard 2016` and `Gabbett 2016` (avoid spikes) but has not been tested as a specific rule.

---

## 11. Red flags and referral

These extend [safety-guardrails.md](../.claude/skills/training-planning/references/safety-guardrails.md) §2–3. The coach screens and refers; it never diagnoses.

| Situation | Warning signs | Action | Source |
|---|---|---|---|
| Back pain: serious spinal pathology (cancer, fracture, infection, cauda equina) | Numbness in the saddle area, new bladder/bowel change, progressive leg weakness or numbness on both sides | **Emergency (123)** | `Finucane 2020` [doi](https://doi.org/10.2519/jospt.2020.9971) |
| | History of cancer, unexplained weight loss, fever, significant trauma, constant night pain unrelieved by position | Prompt medical review | `Finucane 2020` |
| Neck pain with possible vascular cause | Sudden severe neck/head pain, dizziness, double vision, slurred speech, trouble swallowing, drop attacks, nausea, numbness, unsteadiness | **Emergency** | `Rushton 2023` |
| Ankle injury | Cannot take 4 steps (immediately and later), or bone tenderness at the back/tip of either ankle bone, the base of the 5th metatarsal or the navicular | X-ray (fracture rule) | `Bachmann 2003` [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC149439/) |
| Knee injury | Age ≥55, tenderness only at the kneecap or fibular head, cannot bend to 90°, cannot take 4 steps | X-ray (fracture rule) | `Bachmann 2004` [doi](https://doi.org/10.7326/0003-4819-140-5-200403020-00013) |
| Head knock during sport | Any suspected concussion | Stop; no same-day return; medical assessment; graded return | `Patricios 2023` [doi](https://doi.org/10.1136/bjsports-2023-106898) |
| Extreme pain/swelling and dark urine after a hard session | Possible exertional rhabdomyolysis | **Emergency** (already in guardrails §2) | `CHAMP 2025` |
| Pain persisting ~2 weeks, recurring, or with locking, instability, night pain or neurological signs | Needs an assessment | Recommend a physiotherapist or physician (the app already prompts at 14 days) | `Lin 2020` · guardrails §3 |

---

## 12. App-delivered and remote physiotherapy

- **Sandal 2021** (selfBACK, *JAMA Intern Med*, RCT) — An AI-tailored self-management app added to usual care reduced back-pain disability at 3 months (≥4-point improvement: 52% vs 39%), but the effect was small and of uncertain clinical significance. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8329791/)
- **Toelle 2019** (RCT) — A multidisciplinary back-pain app (Kaia) gave lower pain at 12 weeks than physiotherapy plus online education. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6550294/)
- **Cui 2023** (RCT) — A remote digital care program for chronic low back pain matched evidence-based in-person physiotherapy on disability. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10329005/)
- **Hinman 2024** (PEAK, *Lancet*, non-inferiority RCT) — Video telerehabilitation with a physiotherapist was non-inferior to in-person care for chronic knee pain; adverse events were similar. [doi](https://doi.org/10.1016/S0140-6736(23)02630-2)
- **Wicks 2023** — Meta-analysis: physiotherapist-led exercise telerehabilitation is non-inferior to face-to-face for older adults and may cost less. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10657214/)
- **Seron 2021** — Rapid overview: telerehabilitation is comparable to in-person care for OA, low back pain and joint replacement; evidence quality varies. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC7928601/)
- **Lambert 2017** (RCT) — An app with remote support improved home-exercise adherence over paper handouts; the clinical importance is unclear. [doi](https://doi.org/10.1016/j.jphys.2017.05.015)
- **Machado 2016** — Back-pain apps mostly pick guideline-endorsed interventions, but their quality is low and their effectiveness rarely tested. Developers should work with clinicians and patients. [doi](https://doi.org/10.1016/j.berh.2017.04.002)

**Pattern:** what works is exercise plus education plus some human contact. Standalone apps show small effects. Several positive trials evaluate commercial programs, so check conflicts of interest before citing them as independent evidence.

---

## 13. Regulatory and scope-of-practice frame (Colombia first)

- **Ley 528 de 1999** — Regulates the practice of physiotherapy and its professional ethics; practising requires a professional licence (*tarjeta profesional*). [Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=66199)
- **Resolución 1644 de 2026** (MSPS, July 31, 2026; Diario Oficial 53.618, September 7, 2026) — Replaces Resolución 2654 de 2019. [Text](https://normativa.colpensiones.gov.co/colpensiones/compilacion/docs/resolucion_minsaludps_1644_2026.htm) · [MinSalud](https://www.minsalud.gov.co/Comunicaciones/noticias/2026/Paginas/colombia-da-un-salto-historico-en-telesalud-y-telemedicina-el-ministerio-de-salud-expide-una-reglamentacion-mas-moderna.aspx)
  - *Teleorientación* (3.38, Art. 10): "Actividad informativa, de orientación y educación en salud" — counselling on promotion, prevention and self-care. The *teleorientador* "debe contar con entrenamiento previo".
  - Art. 9: teleorientación, teleapoyo and teleeducación "no requieren habilitación teniendo en cuenta que su alcance no implica la prestación de un servicio de salud."
  - Telemedicine categories requiring habilitación (under Resolución 3100 de 2019): *teleconsulta* (Art. 18), *telemonitoreo* — "la valoración y/o seguimiento clínico remoto de un usuario" (Art. 19), plus *telexperticia* and *teleconcepto*.
  - Art. 23: AI is allowed as a support tool; "En ningún caso la inteligencia artificial podrá sustituir el juicio clínico." The Ministry must issue AI guidance within 12 months.
  - Art. 24.5: messaging apps such as WhatsApp and social networks do not meet the requirements for telemedicine.
  - Informed consent, interoperability with electronic health records, and a 12-month transition for already-licensed services. **[Secondary]** [Physitrack summary](https://www.physitrack.com/es/insights/resolucion-1644-2026-telemedicina-fisioterapeutas-colombia)
- **Decreto 4725 de 2005 / INVIMA** — Software intended for diagnosis or therapy can be a medical device. INVIMA classification follows the European scheme. A 2026 INVIMA review reportedly treats wearables as non-devices when the manufacturer limits them to wellness. **[Secondary]** [Asuntos Legales](https://www.asuntoslegales.com.co/analisis/caterine-gomez-toro-4283129/los-software-medicos-en-colombia-una-deuda-regulatoria-que-ya-no-admite-espera-4283127) · [Pure Global](https://www.pureglobal.com/es/news/colombia-invima-wearable-medical-device-classification). Confirm with INVIMA or counsel before launching any assessment feature.
- **Ley 1581 de 2012** — Health data is sensitive personal data; processing it requires explicit, informed consent. The app already encrypts pain areas (`back/app/modules/pain/sync.py`, TRD §13.2).
- **FDA General Wellness guidance (January 6, 2026)** — Relevant only if the app targets the US: low-risk products intended only for general wellness fall under enforcement discretion. [FDA](https://www.fda.gov/media/90652/download)

| Feature idea | Likely category | What it requires |
|---|---|---|
| Evidence-based education on pain, load, PEACE & LOVE, recovery, when to see someone | Teleorientación / wellness | Accurate content; review by a licensed physiotherapist recommended |
| Training around pain (exercise swaps, keep other regions active) — **current behaviour** | Wellness training | No diagnosis language |
| Pain intensity and response tracking that adjusts training load for a *painful area* | **Grey zone** | Frame as training autoregulation for healthy adults, not injury treatment. Get legal review first |
| Individual injury assessment, diagnosis or rehab-program prescription by the app/AI | Telemedicine + possible medical device | Only through a licensed provider with physiotherapists. AI as support only (Art. 23) |
| Video consults or remote follow-up with partner physiotherapists | Teleconsulta / telemonitoreo | Licensed provider registered in REPS, consent, health-record integration, not via WhatsApp |

---

## 14. Mapping to the app

**Current baseline:** the check-in has `pain_reported`; `pain_areas` stores 7 regions (`shoulder`, `elbow_wrist`, `lower_back`, `hip`, `knee`, `ankle`, `other`), encrypted, with `reported_on` / `cleared_on`. `evaluation_prompted_at` fires after `EVALUATION_DAYS = 14` (`front/src/pain/painStore.ts`). `swapForPain` (`front/src/plan/adjustSession.ts`) replaces every exercise that loads a painful area. `validateProposalSafety` rejects `pain_area_conflict`. The coach refers and never diagnoses.

| # | Finding | Existing hook | Gap / opportunity | Type |
|---|---|---|---|---|
| 1 | Early graded loading beats rest; some pain is acceptable (`Bayer 2017`, `Wall 2014`, `Smith 2017`, `Silbernagel 2007`) | `swapForPain` removes all loading of the area | Total avoidance for weeks may over-protect and detrain. Option: keep the area at reduced load when pain is tolerable and settles by the next morning | Product + legal decision (grey zone, §13) |
| 2 | Pain monitoring needs intensity and a 24-h response, not a yes/no | `pain_areas` = presence only | Add 0–10 intensity, "during / after / next morning" behaviour, and the trend. This enables safer triage *and* smarter swaps | Data model (encrypted, sensitive data) |
| 3 | ~2 weeks of persistent pain → assessment (`Lin 2020`, guardrails §3) | 14-day evaluation prompt | Keep it. Add *immediate* prompts for red-flag answers (§11: spinal, neck vascular, Ottawa rules, concussion) | Guardrail |
| 4 | DOMS ≠ injury pain | Global soreness 1–5 (gap noted in 04) | Mini-triage "¿agujetas o dolor?" using the guardrails §3 table before marking a pain area | Check-in UX |
| 5 | Cold water blunts hypertrophy; recovery tools are minor | `recovery-autoregulation.md` §6 | Make modality tips goal-aware (no cold water after lifting when the goal is hypertrophy or recomp). Keep sleep and load as the main message | Coach content |
| 6 | Strength training and specific programs prevent injury (`Lauersen 2018`, `van Dyk 2019`, `Thorborg 2017`) | Plans already include strength training | Warm-up and prevention blocks for runners and football players (Nordic curls, FIFA 11+, balance work for ankles). Needs a sport field | Content + onboarding |
| 7 | Nocebo language worsens outcomes (`Lin 2020`, `Brinjikji 2015`) | `back/app/modules/coach/prompts.py` | Add copy rules: no structural diagnoses, no "bad posture", reassure, encourage movement | Coach prompt |
| 8 | Avoid load spikes after time off (`Soligard 2016`, `Gabbett 2016`) | `cleared_on` | When an area is cleared, ramp its volume back over 1–3 weeks `[Heuristic]` | Plan logic |
| 9 | Remote physiotherapy works with a human involved (`Hinman 2024`, `Cui 2023`) | Concierge pilot docs (`lean/`) | Partner physiotherapists through a licensed provider; the app stays teleorientación plus data | Business / legal |
| 10 | Coach citations | Skill references cite 05 | Add 06 keys to `safety-guardrails.md` and `recovery-autoregulation.md` | Skill update (separate change) |

---

## 15. What the app should not claim

- That it diagnoses or treats injuries, or offers "fisioterapia virtual", unless a licensed physiotherapist delivers it through a licensed service.
- That the recovery index or ACWR predicts injuries (`Impellizzeri 2020`, `Qin 2025`).
- That stretching, foam rolling, kinesio tape or massage guns prevent injury or speed tissue healing.
- That ice, RICE or complete rest is the cure.
- That posture or bending while lifting causes back pain (`Saraceni 2020`).
- That collagen, gelatin or protein supplements heal injuries or prevent disuse atrophy (`Shaw 2017` is a marker study; `Hughes 2024` found no effect).
- That one bad night of sleep raises injury risk (`Dobrosielski 2021`).

---

## 16. Open questions

- **Pain thresholds without a clinician:** the pain-monitoring model was tested in supervised Achilles patients. Is "≤5/10, settled by next morning" safe as an unsupervised default, or should the app use a lower threshold?
- **Legal classification** of pain-adaptive programming under Resolución 1644 de 2026 and Decreto 4725 de 2005 needs counsel or an INVIMA consultation.
- **Messaging:** will Colombian users accept "train through tolerable pain"? Test it in the concierge pilot before building it.
- **Sport field:** should onboarding ask for the main sport so prevention content can be targeted?

---

## 17. Maintaining this library

- Same rules as [05 §14](05_natural_training_evidence.md#14-maintaining-this-library): add evidence only with a resolvable PubMed/DOI link, the key (`Author Year`) and a one-line finding, re-checked in PubMed/Crossref.
- Before quoting a CPG grade (JOSPT, WHO, OARSI), read the full text.
- Re-check `Resolución 1644 de 2026` when the Ministry publishes its AI guidance (due by ~August 2027, Art. 23 parágrafo).
- Changes that would alter recovery-index weights or plan-safety rules are ruleset changes (`rulesets/`, TRD §6). Propose them; do not apply them from the skill.
