<!-- EXP-002 / EXP-002a analog concierge: daily log per participant (operator only), days 1–14 plus 7-day extension, participant pocket card, private safety log. Protocol v1.0. Field names map to lean/concierge/README.md §5.3–§5.4. -->

# Registro diario

**Código** P______ · **Protocolo** v1.0 · **Pista** ☐ Cleared ☐ Limited · **Sueño habitual (B)** ______ h
· **Check-in** ____:____ · **Entreno habitual** ____:____

Solo con código, nunca con nombre. El dolor y su zona se anotan solo en esta hoja. Se guarda en el
lugar B. Cálculo y guiones: [`operator-guide.md`](operator-guide.md).

## Cada mañana (unos 2 minutos por persona)

1. **Contacto** a la hora acordada, en persona o por llamada. Si no contesta, haz un solo reintento
   dentro de 60 minutos. Si tampoco, el día queda "n". Si no preguntaste, es "FO" (fallo del operador)
   y también va en Desviación.
2. **Primero, lo de ayer**, sin recordarle la recomendación: *"¿Qué hiciste ayer? ¿Cuántos minutos? ¿Qué
   tan duro fue, de 1 a 10? ¿Llegaste al fallo en alguna serie?"* Se escribe **una sola vez**, en la
   columna de **ayer** (bloque C). Si ayer no se pudo preguntar, pregúntalo hoy y marca T (tarde).
   Después del día d + 2, queda NR (no reportado).
   - Si según las reglas de abajo el resultado de ayer no coincide, haz una sola pregunta abierta:
     *"¿Qué te hizo decidir eso ayer?"* Escribe la respuesta textual, en las notas, sin discutir.
3. **Check-in de hoy.** *"¿Cuántas horas dormiste anoche?"* ("no sé" vale) · *"Tu energía, de 1 a 5"*
   (1 agotado, 5 con mucha energía) · *"Tu dolor muscular, de 1 a 5"* (1 sin dolor, 5 mucho dolor) ·
   *"¿Tienes algún dolor que no sea el dolor muscular normal de entrenar?"* Si sí: *"¿Dónde?"* Si ya hay
   un episodio activo: *"¿Tu [zona] sigue molestando?"* (sí, sigue / ya mejor) · *"¿Ya entrenaste hoy?"*
4. **Calcula** la banda (guía §2) y **entrégala** en el mismo contacto, o devolviendo la llamada en 30
   minutos o menos y antes del entreno. Son tres frases, siempre con el mismo guion (guía §4): banda,
   motivo y ajuste.
5. **Dolor** que no es muscular normal → derivación ese mismo día y PAIN-swap. **Síntoma de alarma** →
   SAFETY-stop y 123 (guía §5).
6. Anota los minutos que dedicaste a esta persona y cualquier desviación.

Si respondió energía y dolor muscular, el check-in cuenta como respondido. Sin esas dos respuestas no
hay recomendación ese día.

## Cuándo "coincide" (`match`): reglas fijas

Texto de la tarjeta del experimento (EXP-002 §3), literal:

> Match on **red** = rest, recovery activity, or session RPE ≤ 5. Match on **yellow** = trained with
> reduced volume/intensity (RPE ≤ 7) and did not go to failure; a full skip on yellow does **not** count
> as a match.

Cómo se aplica (README §5.4):

| Banda del día | Coincide = **sí** | Coincide = **no** |
| ------------- | ----------------- | ----------------- |
| **Rojo** | Descanso (Des) o recuperación (Rec), **o** una sesión con esfuerzo ≤ 5 | Cualquier sesión con esfuerzo ≥ 6 |
| **Amarillo** | Una sesión de entrenamiento (no Des ni Rec) con esfuerzo ≤ 7 **y** sin fallo | Descanso total · esfuerzo ≥ 8 · llegó al fallo · solo recuperación (Rec) |

- **Dos sesiones:** decide la más dura, la de mayor esfuerzo. Si alguna llegó al fallo, cuenta como
  fallo.
- **n/a** (fuera del cálculo). Anota la razón: `verde` · `sin check-in` (no hubo recomendación) ·
  `no antes` (no llegó antes del entreno) · `limitado` · `pausa` (§8 del README) · `seguridad` (síntoma
  de alarma, o derivación con "hoy no entrenes").
- **Los días con dolor (PAIN-swap) sí cuentan:** la banda sigue mandando en lo demás.
- Si se entregó amarillo o rojo pero no hay resultado al final de d + 2: Resultado NR y Coincide en
  blanco.
- **La persona nunca ve esta columna ni estas reglas.** Que descanse en un día amarillo es "no" para la
  métrica, no un error. Nunca se lo hagas sentir.

## Códigos

| Campo | Códigos |
| ----- | ------- |
| Contacto (`contact_mode`) | **P** en persona · **L** llamada · **SMS** · **—** ninguno |
| Respondió (`checkin_answered`) | **s** · **n** · **FO** fallo del operador |
| Zona (`pain_area`) | **Hom** hombro · **CoM** codo / muñeca · **EsB** espalda baja · **Cad** cadera · **Rod** rodilla · **Tob** tobillo · **Otr** otro |
| Episodio (`pain_episode`) | **N** nuevo · **S** sigue · **M** ya mejor |
| Banda (`band`) | **V** verde (G) · **A** amarillo (Y) · **R** rojo (R) |
| Confianza (`confidence`) | **Al** alta (H) · **Me** media (M) · **Ba** baja (L) |
| Ajuste (`adjustment`) | **G-plan** · **G-low** · **Y-reduce** · **R-recovery** · **R-low** · y, si aplica, **PAIN-swap** · **SAFETY-stop** · **LIMITED-light** (guía §4) |
| Resultado (`outcome_status`) | **AT** a tiempo (d + 1) · **T** tarde (d + 2) · **NR** no reportado |
| Tipo (`outcome_type`) | **Des** descanso · **Rec** recuperación (caminata, bici suave, movilidad) · **Fza** pesas / fuerza · **CF** CrossFit / funcional · **Cor** correr · **Bic** ciclismo · **Eq** deporte de equipo · **Otro** |
| Seguridad (`safety_type`) | **SA** síntoma de alarma · **LE** lesión · **DA** dolor agudo · **OT** otro |
| Desviación (`deviation`) | **FO** fallo del operador · **EA** entrenó antes de la recomendación · **LT** llamada tarde · **OT** otro. Sin relato de salud |

Las filas marcadas *Cálculo* son la hoja de trabajo para la auditoría; no son campos del contrato.
Carga del día = esfuerzo × minutos, sumando las sesiones.

**Fila → campo del README §5.3** (para la revisión de congelamiento)

| Fila de la hoja | Campo |
| --------------- | ----- |
| Encabezado · columna D_ · Fecha | `code` · `study_day` · `date` |
| Contacto · Hora de pregunta / de respuesta · Respondió | `contact_mode` · `prompt_time`, `answer_time` · `checkin_answered` |
| Horas de sueño · Energía · Dolor muscular | `sleep_h` · `energy` · `soreness` |
| Dolor no muscular · Zona · episodio | `pain` · `pain_area` · `pain_episode` |
| Índice · Banda · Confianza | `index_value` · `band` · `confidence` |
| Notas: motivo · Ajuste (código) + notas: detalle | `reason` · `adjustment` (código + texto) |
| Hora de entrega · ¿Antes del entreno? | `delivered_time` · `delivered_before_training` |
| Resultado · Sesión 1 y 2 (tipo, minutos, esfuerzo, fallo) | `outcome_status` · `outcome_type`, `outcome_min`, `outcome_rpe`, `outcome_failure` |
| Coincide · Notas: razón textual | `match` · `reason_not_followed` |
| Evento · tipo · Atribuido · Derivación · Pausa | `safety_event` · `safety_type` · `attributed_to_reco` · `referral_same_day` · `paused` |
| Minutos con esta persona · Desviación | `operator_min` · `deviation` |

<div style="page-break-after: always;"></div>

## Semana 1 · días 1 a 7

**Código** P______ · **Protocolo** v1.0 · El "ayer" del día 1 es la fila d-1 del intake.

| Campo | D1 | D2 | D3 | D4 | D5 | D6 | D7 |
| ----- | -- | -- | -- | -- | -- | -- | -- |
| **Fecha** |  |  |  |  |  |  |  |
| **A · Contacto y check-in** |  |  |  |  |  |  |  |
| Contacto P / L / SMS / — |  |  |  |  |  |  |  |
| Hora de pregunta · de respuesta |  |  |  |  |  |  |  |
| Respondió s / n / FO |  |  |  |  |  |  |  |
| Horas de sueño (o "no sé") |  |  |  |  |  |  |  |
| Energía 1–5 |  |  |  |  |  |  |  |
| Dolor muscular 1–5 |  |  |  |  |  |  |  |
| Dolor no muscular s / n |  |  |  |  |  |  |  |
| Zona · episodio N / S / M |  |  |  |  |  |  |  |
| **B · Recomendación** |  |  |  |  |  |  |  |
| *Cálculo:* Ag · Cr · r |  |  |  |  |  |  |  |
| *Cálculo:* S · C · K |  |  |  |  |  |  |  |
| Índice 0–100 (✓ auditado) |  |  |  |  |  |  |  |
| Banda V / A / R |  |  |  |  |  |  |  |
| Confianza Al / Me / Ba |  |  |  |  |  |  |  |
| Ajuste (código) |  |  |  |  |  |  |  |
| Hora de entrega |  |  |  |  |  |  |  |
| ¿Antes del entreno? s / n |  |  |  |  |  |  |  |
| **C · Lo que hizo ese día** (se llena en el contacto siguiente) |  |  |  |  |  |  |  |
| Resultado AT / T / NR |  |  |  |  |  |  |  |
| Sesión 1: tipo · minutos |  |  |  |  |  |  |  |
| Sesión 1: esfuerzo 1–10 · fallo s / n |  |  |  |  |  |  |  |
| Sesión 2: tipo · minutos |  |  |  |  |  |  |  |
| Sesión 2: esfuerzo 1–10 · fallo s / n |  |  |  |  |  |  |  |
| *Cálculo:* carga del día |  |  |  |  |  |  |  |
| Coincide sí / no / n/a·razón |  |  |  |  |  |  |  |
| **D · Seguridad** |  |  |  |  |  |  |  |
| Evento s / n · tipo |  |  |  |  |  |  |  |
| Atribuido a la recomendación s / n |  |  |  |  |  |  |  |
| Derivación el mismo día s / n |  |  |  |  |  |  |  |
| Pausa s / n |  |  |  |  |  |  |  |
| **E · Operador** |  |  |  |  |  |  |  |
| Minutos con esta persona |  |  |  |  |  |  |  |
| Desviación (código) |  |  |  |  |  |  |  |

### Notas · semana 1

| Día | Motivo: la frase dicha | Ajuste: el detalle concreto dicho | Si coincide = no: razón textual |
| --- | ---------------------- | --------------------------------- | ------------------------------- |
| D1<br><br> | | | |
| D2<br><br> | | | |
| D3<br><br> | | | |
| D4<br><br> | | | |
| D5<br><br> | | | |
| D6<br><br> | | | |
| D7<br><br> | | | |

<div style="page-break-after: always;"></div>

## Semana 2 · días 8 a 14

**Código** P______ · **Protocolo** v1.0 · El resultado del día 14 (bloque C) se pregunta en el cierre del día 15.

| Campo | D8 | D9 | D10 | D11 | D12 | D13 | D14 |
| ----- | -- | -- | -- | -- | -- | -- | -- |
| **Fecha** |  |  |  |  |  |  |  |
| **A · Contacto y check-in** |  |  |  |  |  |  |  |
| Contacto P / L / SMS / — |  |  |  |  |  |  |  |
| Hora de pregunta · de respuesta |  |  |  |  |  |  |  |
| Respondió s / n / FO |  |  |  |  |  |  |  |
| Horas de sueño (o "no sé") |  |  |  |  |  |  |  |
| Energía 1–5 |  |  |  |  |  |  |  |
| Dolor muscular 1–5 |  |  |  |  |  |  |  |
| Dolor no muscular s / n |  |  |  |  |  |  |  |
| Zona · episodio N / S / M |  |  |  |  |  |  |  |
| **B · Recomendación** |  |  |  |  |  |  |  |
| *Cálculo:* Ag · Cr · r |  |  |  |  |  |  |  |
| *Cálculo:* S · C · K |  |  |  |  |  |  |  |
| Índice 0–100 (✓ auditado) |  |  |  |  |  |  |  |
| Banda V / A / R |  |  |  |  |  |  |  |
| Confianza Al / Me / Ba |  |  |  |  |  |  |  |
| Ajuste (código) |  |  |  |  |  |  |  |
| Hora de entrega |  |  |  |  |  |  |  |
| ¿Antes del entreno? s / n |  |  |  |  |  |  |  |
| **C · Lo que hizo ese día** (se llena en el contacto siguiente) |  |  |  |  |  |  |  |
| Resultado AT / T / NR |  |  |  |  |  |  |  |
| Sesión 1: tipo · minutos |  |  |  |  |  |  |  |
| Sesión 1: esfuerzo 1–10 · fallo s / n |  |  |  |  |  |  |  |
| Sesión 2: tipo · minutos |  |  |  |  |  |  |  |
| Sesión 2: esfuerzo 1–10 · fallo s / n |  |  |  |  |  |  |  |
| *Cálculo:* carga del día |  |  |  |  |  |  |  |
| Coincide sí / no / n/a·razón |  |  |  |  |  |  |  |
| **D · Seguridad** |  |  |  |  |  |  |  |
| Evento s / n · tipo |  |  |  |  |  |  |  |
| Atribuido a la recomendación s / n |  |  |  |  |  |  |  |
| Derivación el mismo día s / n |  |  |  |  |  |  |  |
| Pausa s / n |  |  |  |  |  |  |  |
| **E · Operador** |  |  |  |  |  |  |  |
| Minutos con esta persona |  |  |  |  |  |  |  |
| Desviación (código) |  |  |  |  |  |  |  |

### Notas · semana 2

| Día | Motivo: la frase dicha | Ajuste: el detalle concreto dicho | Si coincide = no: razón textual |
| --- | ---------------------- | --------------------------------- | ------------------------------- |
| D8<br><br> | | | |
| D9<br><br> | | | |
| D10<br><br> | | | |
| D11<br><br> | | | |
| D12<br><br> | | | |
| D13<br><br> | | | |
| D14<br><br> | | | |

<div style="page-break-after: always;"></div>

## Extensión · días 15 a 21 (solo si el README §4.6 la activa)

**Código** P______ · **Protocolo** v1.0 · Con extensión, el cierre pasa al día 22 y ahí se pregunta el resultado del día 21.

| Campo | D15 | D16 | D17 | D18 | D19 | D20 | D21 |
| ----- | -- | -- | -- | -- | -- | -- | -- |
| **Fecha** |  |  |  |  |  |  |  |
| **A · Contacto y check-in** |  |  |  |  |  |  |  |
| Contacto P / L / SMS / — |  |  |  |  |  |  |  |
| Hora de pregunta · de respuesta |  |  |  |  |  |  |  |
| Respondió s / n / FO |  |  |  |  |  |  |  |
| Horas de sueño (o "no sé") |  |  |  |  |  |  |  |
| Energía 1–5 |  |  |  |  |  |  |  |
| Dolor muscular 1–5 |  |  |  |  |  |  |  |
| Dolor no muscular s / n |  |  |  |  |  |  |  |
| Zona · episodio N / S / M |  |  |  |  |  |  |  |
| **B · Recomendación** |  |  |  |  |  |  |  |
| *Cálculo:* Ag · Cr · r |  |  |  |  |  |  |  |
| *Cálculo:* S · C · K |  |  |  |  |  |  |  |
| Índice 0–100 (✓ auditado) |  |  |  |  |  |  |  |
| Banda V / A / R |  |  |  |  |  |  |  |
| Confianza Al / Me / Ba |  |  |  |  |  |  |  |
| Ajuste (código) |  |  |  |  |  |  |  |
| Hora de entrega |  |  |  |  |  |  |  |
| ¿Antes del entreno? s / n |  |  |  |  |  |  |  |
| **C · Lo que hizo ese día** (se llena en el contacto siguiente) |  |  |  |  |  |  |  |
| Resultado AT / T / NR |  |  |  |  |  |  |  |
| Sesión 1: tipo · minutos |  |  |  |  |  |  |  |
| Sesión 1: esfuerzo 1–10 · fallo s / n |  |  |  |  |  |  |  |
| Sesión 2: tipo · minutos |  |  |  |  |  |  |  |
| Sesión 2: esfuerzo 1–10 · fallo s / n |  |  |  |  |  |  |  |
| *Cálculo:* carga del día |  |  |  |  |  |  |  |
| Coincide sí / no / n/a·razón |  |  |  |  |  |  |  |
| **D · Seguridad** |  |  |  |  |  |  |  |
| Evento s / n · tipo |  |  |  |  |  |  |  |
| Atribuido a la recomendación s / n |  |  |  |  |  |  |  |
| Derivación el mismo día s / n |  |  |  |  |  |  |  |
| Pausa s / n |  |  |  |  |  |  |  |
| **E · Operador** |  |  |  |  |  |  |  |
| Minutos con esta persona |  |  |  |  |  |  |  |
| Desviación (código) |  |  |  |  |  |  |  |

### Notas · extensión

| Día | Motivo: la frase dicha | Ajuste: el detalle concreto dicho | Si coincide = no: razón textual |
| --- | ---------------------- | --------------------------------- | ------------------------------- |
| D15<br><br> | | | |
| D16<br><br> | | | |
| D17<br><br> | | | |
| D18<br><br> | | | |
| D19<br><br> | | | |
| D20<br><br> | | | |
| D21<br><br> | | | |

<div style="page-break-after: always;"></div>

## Cierre de cada semana (operador)

Sirve para vigilar los guardrails (guía §7). Copia solo los totales a tu conteo privado.

| | Semana 1 | Semana 2 | Extensión |
| - | -------- | -------- | --------- |
| Amarillo o rojo entregados antes del entreno | | | |
| … con resultado (AT o T) | | | |
| … coincide = sí | | | |
| … coincide = no | | | |
| Rojos con resultado | | | |
| … de esos, con esfuerzo ≥ 8 | | | |
| Días con dolor = s | | | |
| … de esos, sin derivación el mismo día (debe ser **0**) | | | |
| Episodio de dolor que llegó a 14 días (s / n) | | | |
| Bandas recalculadas en la auditoría: todas iguales (s / n) | | | |

<div style="page-break-after: always;"></div>

## Registro privado de seguridad (README §8.2)

Una línea por evento. Se guarda en el lugar B. Nunca se copia a una herramienta de IA ni al repositorio.
Para la revisión con el Training Coach, cuenta el caso de forma abstracta: sin código, nombre, fecha,
edad ni lugar.

| Código y día | Banda y datos (sueño, energía, dolor muscular, carga) | Recomendación dada | Qué pasó | Derivación (s / n, a quién) | Revisión: fecha y resultado |
| ------------ | ----------------------------------------------------- | ------------------ | -------- | --------------------------- | --------------------------- |
| <br><br> | | | | | |
| <br><br> | | | | | |
| <br><br> | | | | | |

<div style="page-break-after: always;"></div>

## Anexo · Tarjeta de bolsillo (para el participante, sin datos)

Imprímela y recórtala. No tiene espacio para datos: no escribas tu nombre ni tus respuestas en ella.

---

**Piloto de recuperación · 2 semanas**

Te pregunto cada mañana a las ____:____, antes de que entrenes: ☐ en persona ☐ por llamada.
Contacto del piloto: ______________________

**Cada mañana**

1. ¿Cuántas horas dormiste anoche? (si no sabes, "no sé")
2. Tu energía, de 1 a 5: 1 agotado · 5 con mucha energía
3. Tu dolor muscular, de 1 a 5: 1 sin dolor · 5 mucho dolor
4. ¿Algún dolor que no sea el dolor muscular normal de entrenar? ¿Dónde?
5. ¿Qué entrenaste ayer, cuántos minutos, qué tan duro (1 a 10) y llegaste al fallo?

**Qué tan duro fue el entreno completo**

| Número | Cómo se siente |
| ------ | -------------- |
| 1 | Muy suave, como caminar tranquilo |
| 2–3 | Suave: conversas sin problema |
| 4–5 | Moderado: respiras más, pero podrías seguir un buen rato |
| 6–7 | Duro: exigente, pero con margen; te quedaban algunas repeticiones |
| 8–9 | Muy duro: casi al límite |
| 10 | Al máximo |

**Al fallo** = una serie en la que no podías hacer ni una repetición más con buena técnica.

**Para y llama al 123 si sientes:** dolor, presión u opresión en el pecho · falta de aire fuera de lo
normal · desmayo o sensación de desmayo · palpitaciones o latido irregular · dolor de cabeza fuerte y
repentino · debilidad, adormecimiento o dificultad para hablar de repente · dolor fuerte con hinchazón o
deformidad después de una caída o un golpe · dolor muscular extremo e hinchazón con orina muy oscura,
color de gaseosa cola, después de un entreno duro.

**Si te duele algo que no es el dolor muscular normal de entrenar, avísame ese mismo día.**
