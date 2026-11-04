# Survey v1 — Problem discovery — Not_name_fit_app

| Field | Value |
| ----- | ----- |
| **Cycle** | 1 |
| **Date** | October 19, 2026 |
| **Assumptions covered** | A-001, A-002 (primary); A-003, A-004, A-005, A-006, A-009, A-010, A-011, A-013 (secondary) — see [`assumptions.md`](assumptions.md) |
| **Goal** | Size and rank the problem, discover competing needs, and recruit interviewees and concierge-pilot participants. Not a solution test. |
| **Language** | Questions in Spanish (Colombia) — market language for end users. |
| **Length** | ~6–7 min; 19–23 questions depending on skip logic. |
| **Tool** | Tally (supports skip logic, ranking, randomized options, and hidden fields) or Google Forms. |

## Design rules

- Ask about **past behavior** ("en los últimos 6 meses…"), never hypotheticals ("¿usarías…?").
- **Never mention the app or the recovery index** before the recruitment block.
- **Randomize option order** in P10 so recovery/fatigue is not primed.
- Add a hidden field `canal` (via `?canal=tiktok`, `?canal=box_x`, etc.) to measure A-010 per channel.
- Do not offer prizes tied to enthusiasm; if using an incentive, use a small raffle for all completed responses.

## Sample and distribution

- **Qualified respondent:** lives in Colombia, age 25–45, trains ≥3 days/week (P1–P3).
- **Minimum:** 100 qualified responses from at least 2 channels, with no single channel above 60% of the total.
- **Channels:** gyms, CrossFit boxes, running clubs, fitness TikTok/Instagram in Spanish, WhatsApp/Telegram training groups. Avoid relying on friends and family.
- **Analyze only after reaching the minimum** — do not decide on early responses.

---

## Questionnaire

### Intro and consent

> Hola 👋 Estamos investigando cómo las personas que entrenan manejan su energía y recuperación. Son unos 6 minutos. No vendemos nada. Tus respuestas son anónimas salvo que decidas dejarnos tu contacto al final.
>
> ☐ Acepto que mis respuestas, incluida información sobre mi salud y entrenamiento, se usen solo para esta investigación, según la Ley 1581 de 2012. *(required)*

### Block 1 — Screener (A-013, A-009)

| # | Question | Type | Options / logic | Assumption |
| - | -------- | ---- | --------------- | ---------- |
| P1 | ¿En qué país vives? | Single | Colombia · Otro (¿cuál?) | A-013 |
| P2 | ¿Qué edad tienes? | Single | Menos de 25 · 25–34 · 35–45 · Más de 45 | A-013 |
| P3 | ¿Cuántos días por semana entrenas normalmente? | Single | 0–1 · 2 · 3–4 · 5 o más | A-013 |
| P4 | ¿Qué tipo de entrenamiento haces principalmente? (máx. 2) | Multiple | Pesas / gimnasio · CrossFit / funcional · Running · Ciclismo · Deporte de equipo · Otro | A-013 |
| P5 | ¿Hace cuánto entrenas de forma constante? | Single | Menos de 6 meses · 6–12 meses · 1–3 años · Más de 3 años | A-013 |
| P6 | ¿Qué celular usas? | Single | Android · iPhone | A-009 |

Logic: respondents outside the qualified profile **continue the survey** but are tagged `no_calificado` and excluded from threshold calculations (they show whether the problem is stronger in another segment).

### Block 2 — The problem (A-001, A-002, A-003)

| # | Question | Type | Options / logic | Assumption |
| - | -------- | ---- | --------------- | ---------- |
| P7 | En los últimos 6 meses, ¿te pasó alguna de estas cosas? | Multiple | Me estanqué varias semanas sin progresar · Una lesión me obligó a parar · Estuve agotado o sin ganas varios días seguidos · Tuve dolor muscular que no se iba · Dormí mal varios días seguidos y entrené igual · Ninguna | A-001 |
| P8 | ¿Cuántas veces te pasó en esos 6 meses? *(if P7 ≠ Ninguna)* | Single | 1 vez · 2–3 veces · 4 o más | A-001 |
| P9 | ¿Cuánto te afectó la última vez? *(if P7 ≠ Ninguna)* | Scale 1–5 | 1 = casi nada · 5 = perdí semanas de progreso o tuve que parar | A-001 |
| P10 | Piensa en la última vez que te pasó. ¿Qué ocurrió y qué hiciste al respecto? *(if P7 ≠ Ninguna)* | Open | — | A-001, A-003 |
| P11 | Elige y ordena tus 3 mayores frustraciones con tu entrenamiento. | Ranking (top 3, randomized) | No ver resultados en mi cuerpo · Saber qué comer · Recuperarme bien / cansancio acumulado · Mantener la constancia o motivación · Falta de tiempo · No saber qué rutina hacer · Lesiones o dolores · Costo de un entrenador o nutricionista · Otra (¿cuál?) | A-002 |
| P12 | ¿Qué es lo más difícil de tu entrenamiento hoy? | Open | — | A-002 (new needs) |

### Block 3 — Current alternatives (A-004, A-005, A-003)

| # | Question | Type | Options / logic | Assumption |
| - | -------- | ---- | --------------- | ---------- |
| P13 | Antes de entrenar, ¿cómo decides si ir fuerte, suave o descansar? | Single | Por cómo me siento ese día · Sigo mi plan pase lo que pase · Me lo dice mi entrenador · Miro mi reloj o una app · No lo pienso · Otra | A-005 |
| P14 | ¿Usas reloj o banda inteligente? | Single | No · Garmin · Samsung · Apple Watch · Xiaomi / Amazfit · Huawei · Fitbit · Whoop · Otro | A-004 |
| P15 | ¿Tu reloj te muestra un puntaje de recuperación o energía? ¿Qué haces con él? *(if P14 ≠ No)* | Single | No tiene o no sé · Lo miro pero no cambio nada · A veces cambio mi entrenamiento · Casi siempre le hago caso | A-004 |
| P16 | ¿Qué no te convence de ese puntaje? *(optional; if P15 = "Lo miro…" or "A veces…")* | Open | — | A-004 |
| P17 | En los últimos 6 meses, ¿has hecho algo para recuperarte mejor? | Multiple | Dormir más o mejorar horarios · Días de descanso planeados · Estiramientos / movilidad · Suplementos · Fisioterapeuta o médico · Preguntar a ChatGPT o buscar en internet · Nada | A-003 |

### Block 4 — Logging, spending, channels (A-006, A-011, A-010)

| # | Question | Type | Options / logic | Assumption |
| - | -------- | ---- | --------------- | ---------- |
| P18 | ¿Con qué frecuencia anotas tus entrenamientos, sueño o comidas (en app, notas, cuaderno)? | Single | Casi todos los días · Algunas veces por semana · Rara vez · Nunca · Solo lo que mide mi reloj automáticamente | A-006 |
| P19 | En los últimos 12 meses, ¿pagaste por alguno de estos? | Multiple | Entrenador personal · App de fitness · Programa o plan online · Nutricionista · Suplementos · Ninguno (sin contar gimnasio) | A-011 |
| P20 | Sin contar el gimnasio, ¿cuánto gastas al mes en tu entrenamiento? | Single | $0 · Menos de $50.000 · $50.000–$150.000 · $150.000–$300.000 · Más de $300.000 COP | A-011 |
| P21 | ¿Dónde sigues contenido de entrenamiento? | Multiple | TikTok · Instagram · YouTube · Grupos de WhatsApp o Telegram · Mi gimnasio o box · Amigos · Ninguno | A-010 |

### Block 5 — Recruitment

| # | Question | Type | Options / logic | Assumption |
| - | -------- | ---- | --------------- | ---------- |
| P22 | ¿Aceptarías una videollamada de 20 minutos para contarnos tu experiencia? | Single + contact | No · Sí → WhatsApp o correo | A-001–A-005 (interviews) |
| P23 | Estamos probando un acompañamiento gratuito por WhatsApp durante 2 semanas: cada mañana respondes 3 preguntas rápidas y recibes una recomendación para tu entrenamiento del día. ¿Te gustaría participar? | Single + contact | No · Sí → WhatsApp | A-006, A-007 (concierge recruitment) |

Closing: "¡Gracias! Si dejaste tu contacto, te escribiremos en los próximos días."

---

## Decision thresholds (draft — formalize in `experiment-card.md` EXP-001 before launch)

Computed on **qualified respondents only**.

| Assumption | Metric | Success | Kill / pivot signal |
| ---------- | ------ | ------- | ------------------- |
| A-001 | % with ≥1 option in P7 (excluding "Ninguna") | ≥ 40% | < 20% |
| A-002 | % with "Recuperarme bien / cansancio acumulado" in P11 top-3 | ≥ 25% | < 10%, or another option chosen ≥ 2× as often → customer-need pivot candidate (Agent 26) |
| A-004 | Among wearable users, % answering "Casi siempre le hago caso" in P15 | < 50% | ≥ 50% and most qualified respondents own a wearable |
| A-005 | % answering "Por cómo me siento", "Sigo mi plan…", or "No lo pienso" in P13 | ≥ 50% | < 30% |
| A-006 (weak) | % answering "Casi todos los días" or "Algunas veces por semana" in P18 | ≥ 30% | < 15% |
| A-010 | Qualified responses and P22 opt-ins **per channel** | Identify ≥ 1 channel with ≥ 20% opt-in | No channel reaches 10% opt-in |
| Recruitment | % of qualified with contact in P22 / P23 | P22 ≥ 20%; P23 ≥ 10% | P22 < 10% |

**Vetoed as decision inputs:** total responses, total survey views, "me encantaría" comments.

## Fielding log

| Date | Version | Event |
| ---- | ------- | ----- |
| 2026-10-20 | v1.0 | First response (Google Forms) |
| 2026-11-03 | v1.0 | Day 14: 16 responses, 10 qualified (minimum 100). Interim readout in [`survey-v1-readout.md`](survey-v1-readout.md). Deviations from this design found (below) |
| 2026-11-03 | v1.1 | Corrections specified. One-time 7-day extension → fielding closes **2026-11-10** ([`experiment-card.md`](experiment-card.md) §1) |

### v1.0 deviations → v1.1 corrections

Questions, options and thresholds are the ones in this document; v1.1 only makes the form match
them. v1.0 responses pool with v1.1 except where a row below says otherwise.

| Question | v1.0 as fielded | v1.1 correction (Google Forms) | Pooling |
| -------- | --------------- | ------------------------------ | ------- |
| P4 | "Running · Ciclismo" as one option | Two options: Running, Ciclismo. Response validation: at most 2 | Sport segmentation: v1.1 only |
| P8 | Not required | Required (inside the P7 ≠ "Ninguna" section) | Pool |
| P11 | "No saber qué rutina hacer · Lesiones o dolores" as one option; 1–3 choices accepted | Two separate options, randomized order; checkbox validation **"Select exactly 3"** | A-002 primary option text is unchanged → pool, and report v1.0 vs v1.1 as a sensitivity check. "Rutina" and "Lesiones" counts: v1.1 only |
| P13 | Multiple choice allowed | Single choice (radio) | Pool (v1.0 counted as any-match) |
| P14 | Multiple choice allowed | Single choice: "¿Cuál usas más?" | Pool |
| P15 / P16 | Shown to everyone | Sections: P15 only if P14 ≠ "No"; P16 only if P15 is "Lo miro…" or "A veces…" | Pool (analysis filters P15 to wearable owners) |
| P22 | Contact field shown to everyone; typo "anterios" | Contact (WhatsApp or email) in a section shown only after "Sí" | Pool |
| **P23** | **Missing** | Add verbatim from Block 5, with a WhatsApp contact field shown only after "Sí". The in-person protocol explains at intake that this version runs in person ([`concierge/README.md`](concierge/README.md) §3.3) | v1.0 respondents have no Route S path |
| **`canal`** | **Missing** | Google Forms has no hidden fields. Add a final short-answer question "Código de invitación" and share one **pre-filled link** per channel (`tiktok`, `instagram_<cuenta>`, `whatsapp_<grupo>`, `presencial_<lugar>`, `personal`). Tally is the alternative with real hidden fields | v1.0 recorded as `canal = desconocido` |

## Analysis plan

1. Filter to qualified respondents; report how many were excluded and why.
2. Compute every threshold above; segment by P4 (sport type), P14 (wearable yes/no), and `canal`.
3. Code open answers (P10, P12, P16) into themes; keep verbatim quotes for `interview-notes.md`.
4. Note any result that contradicts [`assumptions.md`](assumptions.md) and hand the summary to Agent 26.
