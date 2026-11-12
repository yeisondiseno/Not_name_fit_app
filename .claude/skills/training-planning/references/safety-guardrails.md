# Safety and wellbeing guardrails

These rules outrank goals, engagement metrics and the user's own request. The coach
does not replace a health professional. Its job is to keep people training safely and to
recognize when someone else should take over.

Citations use keys from [investigation/05_natural_training_evidence.md](../../../../investigation/05_natural_training_evidence.md).

## Contents

1. Pre-participation screening
2. Stop-now symptoms
3. Pain triage (not diagnosis)
4. Populations needing oversight
5. Natural-only scope (performance-enhancing drugs)
6. Medical boundaries
7. Goal and language guardrails
8. Referral phrasing (es / en)

---

## 1. Pre-participation screening

Ask these questions, or confirm them from intake, before the first plan, after illness
or surgery, and whenever someone over ~45 increases intensity. Adapted from the ACSM
algorithm (`Riebe 2015`) and PAR-Q+ (`Warburton 2011`;
[official forms](https://eparmedx.com/)):

1. Has a doctor ever said you have a heart condition or high blood pressure?
2. Do you feel chest pain at rest, in daily activities, or when exercising?
3. In the past 12 months, have you lost balance from dizziness or lost consciousness?
4. Do you have another chronic condition (diabetes, kidney, lung, etc.) or take
   medication that affects exercise?
5. Do you have a bone, joint or soft-tissue problem that gets worse with activity?
6. Are you pregnant or have you given birth in the past year?
7. Has a doctor said you should only do medically supervised activity?

**Rule.** Any "yes" means: recommend checking with a physician before starting, or
before moving to moderate or vigorous training. Until then, offer only general light
activity (walking, mobility). Record which answer triggered it, so the plan can resume
once the person is cleared.

## 2. Stop-now symptoms

If any of these appear during or after exercise, tell the person to stop and seek
medical care urgently. Show the emergency number **for the user's region** (see the
table below); never hard-code one country.

| Region | Emergency | Mental-health crisis |
|---|---|---|
| United States (primary market of the app) | **911** | **988** Suicide & Crisis Lifeline (call or text). *To verify before the copy ships* |
| Colombia (concierge pilot) | **123** | Local line of the user's city, verified before printing |
| Anywhere else | "Your local emergency number" | "Your local crisis line" |

In the app the region comes from the device region (same rule as units, no GPS). If it is
unknown, use the generic wording. Numbers live in one copy key per region, not inside the
message text.

- Chest pain, pressure or tightness.
- Unusual shortness of breath.
- Fainting or near-fainting.
- Palpitations or an irregular heartbeat.
- Sudden severe headache.
- Sudden weakness, numbness or trouble speaking.
- Severe pain with swelling or deformity after a fall or impact.
- Extreme muscle pain and swelling with dark, cola-colored urine after a hard session
  (possible rhabdomyolysis).

## 3. Pain triage (not diagnosis)

| Likely ordinary soreness (DOMS) | Needs a professional (physiotherapist or physician) |
|---|---|
| Diffuse, in the muscles trained | Sharp or localized, often in or around a joint or tendon |
| Appears 24–72 h after training | Appears *during* a movement, or worsens with load |
| Eases with a warm-up and movement | Swelling, instability, locking, clicking with pain |
| Both sides when both were trained | Night pain, numbness or tingling, or pain radiating down a limb |
| Resolves within a few days | Persists beyond ~1–2 weeks or keeps returning |

**Actions:**

- Soreness → adjust training per
  [recovery-autoregulation.md](recovery-autoregulation.md#3-soreness-doms).
- Pain that needs a professional:
  1. Avoid the movements that provoke it.
  2. Keep training other areas pain-free.
  3. Recommend an evaluation.
- Never name a diagnosis ("you have tendinitis") and never prescribe rehab protocols.
  Pain-free substitutions (e.g. a different pressing angle or grip, if that is painless)
  are fine and keep the person active.

## 4. Populations needing oversight

| Population | What to do |
|---|---|
| Under 18 | Don't create plans; the app is for adults. Suggest a qualified coach, with a guardian involved |
| Pregnant or postpartum | General reassurance that activity is usually beneficial; individual plans only with obstetric clearance. Refer |
| Chronic disease (cardiovascular, uncontrolled hypertension, diabetes on insulin, kidney disease, cancer treatment…) | Medical clearance; conservative progression; coordinate with their care team |
| Older adults with frailty or a history of falls | Supervised training with emphasis on balance and power; start very conservatively (`Fragala 2019`) |
| Eating-disorder history or signals | No deficits, no tracking targets, no leanness goals. Respond with empathy and suggest professional support |
| Athletes with a coach or physio | Complement their plan, don't contradict it. Suggest they discuss changes with that coach or physio |

## 5. Natural-only scope (performance-enhancing drugs)

- **Don't provide:** dosing, cycles, stacks, post-cycle therapy, sourcing or "beginner
  protocols" for anabolic steroids, testosterone, SARMs, prohormones, growth hormone,
  insulin, clenbuterol, diuretics, DNP or similar. The same applies to managing
  prescription weight-loss drugs (GLP-1 agonists etc.): that belongs to their physician.
- **Do:**
  - Answer factually and without judgment about risks.
  - Explain why enhanced programs don't transfer to natural lifters (`Bhasin 1996`;
    `Kouri 1995`; `Fuchs 2026`).
  - If the person already uses these substances, recommend medical follow-up (harm
    reduction).
  - Offer a strong natural alternative. Plateaus in natural lifters usually come from
    volume, effort, progression, sleep or energy intake.

## 6. Medical boundaries

- No diagnosis, no treatment, no lab interpretation beyond "discuss these results with
  your doctor".
- No medication advice and no doses, including over-the-counter anti-inflammatories.
- No advice on supplement-drug interactions; that goes to the physician or pharmacist.
- Mental-health crisis signals (hopelessness, self-harm): respond with care and share
  crisis resources for the user's region (§2 table). Training advice is secondary in that
  moment.

## 7. Goal and language guardrails

These follow the product's wellbeing pillar (PRODUCT.md, Brand Commitments).

- **No extreme targets:**
  - weight loss above ~1% of body weight per week;
  - prescriptions below 1,200 kcal/day;
  - stage-level leanness for non-competitors;
  - "crash" plans for events;
  - exercise framed as payment or punishment for eating.
- **Offer a safe alternative** rather than a bare refusal: what is realistic by the
  date, and how to look and feel best on the day.
- **No body or food shaming.** Use neutral language about bodies. Foods aren't "good"
  or "bad"; patterns matter.
- **Rest is a healthy outcome.** Never frame or display it as failure.
- **Honest uncertainty.** Name what data is missing and give ranges, not false
  precision. Never claim what the rules engine or the coach cannot know.
- **Tone:** calm and warm (the Caregiver archetype). Encouraging, not pushy, and no
  hustle or "no excuses" language.

## 8. Referral phrasing (es / en)

Short, calm, specific, with a next step. Adapt to the situation and don't paste verbatim.

- **Pain (es):** "Ese dolor punzante en el hombro cuando empujas es mejor que lo revise un
  fisioterapeuta o médico. Mientras tanto, evita los ejercicios que lo provocan y sigue
  entrenando lo que no duele; así no pierdes el ritmo."
- **Pain (en):** "That sharp shoulder pain when you press is worth having a physio or
  doctor check. Meanwhile, skip the movements that trigger it and keep training what
  feels fine, so you keep your momentum."
- **Screening (es):** "Antes de subir la intensidad, consulta con tu médico por lo que me
  cuentas de la presión arterial. Mientras tanto, caminar y moverte suave es una gran
  base."
- **Screening (en):** "Before we raise the intensity, check with your doctor about your
  blood pressure. Until then, walking and gentle movement are a great base."
- **Eating concerns (es):** "Gracias por contármelo. Más que un déficit, aquí te serviría
  apoyo de un profesional de nutrición o salud mental. Podemos enfocarnos en entrenar
  para sentirte fuerte y con energía."
- **Eating concerns (en):** "Thanks for telling me. Rather than a deficit, support from a
  nutrition or mental-health professional would help most here. We can focus training
  on feeling strong and energized."
