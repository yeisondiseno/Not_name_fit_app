<!-- EXP-002 / EXP-002a analog concierge: operator guide (band by hand, fixed delivery scripts, safety, stop-and-review). Protocol v1.0, ruleset 1.1.0, input mapping of lean/concierge/README.md §4.3. -->

# Guía del operador

Para el fundador. Usa el ruleset [`rulesets/recovery_ruleset.json`](../../../rulesets/recovery_ruleset.json)
1.1.0 ([`ALGORITHM.md`](../../../rulesets/ALGORITHM.md)) con el mapeo fijo del
[`README`](../README.md) §4.3. Protocolo v1.0.

**Tu papel.** Das una orientación general de entrenamiento. No eres médico ni fisioterapeuta: reconoces
cuándo hace falta uno y lo dices. **La seguridad va antes que el experimento**, aunque eso afecte las
métricas.

Citas entre paréntesis: claves de
[`investigation/05_natural_training_evidence.md`](../../../investigation/05_natural_training_evidence.md).
Son para que entiendas el porqué, no para convencer a nadie.

**Contenido:** 1 Entrega · 2 Banda a mano · 3 Motivo · 4 Ajuste · 5 Seguridad · 6 Lo que nunca dices ·
7 Stop-and-review · 8 Datos

---

## 1. Cómo entregar (igual todos los días)

El orden de preguntas está en [`02-daily-log.md`](02-daily-log.md), "Cada mañana". Tú eres el
instrumento: lo que digas de más cambia lo que se mide.

- **Tres frases, siempre en este orden:** (1) "Hoy tu recuperación está en [verde / amarillo / rojo]."
  (2) El motivo (§3). (3) El ajuste, con el guion de su código (§4).
- **Mismas palabras todos los días.** Sin persuasión extra, sin felicitar por seguirla, sin culpa si no
  la siguió.
- Cuando te cuenta lo que hizo, responde siempre igual: _"Gracias, anotado."_
- Si pregunta por qué: repite el motivo y di _"Es lo que sale del cálculo con tus datos de hoy; la
  decisión es tuya."_ Nada más.
- **La banda no se corrige a ojo**, ni por tu intuición ni porque la persona lo pida. Lo único que manda
  sobre la banda es el dolor y los síntomas (§5).
- Si pregunta por su programa, comida, suplementos o sueño: _"Buena pregunta; lo hablamos en el cierre
  del día 15."_ Así todos reciben lo mismo. **Excepción:** cualquier tema de seguridad se atiende en el
  momento.
- Si hoy recortó o descansó, mañana no se repone lo perdido: sigue su rutina normal (`Coleman 2024`).

---

## 2. Calcular la banda a mano

### 2.1 Entradas (fijas, README §4.3)

| Entrada del ruleset     | En el piloto                                                                                   |
| ----------------------- | ---------------------------------------------------------------------------------------------- |
| Meta de sueño **B**     | Sueño habitual del intake (5 a 10 h). Si no lo dio, 8                                          |
| Horas de sueño **h**    | La respuesta, en medias horas. "No sé" → el factor sueño no cuenta y la confianza baja a media |
| Calidad del sueño       | No se pregunta → **3**. Ya está dentro de la tabla del paso 1                                  |
| Energía, dolor muscular | Las respuestas, de 1 a 5                                                                       |
| Ánimo                   | No se pregunta → **3**. Ya está dentro de la tabla del paso 3                                  |
| Entrenos                | Ventana de 7 días: hoy y los 6 días anteriores, tomados del intake (d-7 a d-1) y del bloque C  |
| Nutrición               | No existe. Los pesos se reparten entre sueño, carga y check-in                                 |

### 2.2 Paso 1 · Sueño (S)

d = diferencia entre h y B, sin signo. Dormir mucho más que B también resta: así está el ruleset.

| d (horas) | 0   | 0,5 | 1   | 1,5 | 2   | 2,5 | 3 o más |
| --------- | --- | --- | --- | --- | --- | --- | ------- |
| **S**     | 84  | 74  | 64  | 54  | 44  | 34  | 24      |

(Origen: S = 0,6 × duración + 0,4 × 60, con duración = 100 × (1 − d ÷ 3), mínimo 0.)

### 2.3 Paso 2 · Carga (C)

1. **Carga de un día** = esfuerzo (1–10) × minutos, sumando todas las sesiones (`Foster 2001`). Descanso
   = 0. Una caminata o movilidad también suma.
2. En el check-in de la mañana, **hoy vale 0**.
3. **Ag** (aguda) = (carga de ayer + carga de anteayer) ÷ **3**. Se divide entre 3 porque la ventana es
   hoy más 2 días.
4. **Cr** (crónica) = (suma de las cargas de los 6 días anteriores) ÷ **7**.
5. Si Ag y Cr son 0 → **C = 50**. Una semana vacía es falta de datos, no una semana liviana.
6. **r** = Ag ÷ Cr (si Cr es menor que 1, divide entre 1). Usa 3 decimales.
7. Si r ≤ 0,700 → **C = 100**. Si r ≥ 1,500 → **C = 0**. Entre ambos: **C = 187,5 − 125 × r**,
   redondeado (el ,5 sube).

Para revisar: r = 0,9 da 75 · r = 1,1 da 50 · r = 1,3 da 25.

Esta razón no predice lesiones; tiene problemas conocidos (`Impellizzeri 2020`). Úsala solo dentro del
índice y nunca la presentes como riesgo de lesión.

### 2.4 Paso 3 · Check-in (K)

Con el ánimo fijo en 3, solo importa **energía − dolor muscular**:

| Energía − dolor muscular | −4  | −3  | −2  | −1  | 0   | +1  | +2  | +3  | +4  |
| ------------------------ | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **K**                    | 33  | 40  | 47  | 53  | 60  | 67  | 73  | 80  | 87  |

### 2.5 Paso 4 · Índice, banda y confianza

| Qué respondió                   | Índice                          | Confianza |
| ------------------------------- | ------------------------------- | --------- |
| Sueño, energía y dolor muscular | (35 × S + 30 × C + 25 × K) ÷ 90 | Alta      |
| "No sé" en sueño                | (30 × C + 25 × K) ÷ 55          | Media     |

Redondea al entero (el ,5 sube). **Banda:** 70 o más es verde · de 40 a 69 es amarillo · menos de 40 es
rojo. Sin energía o sin dolor muscular, el check-in no está respondido y no hay recomendación. Por eso
la confianza baja (G-low, R-low) no debería aparecer en el piloto.

### 2.6 Paso 5 · Solo si el índice sin redondear termina exactamente en ,5

El motor redondea cada parte a 4 decimales antes de sumar, y en un empate exacto eso puede bajar 1
punto. En ese caso calcula:

- c_S = (S − 50) × 0,35 ÷ 90
- c_C = (C − 50) × 0,30 ÷ 90
- c_K = (K − 50) × 0,25 ÷ 90

Redondea cada una a 4 decimales; el 5 se redondea alejándose de cero (−0,04725 → −0,0473). Índice = 50

- 100 × (c_S + c_C + c_K), redondeado. Con "no sé" en sueño, quita c_S y divide entre 55 en lugar de 90.

### 2.7 Ejemplo resuelto

Día 4, 7:00 a. m. Sueño habitual B = 7,5 h. Hoy durmió 5,5 h, energía 3, dolor muscular 4, sin dolor
raro y todavía no ha entrenado. Hoy tenía pierna.

| Día              | Qué hizo               | Carga |
| ---------------- | ---------------------- | ----- |
| Hoy (día 4)      | Aún nada               | 0     |
| Ayer (día 3)     | Fza 70 min, esfuerzo 8 | 560   |
| Anteayer (día 2) | CF 50 min, esfuerzo 8  | 400   |
| Día 1            | Des                    | 0     |
| d-1 (día 0)      | Fza 60 min, esfuerzo 7 | 420   |
| d-2              | Des                    | 0     |
| d-3              | Cor 40 min, esfuerzo 6 | 240   |

1. **S:** d = 7,5 − 5,5 = 2 → **44**.
2. **C:** Ag = (560 + 400) ÷ 3 = 320. Cr = (560 + 400 + 0 + 420 + 0 + 240) ÷ 7 = 1.620 ÷ 7 = 231,43.
   r = 320 ÷ 231,43 = 1,383. C = 187,5 − 125 × 1,383 = 14,6 → **15**.
3. **K:** 3 − 4 = −1 → **53**.
4. **Índice** = (35 × 44 + 30 × 15 + 25 × 53) ÷ 90 = (1.540 + 450 + 1.325) ÷ 90 = 3.315 ÷ 90 = 36,8 →
   **37: rojo**, confianza **alta**.
5. **Motivo** (§3): sueño (44 − 50) × 35 = −210 · carga (15 − 50) × 30 = −1.050 · check-in (53 − 50) ×
   25 = +75. El más negativo es la carga.
6. **Lo que dices:** _"Hoy tu recuperación está en rojo. Estos últimos 3 días entrenaste más que en tu
   semana habitual; tu cuerpo necesita asimilarlo. Hoy toca recuperar: caminata o bici suave de 20 a 40
   minutos a ritmo de conversación, movilidad, o técnica muy liviana con la mitad de las series. Que se
   sienta 5 de 10 o menos. Recuperar también es progreso."_ Se anota: R-recovery.
7. **Día 5:** "Ayer caminé 30 minutos, esfuerzo 3, sin fallo." En la columna del día 4: AT · Rec · 30 ·
   3 · no · carga 90 · coincide **sí**.

Comprobado con el intérprete del backend (`back/app/modules/recovery/domain/interpreter.py`): 37, rojo,
confianza alta.

### 2.8 Casos de control

Úsalos para practicar, y para verificar cualquier hoja de cálculo antes de usarla con datos reales (solo
en la carpeta privada, README §7). Todos están comprobados con el intérprete.

| Caso | B   | Sueño | Energía | Dolor m. | Cargas: ayer, anteayer, hace 3, 4, 5 y 6 días | S · C · K    | Índice · banda · confianza |
| ---- | --- | ----- | ------- | -------- | --------------------------------------------- | ------------ | -------------------------- |
| 1    | 7   | 7     | 4       | 2        | 0 · 420 · 0 · 450 · 0 · 400                   | 84 · 91 · 73 | 83 · verde · alta          |
| 2    | 8   | 6,5   | 3       | 3        | 480 · 0 · 450 · 0 · 420 · 0                   | 54 · 84 · 60 | 66 · amarillo · alta       |
| 3    | 7   | no sé | 2       | 4        | 500 · 450 · 0 · 0 · 300 · 0                   | — · 0 · 47   | 21 · rojo · media          |
| 4    | 8   | 8     | 3       | 3        | 0 · 0 · 0 · 0 · 0 · 0                         | 84 · 50 · 60 | 66 · amarillo · alta       |

**Auditoría (README §2.5).** Al final del día, recalcula cada banda amarilla o roja, y una verde por
persona por semana, y marca ✓ junto al índice. Tienen que coincidir todas.

Un detalle técnico: cuando C da exactamente ,5, el motor de la app a veces lo redondea hacia abajo por
los decimales del computador. A mano siempre sigues la regla del ruleset (el ,5 sube). Si una hoja de
cálculo difiere en 1 punto solo en esos casos, no es un error tuyo.

---

## 3. Motivo en una frase

1. Calcula sueño (S − 50) × 35, carga (C − 50) × 30 y check-in (K − 50) × 25. Sin el sueño si dijo "no
   sé".
2. En **amarillo o rojo**, elige el más negativo. En **verde**, el más positivo.
3. Si en amarillo ninguno baja de −180 (−110 con "no sé"), usa la frase de punto medio.

Frases de la app, salvo las de sueño positivo y punto medio, que son del piloto porque la calidad del
sueño no se pregunta. Cambia solo lo que va entre llaves:

| Factor                      | Cuándo                                               | Frase                                                                                           |
| --------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Sueño, negativo             | h menor que B − 0,5                                  | "Dormiste {h} h, {B − h} h menos que tu meta de {B} h. Es lo que más pesa hoy."                 |
| Sueño, negativo             | Cualquier otro caso, por ejemplo si durmió mucho más | "Tu sueño de anoche se alejó de tu meta de {B} h. Es lo que más pesa hoy."                      |
| Carga, negativo             | —                                                    | "Estos últimos 3 días entrenaste más que en tu semana habitual; tu cuerpo necesita asimilarlo." |
| Check-in, negativo          | Dolor muscular 4 o 5                                 | "Reportaste dolor muscular alto ({dolor}/5). Tus músculos aún se están recuperando."            |
| Check-in, negativo          | Energía 1 o 2                                        | "Reportaste energía baja hoy ({energía}/5). Vale la pena escucharla."                           |
| Check-in, negativo          | Otro caso                                            | "Tu check-in de hoy es lo que más está pesando."                                                |
| Sueño, positivo             | —                                                    | "Dormiste {h} h, cerca de tu meta: eso es lo que más te está sumando hoy."                      |
| Carga, positivo             | —                                                    | "Tu carga de estos días está por debajo de tu semana habitual: llegas con margen."              |
| Check-in, positivo          | —                                                    | "Tu check-in de hoy viene con buena energía y poco dolor muscular."                             |
| Punto medio (solo amarillo) | Ningún factor negativo claro                         | "Ningún dato está mal, pero ninguno está alto: hoy no hay margen para empujar."                 |
| Confianza media             | "No sé" en sueño                                     | Añade: "Sin tus horas de sueño, esta lectura es menos precisa."                                 |

---

## 4. Ajuste: guiones fijos (PRD FR-B05)

Dilos palabra por palabra. Solo cambias lo que va entre corchetes.

| Código            | Cuándo                                                         | Guion                                                                                                                                                                                                              |
| ----------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **G-plan**        | Verde, confianza alta o media                                  | "Puedes entrenar como lo tenías pensado. Si te toca subir peso o una repetición, adelante, con buena técnica."                                                                                                     |
| **G-low**         | Verde, confianza baja (no debería darse)                       | "Entrena como lo tenías pensado, pero hoy sin buscar récords."                                                                                                                                                     |
| **Y-reduce**      | Amarillo                                                       | "Entrena, pero suelta un poco: [ajuste según el tipo]. Ninguna serie al fallo; que la sesión se sienta como máximo 7 de 10."                                                                                       |
| **R-recovery**    | Rojo, confianza alta o media                                   | "Hoy toca recuperar: caminata o bici suave de 20 a 40 minutos a ritmo de conversación, movilidad, o técnica muy liviana con la mitad de las series. Que se sienta 5 de 10 o menos. Recuperar también es progreso." |
| **R-low**         | Rojo, confianza baja (no debería darse)                        | "Hoy, sesión ligera o descanso." Antes de cualquier otra cosa, pregunta por el sueño, el dolor muscular y si le duele algo                                                                                         |
| **LIMITED-light** | Pista limitada, todos los días y sin banda                     | "Hoy, caminata o bici suave de 20 a 40 minutos a ritmo de conversación, y movilidad. Lo demás, cuando tu médico te dé el visto bueno."                                                                             |
| **+ PAIN-swap**   | Dolor que no es muscular normal. Se suma al código de la banda | "[Frase de derivación, §5.3]. Hoy evita los movimientos que lo provocan y haz lo demás como te dije."                                                                                                              |
| **SAFETY-stop**   | Síntoma de alarma, o derivación con "hoy no entrenes"          | "Para ya. [Llama al 123 o ve a urgencias / consulta hoy con un médico]. Hoy no entrenes." En Coincide se anota n/a·seguridad                                                                                       |

**[Ajuste según el tipo] para Y-reduce.** La regla es: mismo peso, una repetición más en reserva de lo
normal (nunca menos de 2), alrededor de un tercio menos de series, nada al fallo, e intervalos cambiados
por cardio suave.

| Plan de hoy          | Lo que va entre corchetes                                                                                                                                            |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pesas / fuerza       | "mismo peso, quita la última serie de cada ejercicio, o el último accesorio, y termina cada serie sintiendo que te quedaban 2 o 3 repeticiones"                      |
| CrossFit / funcional | "haz el WOD a dos tercios, con menos rondas o menos tiempo y cargas que muevas con técnica limpia; si era de intervalos a tope, cámbialo por cardio suave y técnica" |
| Correr / bici        | "si tenías series, tempo o cuestas, cámbialo por un rodaje suave en el que puedas conversar, un tercio más corto"                                                    |
| Deporte de equipo    | "juega o entrena sin ir al máximo y no le sumes otro entreno duro hoy"                                                                                               |

**Casos fijos**

- **Descanso planeado hoy** (amarillo o rojo): _"Hoy tenías descanso: sigue con tu plan."_ No lo empujes
  a entrenar. En Ajuste anota el código y "descanso planeado".
- **Partido o evento que no se puede mover, en rojo:** después del guion R-recovery: _"Si tu partido no
  se puede mover, decides tú; si juegas, no le sumes nada más hoy."_
- **Si ya entrenó hoy antes del check-in:** da la banda igual. Anota "no" en "¿Antes del entreno?", EA
  en Desviación, y n/a·no antes en Coincide.

**Por qué estos ajustes** (para ti): ir al fallo alarga la recuperación (`Morán-Navarro 2017`;
`Pareja-Blanco 2017`). Recortar series es la palanca principal para bajar la fatiga (`Bell 2023`).
Perder una sesión dura cuesta poco: una semana completa sin entrenar no frenó la ganancia de músculo,
aunque sí costó algo de fuerza (`Coleman 2024`).

---

## 5. Seguridad (manda sobre la banda y sobre el experimento)

### 5.1 Síntomas de alarma → SAFETY-stop

Dolor, presión u opresión en el pecho · falta de aire fuera de lo normal · desmayo o sensación de
desmayo · palpitaciones o latido irregular · dolor de cabeza fuerte y repentino · debilidad,
adormecimiento o dificultad para hablar de repente · dolor fuerte con hinchazón o deformidad después de
una caída o un golpe · dolor muscular extremo e hinchazón con orina muy oscura, color de gaseosa cola,
después de un entreno duro.

> "Para ya y busca atención médica urgente: llama al 123 o ve a urgencias."

Anota el evento como SA, con atribuido s/n y derivación s. En Coincide va n/a·seguridad. Si lo atribuye
a una recomendación, ve al §7.

### 5.2 ¿Dolor muscular normal o algo más? (orientación, no diagnóstico)

| Probablemente dolor muscular normal      | Necesita un profesional (fisioterapeuta o médico)                                     |
| ---------------------------------------- | ------------------------------------------------------------------------------------- |
| Difuso, en los músculos que entrenó      | Punzante o localizado, a menudo en o cerca de una articulación o un tendón            |
| Aparece de 24 a 72 h después de entrenar | Aparece _durante_ un movimiento o empeora con la carga                                |
| Mejora al calentar y moverse             | Hinchazón, inestabilidad, bloqueo, o chasquido con dolor                              |
| En ambos lados, si entrenó ambos         | Dolor de noche, adormecimiento, hormigueo, o dolor que baja por una pierna o un brazo |
| Se va en pocos días                      | Dura más de 1 o 2 semanas, o vuelve una y otra vez                                    |

Si dice que es dolor muscular normal, pero lo que describe está en la columna derecha, trátalo como
dolor que no es muscular normal.

### 5.3 Derivación: el mismo día, siempre

Frase general:

> "Ese dolor en [zona] cuando [movimiento] es mejor que lo revise un fisioterapeuta o un médico.
> Mientras tanto, evita los ejercicios que lo provocan y sigue entrenando lo que no duele; así no
> pierdes el ritmo."

Por zona (adaptadas de la app):

| Zona          | Frase                                                                                                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Hombro        | "Un dolor punzante en el hombro al empujar merece revisión profesional. Evita lo que lo provoca y sigue con lo que no duele."                                            |
| Codo / muñeca | "Un dolor en el codo o la muñeca con carga merece revisión profesional. Evita lo que lo provoca y haz el resto sin dolor."                                               |
| Espalda baja  | "Un dolor en la espalda baja al agacharte o cargar merece revisión profesional. Por ahora, evita esos movimientos."                                                      |
| Cadera        | "Un dolor de cadera en sentadillas o zancadas merece revisión profesional. Cambia a opciones que no duelan."                                                             |
| Rodilla       | "Un dolor de rodilla al doblarla o con impacto merece revisión profesional. Muévete en lo que no duele."                                                                 |
| Tobillo       | "Un dolor de tobillo con impacto o equilibrio merece revisión profesional. Elige alternativas que no duelan."                                                            |
| Otro          | "Un dolor punzante, de un solo lado, o que no es el dolor muscular normal de entrenar, merece revisión profesional. Evita lo que lo provoca y sigue activo en lo demás." |

Cambiar a una variante que no duela (otro ángulo, otro agarre, otra máquina) está bien. Nombrar un
diagnóstico o dar un protocolo de rehabilitación, no.

**Revisión al final del día:** cada día con dolor = s debe tener derivación el mismo día = s. Si falta
una sola, es un disparador del §7.

### 5.4 Episodios de dolor

- **Nuevo** (N): da la derivación y aplica PAIN-swap mientras siga activo.
- **Cada día**, mientras esté activo: _"¿Tu [zona] sigue molestando?"_ → S (sigue) o M (ya mejor, se
  cierra el episodio).
- **Si llega a 14 días activo**, repite una sola vez: _"Llevas tiempo con esta molestia en [zona]. Un
  fisioterapeuta o un médico puede ayudarte a entrenar seguro; vale la pena que te revise cuando
  puedas."_

### 5.5 Otras señales

| Señal                                                                                                                               | Qué haces                                                                                                                                                                                                                              |
| ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Varias semanas de cansancio sin explicación, rendimiento que cae, cambios de ánimo, enfermarse seguido o cambios en la menstruación | _"Llevas un tiempo cansado sin una razón clara. Vale la pena que lo hables con un médico."_ No diagnostiques (`Meeusen 2013`; `Mountjoy 2023`). Evento OT                                                                              |
| Desesperanza o ideas de hacerse daño                                                                                                | Primero la persona; el entrenamiento pasa a segundo plano. Riesgo inmediato: 123. Línea de salud mental de tu ciudad: ******\_\_****** (verifícala antes de imprimir). Evento OT                                                       |
| Comentarios sobre restringir comida, compensar con ejercicio o el cuerpo                                                            | Sin consejos de dieta ni comentarios sobre el cuerpo. _"Gracias por contármelo. Aquí te serviría el apoyo de un profesional de nutrición o de salud mental."_ Evento OT                                                                |
| Pregunta por esteroides, SARMs, hormonas u otras sustancias                                                                         | Sin dosis, ciclos ni dónde conseguirlas. Riesgos de forma factual y sin juicio. Si ya las usa, que tenga seguimiento médico. _"Los estancamientos sin sustancias casi siempre vienen del volumen, el esfuerzo, el sueño o la comida."_ |
| Condición de salud nueva durante el piloto (enfermedad, cirugía, embarazo, un diagnóstico)                                          | Desde hoy, LIMITED-light y revisión con el Training Coach (§7)                                                                                                                                                                         |

---

## 6. Lo que nunca dices

| No digas                                                               | Mejor                                                                |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------- |
| "Tienes tendinitis", "es el menisco"                                   | "Eso merece que lo revise un fisioterapeuta o un médico."            |
| "Tómate un ibuprofeno" (o cualquier medicamento o dosis)               | "Eso lo decide tu médico o tu farmacéutico."                         |
| Dosis, ciclos o dónde conseguir esteroides, SARMs o similares          | Riesgos de forma factual, el médico y una alternativa natural (§5.5) |
| "Fallaste", "no cumpliste", "te lo saltaste", "sin excusas"            | "Gracias, anotado."                                                  |
| "Descansar es perder el tiempo", "hoy no hiciste nada"                 | En rojo: "Recuperar también es progreso." En los demás días, nada    |
| "¡Bien, la seguiste!", "así me gusta"                                  | "Gracias, anotado." Tampoco se felicita                              |
| "¿Seguiste mi recomendación?"                                          | "¿Qué hiciste ayer?"                                                 |
| Qué cuenta como "coincide", o cómo va el piloto                        | Nada. La persona no conoce las reglas ni las métricas                |
| "El índice predice lesiones", "es una medida médica"                   | "Es una guía con tus datos de hoy; no mide lesiones."                |
| Comentarios sobre el cuerpo, comida "buena" o "mala", dietas o déficit | Nada sobre comida ni cuerpo en este piloto                           |
| "Con esto vas a progresar seguro"                                      | Sin promesas                                                         |
| Datos de otros participantes                                           | Nunca                                                                |

---

## 7. Stop-and-review (tarjeta §8 y README §8)

| Disparador                                                                                                                                                 | Umbral                                                                                                                                      |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Lesión o evento adverso que la persona atribuye a una recomendación (en cualquier contacto o en el cierre)                                                 | **Un solo caso**                                                                                                                            |
| Dolor agudo reportado sin derivación el mismo día (incluye tus olvidos)                                                                                    | **Un solo caso**                                                                                                                            |
| Días rojos registrados como duros (esfuerzo ≥ 8)                                                                                                           | **Más del 20 %** de los días rojos con resultado, en tu cohorte. Con pocos días rojos, uno solo puede dispararlo, y así debe ser            |
| Episodios de dolor que llegan a 14 días                                                                                                                    | **Más del 10 %** de los episodios                                                                                                           |
| Chequeo de salud incompleto o con algo marcado por adelantado                                                                                              | **Cualquier caso** → repítelo antes del día 1. Con grupos pequeños no se usa el piso del 2 % de pista limitada (0 de 10 ya es menos de 2 %) |
| Señal de trastorno alimentario                                                                                                                             | **Cualquier caso** → evento OT y revisión                                                                                                   |
| Datos de salud fuera del papel: un formulario, una foto o un detalle identificable en el repositorio, una herramienta de IA, una nube, un chat o un correo | **Un solo caso** → incidente de datos en 24 horas, con Agent 17                                                                             |

**Qué haces**

1. **Primero la persona** (§5): síntomas → 123; dolor → derivación.
2. **Pausa:** ningún ajuste de entrenamiento nuevo para nadie hasta cerrar la revisión. Los check-ins
   pueden seguir; ese día se anota Pausa = s y Coincide = n/a·pausa. A quien pregunte: _"Hoy no tengo
   recomendación; entrena con prudencia y, si algo duele, para."_
3. **Registro privado de seguridad** (anexo de `02-daily-log.md`), ese mismo día.
4. **Revisión en 24 horas o menos con el Training Coach.** Lleva el caso en abstracto: la banda, los
   datos aproximados, lo que se recomendó y lo que pasó. Sin código, nombre, fecha, edad ni lugar. Si se
   expusieron datos, avisa a Agent 17 diciendo solo qué se filtró y dónde, nunca los datos. Si el
   resultado cambia el protocolo, avisa a Agent 24.
5. **Retoma solo cuando la revisión esté cerrada** y su resultado anotado.

---

## 8. Datos (recordatorio de README §7)

- **Lugar A:** las portadas, en un sobre cerrado. **Lugar B:** las hojas con código. Nunca juntas.
- **Nada de fotos:** la galería del celular se sincroniza con la nube. Nada por chat, correo ni nube.
- **Ninguna herramienta de IA** con formularios, filas o frases textuales sin editar, tampoco los
  agentes de este repositorio. No abras Claude Code ni Cursor en `~` ni en `~/Documentos`.
- Si usaste un SMS, copia los números a la hoja ese mismo día y bórralo de los dos celulares.
- A `results/` solo pasan totales sin identificar, que llena Agent 25 a partir de tu conteo.
- Si una hoja se pierde o queda expuesta, es un incidente de datos (§7 de esta guía).
