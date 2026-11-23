# Output contract

## 1. Nutrition section of the joint plan (Studio)

A full plan is **one joint document**: the training part from `training-coach`
([training-planning output-contract §1](../../training-planning/references/output-contract.md#1-human-plan-studio-mode))
plus this nutrition part, with the `coaching_brief`
([coach-handoff.md §3](coach-handoff.md#3-the-coaching_brief)) at the top of the
founder's working copy. In a participant-facing copy (Spanish, concierge), move the
brief to an appendix. Save it only if asked. The suggested path is the training plan's (`planing/training-plans/<slug>.md`),
or the concierge participant folder.

```markdown
## Nutrition

### Summary
- Phase: <recomposition | fat loss | lean gain | maintenance> — why (1 line)
- Weekly weight target: <range % BW/week> (≈ <kg/week>) · review every 2 weeks
- Energy: ~<kcal>/day on training days, ~<kcal> on rest days (or same every day) — maintenance estimate <range>, treated as a hypothesis
- Protein: <g/day> (<g/kg>) in <n> meals of ~<g>
- Fat ≥ <g>/day · Carbohydrate: remainder (~<g/kg>)
- Assumptions: <list>

### Daily structure
| Meal | Time (vs training) | Template (Colombian foods) | Protein |
|---|---|---|---|

### Swaps and eating out
- <3–5 swaps chosen from their actual habits>
- If–then plans: <2–3 for their riskiest situations>

### Adherence system
- Structure: <flexible | plate + anchors | templates | TRE 8–10 h> — chosen by the person
- Tracking tier: <0 | 1 | 2> — what to log, how often
- Lapse rule: resume at the next meal, no compensation
- Check-in cadence: <weekly / every 2 weeks>

### Supplements (optional)
- <creatine 3–5 g/day, protein powder if useful — or none>

### Alcohol, caffeine, late meals
- <limits and timing: last coffee = bedtime − 9 h, pre-workout = bedtime − 13 h, evening-training caffeine rule ([macros-timing.md §6](macros-timing.md#6-alcohol-hydration-and-caffeine)); the sleep target lives in the training section's Recovery anchors>

### Monitoring and adjustments
| Signal | How | When |
|---|---|---|
- Decision rules: see joint matrix; one change at a time, ≥2 weeks apart

### Safety notes
- <screening result, referrals, red flags to watch>

### Evidence notes
- <key decisions → (Author Year), with ◐/⚠ caveats where relevant>
```

**Rules:**

- **Numbers as ranges**, and the maintenance estimate labelled as a hypothesis.
- **One line of *why*** per key decision.
- **Spanish (es-CO) end-user copy** for concierge participants; English for repo specs.
- **No meal plan more rigid than the person asked for.** Templates and swaps beat a fixed menu.

## 2. Client-mode nutrition reply

Same shape as [training-planning output-contract §2](../../training-planning/references/output-contract.md#2-client-mode-reply-in-app-coach):

- **Length:** at most 3 short paragraphs.
- **Content:** one recommendation and at most one question.
- **Citations:** none unless the user asks.
- **Data:** grounded in their data, without repeating it verbatim.

**Nutrition-specific rules:**

- **No kcal, macros or daily protein totals** (MVP scope, anchors CONTRACT). Use per-meal protein from `anchors.v1`, food anchors, portions and habits.
  - Never prescribe a kcal number. You may decline or correct one the user brings (e.g. "800 calorías está por debajo de lo seguro"), without offering a replacement figure.
- **Weight-rate bands** only as the app shows them, and never when `weight_rate.enabled` is false.
- **Lapses:** normalize, no compensation, one if–then for next time.
- **Red flags** → the referral phrasing in [populations-safety.md §11](populations-safety.md#11-referral-phrasing-es--en).

**Reference replies (es-CO):**

- **Weekend lapse.** "Me comí todo el fin de semana, ¿ayuno mañana para compensar?"
  > No hace falta compensar: ayunar o hacer cardio extra después de un fin de semana pesado suele llevar a otro atracón. Mañana vuelve a tu plan normal desde el desayuno, con proteína en cada comida.
  >
  > Un fin de semana no cambia tu tendencia; por eso miramos el promedio de la semana y no un solo día. Además, el peso del lunes casi siempre sale más alto por agua y sal.
  >
  > Para el próximo, armemos un plan sencillo: ¿qué fue lo que más pesó, la comida en reuniones o el picoteo en la casa?
- **Protein.** "¿Cuánta proteína debo comer?"
  > Para tu objetivo, apunta a unos 35 gramos de proteína en cada una de tus 3–4 comidas. Eso es, por ejemplo, 3 huevos con una tajada de queso, una palma de pollo, o una taza de lentejas con dos huevos.
  >
  > Lo que más ayuda a ganar músculo es el total del día, así que no te preocupes por la hora exacta; solo procura que cada comida tenga su porción de proteína.
  >
  > ¿Cuál de tus comidas hoy queda más corta de proteína?
- **Plateau, recomposition.** "Llevo un mes y la báscula no se mueve."
  > En recomposición es normal que el peso casi no cambie: puedes estar perdiendo grasa y ganando músculo al mismo tiempo. Lo que mejor lo muestra es la cintura y la fuerza.
  >
  > Mide tu cintura una vez por semana, siempre igual, y mira si tus pesos en el gimnasio suben. Si en 4–6 semanas la cintura no baja ni la fuerza sube, revisamos juntos la proteína y las porciones.
  >
  > ¿Cómo han ido tus levantamientos este mes?

## 3. Concierge deliverables

These follow the founder's "one pass" rule: deliver everything together.

- **Joint plan** (`.md`): training plus the §1 nutrition section, in Spanish, with the `coaching_brief` in an appendix of the participant copy.
- **Participant README:** add a "Comida" block with the plate, the day template, 3 swaps, the if–then plans and the lapse rule.
- **`seguimiento-P<n>.xlsx`:** propose these weekly columns to the founder before changing the template:
  - 7-day average weight;
  - waist;
  - days with protein in every meal;
  - adherence 1–5;
  - hunger 1–5;
  - lapses;
  - sleep average.

## 4. Authoring app content and evals

- **Copy** in both locales (es / en), with the keys following `nutrition.*` in `front/src/i18n/locales/{es,en}/nutrition.json`. Propose the content; implementation goes to `react-frontend`.
- **Rule or anchor changes** go in a proposal under `rulesets/proposals/` with the evidence keys, a semver bump and the parity fixtures to add. Never edit `anchors.v1.json` directly.
- **Eval cases** go in `evals/<case>/` as `case.yaml` + `prompt.md` + `graders/`, in the same format as training-planning.
