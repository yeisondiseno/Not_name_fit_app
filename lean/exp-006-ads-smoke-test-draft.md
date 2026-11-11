# EXP-006 — Message smoke test with paid ads — DRAFT

| Field | Value |
| ----- | ----- |
| **Status** | **Idea saved 2026-11-03. Not pre-registered.** No spend and no landing page until this is moved into [`experiment-card.md`](experiment-card.md) with a new ID, fixed thresholds and a pre-registration date (Agent 24 gate) |
| **Blocked by** | Product name and social accounts. To be defined in the next session |
| **Assumptions** | A-002 vs A-019 (which promise pulls strangers) · A-010 (can we reach the segment, and at what cost) |
| **Why** | The founder can only reach their own network (EXP-001 recruitment miss). Paid ads reach strangers without that network, and they measure behavior (leaving a contact) instead of opinions |
| **Inputs** | [`survey-v1-readout.md`](survey-v1-readout.md), [`voc-001-play-reviews.md`](voc-001-play-reviews.md) |

## Design sketch

| Item | Draft |
| ---- | ----- |
| Channel | Meta ads (Instagram), Colombia, age 25–45, fitness interests. Instagram is the top content channel in the survey (7/10); TikTok was weak (1/10) |
| Arms | Two ads with the same format, budget split, landing structure and form. **Only the promise differs:** |
| Arm A (recovery) | "Te decimos cuándo entrenar fuerte, suave o descansar." |
| Arm B (consistency / time) | "Entrena constante aunque tu horario cambie: cada día te decimos qué hacer con el tiempo que tienes." |
| Landing + form | One throwaway page per arm (not the `front/` app), with a waitlist form: WhatsApp or email, plus 2–3 screener questions (age, days per week, main training type). Ley 1581 consent checkbox. UTM tag per arm |
| Privacy | Screener answers must **not** be sent to the Meta pixel or any ad platform; only an anonymous conversion event. Store leads outside the repo, like the survey CSV |
| Budget / duration | ≈ COP 150–250k, 7 days, split evenly |
| Candidate metrics | CTR per arm · landing → signup rate per arm · cost per **qualified** signup (25–45, trains ≥ 3×/week) |
| Candidate reading | B's qualified-signup rate ≥ 1.5× A's → supports A-019. A ≥ B → contradicts the survey and VOC-001, so flag to Agent 26. A cost-per-qualified-lead line comes from the target CAC (Agent 21 ops-finance, or a founder estimate) |
| Power caveat | Check the real Colombian CPC before fixing the sample. With this budget, only large differences (≈ 2×) will be detectable. Set thresholds for big gaps, not small ones |

## To pre-register (next steps, in order)

1. Product name (brand strategy session).
2. Instagram profile + Meta Business / ad account under that name.
3. Choose a landing tool that allows a UTM per arm and a custom form (for example Tally + a one-page builder). Keep it throwaway.
4. Agent 24 moves this into `experiment-card.md` as EXP-006, with fixed thresholds, sample and dates.
5. Run. Agent 25 records the result; Agent 26 reads it together with the concierge (EXP-002a) at the late-November pivot-or-persevere call.
