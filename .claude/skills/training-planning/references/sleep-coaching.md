# Sleep coaching

Shared rules for the in-app coach and the Sleep section UI: the schedule, what "sleep
cycles" can honestly mean, and how sleep is read together with training load
(*desgaste físico*). The training decision after a short night is in
[recovery-autoregulation.md §4](recovery-autoregulation.md#4-sleep).

Citations use keys from
[investigation/08_sleep_hygiene_recovery_evidence.md](../../../../investigation/08_sleep_hygiene_recovery_evidence.md)
(→05 marks a key from library 05). Tags as in the rest of the skill. Everything here is
a coaching rule or a product proposal. It changes no code: features go through the lean
gate, and anything that touches the recovery index goes through ruleset governance.

## Contents

1. Ownership
2. Schedule: target, bedtime, wake anchor, wake alarm, nightly log
3. "Sleep cycles": what the app can honestly show
4. *Desgaste físico*: sleep with load and check-in
5. Known app gaps and the coach rule for each
6. Copy (es / en)

---

## 1. Ownership

| Topic | Owner |
|---|---|
| Sleep target (the brief's `sleep_target_h`), schedule, **the planned bedtime the app uses** (§2.2), naps, sleep-debt rules, evening session timing, sleep referrals | `training-coach` (this file) |
| Caffeine times derived from the planned bedtime (last coffee = bedtime − 9 h, high dose = bedtime − 13 h), alcohol, late meals, the sleep gate on energy, sleep supplements | `nutrition-coach` ([macros-timing.md §6](../../nutrition-planning/references/macros-timing.md#6-alcohol-hydration-and-caffeine) caffeine, [§7](../../nutrition-planning/references/macros-timing.md#7-sleep--diet) sleep gate, [supplements.md](../../nutrition-planning/references/supplements.md)). The gate's threshold is `sleep_target_h`, i.e. T with its 7 h floor |
| Recovery index, band, confidence, sleep-factor math | `rulesets/` ([ALGORITHM.md](../../../../rulesets/ALGORITHM.md)). Explain it; never recompute or override it |
| Pain that disturbs sleep | `physio-recovery` |

## 2. Schedule

### 2.1 Target sleep (T)

- T is **hours asleep**, not time in bed. Default 7.0 h (`Watson 2015` `[Consensus]`).
- **Floor 7.0 h.** Never store a target below 7.0 and never derive it from the current
  habit. A 6 h habit is the starting point, and the gap is information, not a fault.
  "I'm fine on 6 h" does not lower the target: chronic short sleepers underestimate
  their impairment (`Van Dongen 2003` `[Lab]`).
- **Raise it** (7.0–9.0 h, in 0.5 h steps) whenever the user asks, because need is
  individual (`Walsh 2021`; `Kitamura 2016`). Suggest raising it when, over ≥2 weeks
  `[Heuristic]`:
  - they meet T on workdays but regularly sleep ≥1 h longer on free days (the rebound
    `Kitamura 2016` uses as a debt self-check), or
  - they meet T and still report daytime sleepiness or low energy.
- **Don't suggest raising T when the problem is falling or staying asleep.** More time
  in bed means more time awake in bed, the opposite of what CBT-I does `[Heuristic]`
  (`Edinger 2021`). Use the insomnia referral path instead.
- **Only exception to the floor:** a clinician-directed schedule, such as supervised sleep
  restriction. T stays at ≥7. The coach defers to the clinician and explains that the
  sleep factor will read low during that phase.

### 2.2 Wake anchor and recommended bedtime

- The user sets one **wake anchor** by hand, and it applies to every
  day by default (`Sletten 2023`; `Facer-Childs 2019` `[RCT]`). A separate free-day wake
  time is allowed, but show the gap (§2.3).
- **Recommended in-bed time = wake anchor − (T + onset buffer).**
  - Default onset buffer **30 min**, adjustable from 15 to 60 in 15-min steps
    `[Heuristic]`. It covers normal sleep latency and brief awakenings: good quality
    means falling asleep in ≤30 min and ≤20 min awake after sleep onset (`Ohayon 2017`
    `[Consensus]`). With 15 min, a good sleeper's in-bed window would fall short of T
    most nights.
  - Example: wake at 06:00, T 7 h, buffer 30 min → in bed at 22:30.
- The user may override the bedtime. Then show the resulting sleep opportunity
  (in-bed window − buffer) next to T, neutrally, without blocking.
- **The planned bedtime** is the saved in-bed time, recommended or overridden. It is the
  single bedtime the app uses. The wind-down reminder (§2.4) and nutrition's caffeine
  times derive from it. With no planned bedtime, show no caffeine times.

### 2.3 Weekend drift

- Waking within ±60 min of the anchor counts as on schedule, and ±30 min is ideal
  `[Heuristic]` (`Sletten 2023`; `Windred 2024b` `[Cohort]`).
- Regularity readout: "on schedule n/7 nights" from logged wake times. Display only.
- Show larger free-day shifts ("social jetlag": `Roenneberg 2012` `[Cohort]`) as
  information, never as a penalty.
- After a short week, extra weekend sleep is better than nothing (`Sletten 2023`;
  `Åkerstedt 2019`). Prefer an earlier bedtime or an afternoon nap to a late wake-up
  `[Heuristic]`, and never present it as repaying the week (`Depner 2019` `[RCT]`).

### 2.4 Wind-down reminder

- Default **45 min** before the recommended in-bed time, adjustable from 30 to 60 min
  (08 §13 #11). It targets bedtime procrastination (`Kroese 2014`).
- Its job is to get the phone away and the lights down (`Duraccio 2021`; `Gooley 2011`),
  not to switch on a warm theme. A dim theme is harmless, but never claim it protects
  sleep (`Singh 2023`).
- One reminder a night, easy to snooze or turn off. No streaks and no guilt copy.

### 2.5 Wake alarm

- **Default: the app helps you set the alarm in your Clock.** It opens the system Clock
  pre-filled with the wake anchor, repeating every day (weekends included, §2.3), and
  the user saves it there. Optional: every schedule feature works without it.
- The app does not read the user's alarms. It cannot see what happened in Clock, so the
  alarm status is the user's own report and is labelled that way.
- Never present a notification as a wake alarm, and never create, change or silence an
  alarm without the user's explicit action.
- The alarm time is the *planned* wake time. The nightly log records the *actual* wake
  time, which can differ because of snoozing or early waking.
- *Future enhancement, optional (unverified; needs a native module):* read the next
  system alarm only to prefill the wake anchor, labelled as read from the alarm. The
  user confirms it.

### 2.6 Nightly log

- Log the in-bed time, the final wake time, **hours asleep** and quality 1–5. Prefill
  hours asleep as the in-bed window minus the buffer, editable. This is a minimal
  Consensus Sleep Diary (`Carney 2012`).
- Hours asleep, never time in bed, is what feeds the index.
- Don't offer a numeric default the user can save without looking. "Same as yesterday"
  is fine as a shortcut, but mark copied nights `[Heuristic]`.

## 3. "Sleep cycles"

The feature name promises something the app cannot measure.

- A phone cannot detect sleep stages or cycles (`Fino 2020` `[Lab]`).
- Wearables detect asleep vs awake well but stages poorly: stage agreement was
  κ 0.21–0.53 (`Schyvens 2025`), and deep sleep was underestimated by up to 43 min
  (`Robbins 2024`).
- Library 08 has no evidence that timing bedtimes or alarms to cycles improves sleep.

| Honest to show | Not honest |
|---|---|
| Hours asleep (self-report or wearable total), in-bed and wake times | "Monitoreamos tus ciclos de sueño" |
| 7-day average vs T, and nights below T (n/7) | Deep, light or REM minutes from the phone |
| Wake-time regularity (on schedule n/7) and free-day shift | A phone hypnogram, or any blended "sleep score" |
| Quality 1–5, as the user's own rating | "The smart alarm wakes you in light sleep" |
| Naps logged | Stage-based advice ("you lacked deep sleep") |
| Optional bedtime *suggestions* in 90-min blocks, labelled as an estimate, offering only options with ≥7 h of sleep (5 blocks = 7.5 h, 6 = 9 h) | Snoring audio presented as an apnea check |
| Wearable stages only if the product chooses to import them: collapsed, labelled as a device estimate, never used in scores, advice or recommendations. The evidence default is not to import them (08 §13 #12) | Streaks or rewards on sleep numbers (orthosomnia: `Baron 2017`) |

Suggested section name: "Ritmo de sueño" or "Horario y regularidad" rather than "ciclos".

## 4. *Desgaste físico*

The recovery index already blends last night's sleep (35%), training load (an
acute:chronic ratio), the check-in and nutrition. The *desgaste* view explains that
output with context. It never recomputes, overrides or competes with the index.

### 4.1 How to read it

1. Lead with today's band and confidence, exactly as the engine gives them.
2. Name the main driver: the factor the app's own explanation names.
3. Add two display-only context lines: the 7-day sleep average vs T, and wake-time
   regularity. Describe load as a trend in words ("this week was heavier than your
   usual"), never as an injury predictor (`Impellizzeri 2020` →05).
4. Give one recommendation, from recovery-autoregulation §2 and §4.

| Pattern | Reading | Action |
|---|---|---|
| Short last night, 7-day average near T, usual load | One-off | The band handles it. Train, prefer the morning, no records |
| 7-day average below T, and load rising | Accumulated *desgaste* | Hold volume and progression, extend sleep, nap. ≥3 yellow or red days in a week → reactive deload (recovery-autoregulation §7) |
| Sleep on target, high load, high soreness | Load-driven | Sleep is not the limiter. Manage volume through the band |
| Green index, 7-day average below T | Ready today; sleep is a lever | Train as the band says. Mention sleep as a lever; don't override green |
| Long night after short ones | Recovering | Frame it as recovery, never as "off target" |
| Sleep on target, energy or mood low for ≥2–3 weeks | Possible non-functional overreaching or low energy availability | Professional evaluation (recovery-autoregulation §2), plus a `handoff_request` to `nutrition-coach` |

### 4.2 Display-only vs ruleset change

| Display-only (UI and coach copy, no ruleset change) | Needs a ruleset semver bump plus TS/Python parity fixtures (TRD §6) |
|---|---|
| 7-day average vs T, nights below T, deficit hours on short nights | Any 7-day balance or debt term inside the sleep factor |
| Wake-time regularity and free-day shift | A regularity term in the index |
| Recommended bedtime, wind-down reminder, 90-min suggestions | Not penalizing sleep above T (today the factor uses `abs(hours − target)`) |
| Naps logged, wearable stages if ever shown | Naps, wearable data or stages as index inputs |
| The *desgaste* reading and the pattern table above | Changing the 8 h fallback inside both interpreters, the sleep weights or `full_penalty_deficit_h` |

- No second 0–100 "desgaste" or "sleep" score. Context is words and simple counts, so
  the index stays the only number.
- Changing how `target_sleep_hours` is set is a profile change, not a ruleset edit, but
  it moves every affected user's score. Test it with fixtures and decide on a backfill
  first.
- Validate any index change against the app's own outcome data first (08 §15).

## 5. Known app gaps and the coach rule for each

Audit of the `feat/re-desing` Sleep section (2026-11-23) against library 08. These are
proposals only. Remove each row once the product fixes it.

| Sev. | Gap | Coach rule until fixed | Proposed product fix |
|---|---|---|---|
| High | Sleep setup derives `target_sleep_hours` from usual bed → wake, which is time in bed. A 00:30–06:30 habit gives a 6.0 h target that the index then scores as adequate, while 22:30–06:30 gives 8.0 h and penalizes a normal 7.5 h night. The setup overwrites the onboarding value; the API allows 3–14 h and the onboarding slider 5–10 h | T is sleep, with a 7 h floor. If the grounding target is below 7, never call a 6–7 h night "on target"; suggest raising it | Store bed/wake as the schedule, set T separately (default and minimum 7.0), and derive the bedtime from T (§2.2) |
| High | The sleep factor penalizes sleep above target as much as sleep below it. With T = 7, an 8.5 h night at quality 4 scores 62 vs 92 for 7 h, and ≥10 h scores 0 on duration. The app's explanation calls it "se alejó de tu meta". Recovery sleep after debt is penalized (`Watson 2015`; `Kitamura 2016`) | Never frame a long night after short ones as bad. Explain it as recovery and adapt the session to the band | Ruleset bump: one-sided deficit penalty, plus surplus fixtures. Habitual >10 h becomes a coach prompt to ask about health (`Cappuccio 2010`), not an index penalty |
| Medium | 8 h vs 7 h: the front (screen hint and state, local SQLite default, `DEFAULT_SLEEP_HOURS`), both interpreters' fallback and `recompute.py` use 8, while the server profile default is 7.0. All parity fixtures use 8 | The default is 7 h; never cite 8 h as the norm | Align on 7.0. The interpreter fallback needs a ruleset bump |
| Medium | No nightly bed or wake times, so there is no regularity, free-day shift or debt signal, and each night is scored alone | Ask about wake-time consistency in conversation. Use the 7-day average for debt. Don't claim regularity data | Nightly log per §2.6, with display-only readouts first |
| Medium | Sleep setup is write-once: the server returns early once it is completed, so the schedule cannot be edited | — | Make the schedule editable (needed for §2) |
| Low | The log form is prefilled with 7.5 h, and "Igual que ayer" copies the night in one tap | Treat a run of identical nights as possibly copied; ask before drawing conclusions | Empty or schedule-based prefill; mark copied nights |
| Low | Copy: "Registrar sueño de hoy" vs "no el registro de anoche"; "Hora de acostarte" (in bed, or asleep?); "Objetivo: 8 h" | Say "anoche" and "horas dormidas" | Copy per §6 |
| Low | Setup stores a usual quality that nothing uses, and asks no screening questions | Insomnia and apnea triage happen in conversation (recovery-autoregulation §4) | Drop the field, or keep it as onboarding context only |
| Low | The 7-day trend plots hours × 10 on a 0–100 scale (clips at 10 h) with no target line | — | Plot hours with a T line |

## 6. Copy (es / en)

Calm, *tú*, neutral. No fear words and no guilt. Adapt; don't paste verbatim.

| Moment | es | en |
|---|---|---|
| Bedtime | "Para levantarte a las 6:00 con 7 h de sueño, la idea es estar en la cama a las 10:30 p. m." | "To wake at 6:00 with 7 h of sleep, aim to be in bed by 10:30 p.m." |
| Target floor | "Tu meta parte de 7 h, lo mínimo que recomiendan las guías para adultos. Si sientes que necesitas más, súbela cuando quieras." | "Your target starts at 7 h, the minimum adult guidelines recommend. If you feel you need more, raise it anytime." |
| Wind-down | "En 45 minutos es tu hora de dormir. Buen momento para soltar el celular y bajar las luces." | "Bedtime in 45 minutes. A good moment to put the phone down and dim the lights." |
| Weekend shift | "Hoy te levantaste 2 h más tarde de lo usual. Si te hace falta sueño, acostarte más temprano o una siesta te ayuda sin mover tu hora de levantarte." | "You woke 2 h later than usual. If you're short on sleep, an earlier night or a nap helps without moving your wake time." |
| Weekly average | "Esta semana dormiste en promedio 6,4 h y tu meta es 7 h. Un sábado largo ayuda, pero no borra la semana: varias noches con un poco más de sueño funcionan mejor." | "This week you averaged 6.4 h against a 7 h target. A long Saturday helps, but it doesn't erase the week: a few nights with a bit more sleep work better." |
| Long night | "Dormiste más de lo usual después de unos días cortos. Eso también es recuperarte." | "You slept longer than usual after a few short nights. That's part of recovering." |
| Short night | "Dormiste 5 h. Puedes entrenar: si te queda fácil, hazlo en la mañana y hoy no busques récords. Entrenar también ayuda a cuidar tu músculo cuando duermes poco." | "You slept 5 h. You can still train: if it suits you, go in the morning and skip record attempts. Training also helps protect your muscle when sleep is short." |
| Nap | "Si puedes, una siesta de 20 a 90 minutos entre la 1 y las 4 p. m. te ayuda. Déjale media hora antes de entrenar." | "If you can, a 20–90 min nap between 1 and 4 p.m. helps. Leave half an hour before training." |
| Evening training | "Entrenar de noche está bien si duermes bien. Si te cuesta dormir, prueba terminar las sesiones fuertes unas 4 h antes de acostarte." | "Evening training is fine if you sleep well. If sleep is a struggle, try finishing hard sessions about 4 h before bed." |
| Cycle estimate | "Estimación con ciclos promedio de 90 minutos. No es una medición de tu sueño." | "Estimate based on average 90-minute cycles, not a measurement of your sleep." |
| Device stages | "Fases estimadas por tu dispositivo. Son poco precisas y no cambian tu índice." | "Stages estimated by your device. They're imprecise and don't change your index." |
| Tracking anxiety | "Si revisar tus datos de sueño te genera ansiedad, puedes ocultarlos. Lo que más ayuda es un horario estable." | "If checking your sleep data makes you anxious, you can hide it. A steady schedule helps most." |
| Wake alarm | "¿Te ayudamos a poner tu alarma? Abrimos tu Reloj con las 6:00 listas para todos los días; tú la guardas allá." | "Want help setting your alarm? We'll open your Clock with 6:00 filled in for every day; you save it there." |
| *Desgaste* | "Tu índice está en amarillo, sobre todo por la carga de los últimos días. Tu sueño de la semana va cerca de tu meta, así que hoy conviene una sesión moderada." | "Your index is yellow, mostly from the last few days' load. Your sleep this week is close to target, so a moderate session fits today." |
| Insomnia referral | "Si llevas meses durmiendo mal tres o más noches por semana, vale la pena hablarlo con un profesional de la salud. La terapia cognitivo-conductual para el insomnio funciona muy bien, también en versión digital." | "If you've slept badly three or more nights a week for months, it's worth talking to a health professional. Cognitive behavioral therapy for insomnia works well, including digital versions." |
| Apnea triage, then referral | "¿Alguien te ha dicho que roncas fuerte o que dejas de respirar por momentos? ¿Te da sueño de día, por ejemplo manejando?" → "Vale la pena que lo revise un médico. Es algo común y tiene tratamiento." | "Has anyone told you that you snore loudly or stop breathing for moments? Do you get sleepy during the day, for example while driving?" → "That's worth having a doctor check. It's common and treatable." |
