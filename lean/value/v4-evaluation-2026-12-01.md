# Evaluación v4 — giro a "bajar de peso" (2026-12-01)

Fuente de la sección v4 de [`planing/implementation-plan.md`](../../planing/implementation-plan.md). Reúne los
reportes de los agentes `product-manager` (Agent 03) y `ui-ux` (Agent 09) sobre
[`init_offers.md`](init_offers.md), y la decisión de arquitectura. Ningún agente modificó archivos al producirlos.
Diagrama (privado): https://claude.ai/artifact/4EC89R7rLDPZHQzDaGX1B9

**Decisión del fundador (2026-12-01):** construir ya y validar en producción
([`lean/learning-log.md`](../learning-log.md)). Nada de este documento es evidencia de cliente.

**Decisión de arquitectura:** evolución, no reescritura. Mismo stack (Expo + SQLite offline-first, `rulesets/` con
gemelos TS/Python, FastAPI monolito modular, PostgreSQL, coach LLM con tope). Cambia el centro del dominio: del índice de
recuperación a **programa → Plan del día**; el índice pasa a "Energía de hoy".

---

## Parte A — Product manager (Agent 03)

### A1. Producto replanteado

| Campo                   | Propuesta                                                                                                                                                                                                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Usuario objetivo**    | Adultos de 25 a 45 años en Colombia que quieren bajar grasa y tienen poco tiempo. Entrenan entre 0 y 2 veces por semana o de forma irregular. Pivote de segmento y de necesidad                                                                                                      |
| **Early adopter**       | Red del fundador, sobre todo mujeres de 28 a 45 años (hipótesis; pista del concierge ola 0, n = 3), que intentaron bajar de peso en los últimos 12 meses sin lograrlo. n = 3: solo una pista                                                                                                                          |
| **JTBD**                | "Cuando tengo poco tiempo y ya fallé antes, dame una sola ruta mínima, qué comer y qué entrenar hoy, que encaje en mi semana, para bajar grasa sin volver a empezar cada lunes"                                                                                                      |
| **Promesa beta**        | **4 semanas** de proceso: plan mínimo, hábito instalado y primera tendencia de cintura y peso. 12–16 semanas solo cuando existan ciclos encadenados                                                                                                                                  |
| **North star**          | **Semanas con el mínimo cumplido**: % de la cohorte semanal activada que cumple su mínimo (≥ 75 % de las sesiones planeadas, hechas o parciales, y ≥ 3 días con comida registrada) en las semanas 3 y 4                                                                              |
| **Métricas de entrada** | (1) Activación D7: % que termina la ruta de 7 días. (2) Vuelta tras tropiezo: % que no cumple una semana y la siguiente sí. (3) Medición sostenida: % con ≥ 2 promedios semanales de peso o cintura en la semana 4 (no se calcula en ramas TCA ni de baja disponibilidad energética) |
| **Vetadas**             | Descargas, vistas de contenido, recetas abiertas, total de sesiones sin denominador                                                                                                                                                                                                  |

### A2. Recorte de los 49 bonos

| Grupo (bonos)                                                                                                                 | Tipo                                            | Prioridad                                       |
| ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ----------------------------------------------- |
| Día 1 al día 7                                                                                                                | app-new                                         | **Must**                                        |
| Modo principiante: RIR sin calculadora, Mismo músculo otro nombre, Técnica en 60 seg                                          | app-new + content                               | **Must**                                        |
| Plan mínimo: Semana de 15 minutos, Oficinista express, Día mínimo ganador, Día duro / día bueno, Padre en 10 min              | app-existing (`minimal`, bandas) + app-new      | **Must**                                        |
| Dolor: Rodillas felices, Entreno por encima del dolor                                                                         | app-existing                                    | **Must** (sin trabajo nuevo)                    |
| Comida base: Comida de verdad, Sin contar obsesivo, Menú sin X, Planta con proteína, Saciedad programada                      | app-existing (parcial)                          | **Must** (sin trabajo nuevo)                    |
| Cero cocina, Guía del comedor                                                                                                 | content primero; luego etiquetas en el catálogo | **Must**                                        |
| Medición: Registro de 30 seg (+ cintura), La báscula miente menos                                                             | app-existing + app-new (cintura)                | **Must**                                        |
| Victorias pequeñas (conteo ascendente, sin rachas)                                                                            | app-new                                         | **Must**                                        |
| Salud: Hambre con contexto, Ritmo clínico-friendly, Fuerza después de los 40+                                                 | app-existing (ramas) + content                  | Must solo la seguridad actual; contenido Should |
| Vida real: Protocolo viernes–domingo, Viernes con techo, Modo evento, Fiestas sin abandonar                                   | content                                         | Should                                          |
| Antojos: Antojos bajo control, Amor al pan, Antes de abrir el refri, Oficina y noche, Home office blindado, Despensa a prueba | content (revisado por `nutrition-coach`)        | Should                                          |
| Compras y familia: Carrito listo, Déficit económico, Una olla dos versiones, Gym sin vergüenza                                | content                                         | Should                                          |
| Desatascador, Dormir para adelgazar, Lento y firme                                                                            | app-existing (parcial) + content                | Should                                          |
| Coach humano: Por qué falló antes, Salir del modo castigo, Solo esto 12 semanas, Promesa por hábitos (garantía)               | coach-human                                     | Should (concierge hoy, no app)                  |
| Anti-rebote                                                                                                                   | app-new (mantenimiento)                         | Won't-now (requiere ciclos encadenados)         |
| Plan de turnos, Maleta fitness                                                                                                | app-new                                         | Won't-now                                       |
| Delivery sin arruinar                                                                                                         | Choca con la regla C4 (pide "macros aprox")     | Won't-now; si vuelve, solo contenido sin macros |

### A3. Historias de usuario (Must)

| #    | Historia                                                                                                | Criterio de aceptación                                                                                       |
| ---- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| US-1 | Como principiante, quiero una sola tarea por día durante mis primeros 7 días                            | Cada día muestra un solo CTA; en D7 existen medición base, primer entreno y ≥ 3 días con comida              |
| US-2 | Como persona que nunca entrenó, quiero una opción "Estoy empezando"                                     | Genera 2–3 días de 20–30 min con el volumen más bajo                                                         |
| US-3 | Como principiante, quiero ver el esfuerzo en palabras y no "RIR 2"                                      | Ninguna sesión en modo principiante muestra la cadena "RIR"                                                  |
| US-4 | Como principiante, quiero registrar cada ejercicio en un toque (hecho / parcial / no pude)              | No se pide carga, repeticiones ni RIR por serie; el resultado usa el mismo modelo                            |
| US-5 | Como usuario en casa, quiero un plan sin declarar pesos exactos                                         | Plan con "solo mi cuerpo" en ≤ 3 respuestas sobre equipo                                                     |
| US-6 | Como usuario, quiero ver cada ejercicio con nombre coloquial, una indicación y una imagen, sin conexión | 100 % del catálogo de principiante con los tres campos, offline                                              |
| US-7 | Como usuario, quiero medir mi cintura cada semana                                                       | Opcional, con su unidad, promedio, bloqueada igual que el peso en ramas TCA / baja disponibilidad energética |
| US-8 | Como persona que no cocina o come fuera, quiero opciones sin fogón y una guía del corrientazo           | ≥ 1 opción sin cocina por comida en el perfil por defecto; nada muestra kcal                                 |
| US-9 | Como persona que perdió una semana, quiero retomar sin culpa                                            | Las sesiones perdidas no se acumulan; conteo ascendente, sin rachas ni "fallaste"                            |

### A4. Qué cambia en cada documento

| Documento        | Cambio                                                                                                                                                                                                                                                                                                                                   |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PRODUCT.md`     | _Users_: nuevo segmento y early adopter. _Product Purpose_: el héroe es la ruta mínima; el índice es insumo de "Día duro / día bueno". _Success_: north star nueva. _Capabilities_: modo principiante y cintura. _Out of MVP_: varios mesociclos a fase posterior. _Lexicon_: agregar "mínimo"; el índice deja de ser el término central |
| `PRD`            | §1 problema · §2 persona y JTBD · §3 tesis y trazabilidad · §4.1 nuevo alcance (ruta y principiante) · FR-B17 opción de experiencia · FR-B18 inventario opcional · FR-B21/B22 registro de principiante · FR-D09 la cintura sale de "No preguntado" · §7 métricas · §8 Q-V3-01 (técnica) entra al alcance · §11 riesgos                   |
| `lean-canvas.md` | Problema, Segmentos, Early adopters, UVP, Solución, Alternativas (nutricionista, gimnasio, redes, Noom), Canales, Métricas clave, registro de revisión. Todo sigue `[assumed]`                                                                                                                                                           |
| `assumptions.md` | Formalizar A-019 y el supuesto de bajar grasa. **Choque de IDs:** el borrador de EXP-007 llama "A-020 candidata" a un supuesto nuevo, pero A-020 ya existe (mini-onboardings)                                                                                                                                                            |

### A5. Riesgos y decisiones

| Tema                             | Recomendación                                                                                                                                                                                |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Menciones a médicos              | En planes, sin derivación médica (decisión del fundador). En la app se mantienen PAR-Q, triage de dolor y ramas TCA como piso de seguridad; la salida del modo limitado pasa a autodeclarada |
| Promesa                          | 4 semanas                                                                                                                                                                                    |
| Garantía                         | No aplica en beta gratis. En oferta pagada: extensión del acompañamiento, no devolución; condición = north star; sin garantía para ramas TCA / baja disponibilidad energética                |
| Riesgo TCA                       | Promesa de bajar peso a mujeres de 25–45 sube el riesgo: mantener F4, copy neutral, cero kcal                                                                                                |
| Explosión de contenido           | Paquete Must de ~10 piezas, revisadas por `nutrition-coach` y `training-coach`                                                                                                               |
| Reclutamiento solo en red propia | Cohortes pequeñas: lecturas direccionales; usar EXP-006 con la promesa de bajar grasa como brazo                                                                                             |

### A6. Capacidades de dominio para la arquitectura

1. Horizonte de N ciclos encadenados con fase (pérdida de grasa → mantenimiento) — fase posterior.
2. Motor de ruta por día (día 1 al 7): una tarea por día, reanudable, offline.
3. Nivel de experiencia "principiante" que cambia catálogo, volumen y copy.
4. Dos modos de registro (un toque por ejercicio, o por serie con carga / reps / RIR) sobre el mismo modelo de resultado.
5. Inventario aproximado u opcional (solo peso corporal; ligero / medio / pesado).
6. Catálogo de ejercicios con contenido: nombre coloquial por idioma, indicación y medio, offline.
7. Medidas corporales (cintura): promedio semanal, con unidad, bloqueables por ramas de seguridad.
8. "Mínimo semanal" por usuario y su evaluación ascendente (north star y garantía).
9. Paquetes de contenido versionados, offline, localizados, etiquetados por problema, filtrados por ramas de seguridad.
10. Atributos nuevos en recetas: sin cocina, tipo de local, presupuesto, snack, familia. Sin kcal.
11. Estado comercial (fase 2): acceso pagado y elegibilidad de garantía.
12. Revisión humana en el circuito (fase 2): cola de revisiones de semanas 2 y 4.

---

## Parte B — UI/UX (Agent 09)

### B1. IA y navegación

- **Tabs:** `Hoy · Entreno · Comida · Progreso`. Sueño deja de ser tab (pantalla en stack, accesible desde Progreso y Perfil); el registro de sueño queda en Hoy ("Registro de 30 s").
- **Héroe de Hoy:** el **Plan del día**, máximo 3 ítems y un solo CTA primario; "Día N de 7" durante la ruta.
- **Índice:** nivel 2, renombrado **"Energía de hoy"** (alta / media / baja; icono + palabra + color). El 0–100 solo en "¿Por qué?". Su trabajo es elegir la versión del entreno.

| Pantalla                                                    | Decisión | Nota                                                                                                                                        |
| ----------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Bienvenida, código, consentimiento, 4 datos                 | Mantener |                                                                                                                                             |
| Mini-onboarding Entreno §6.0                                | Cambiar  | Repartido en días 1–2 de la ruta; "Estoy empezando"; casa = "mi cuerpo + una silla" por defecto; inventario con pesos solo si "tengo pesas" |
| Mini-onboarding Comida F1–F6                                | Cambiar  | F3/F4 en el Día 1, **antes** de cualquier peso; F5 al Registro de 30 s                                                                      |
| Mini-onboarding Sueño                                       | Quitar   | Línea base desde los primeros registros; editable en Perfil                                                                                 |
| Revelación del plan                                         | Cambiar  | "Tu ruta de 7 días"                                                                                                                         |
| Hoy                                                         | Cambiar  | Héroe = Plan del día                                                                                                                        |
| Check-in (sheet)                                            | Cambiar  | "Registro de 30 s"                                                                                                                          |
| Sesión guiada                                               | Cambiar  | Modo principiante                                                                                                                           |
| Comida                                                      | Cambiar  | Selector de situación + guías; el peso pasa a Progreso                                                                                      |
| Progreso (tab), Revisión semanal, Guías, Día mínimo (sheet) | Nuevas   |                                                                                                                                             |
| Coach, Perfil, ProposalCard                                 | Mantener | Perfil suma: modo principiante, días de pesaje, día de revisión                                                                             |

### B2. Flujos clave

- **A. Primer uso → Día 1…7:** 4 datos → "¿Qué quieres lograr?" ("Bajar de peso" primero, sin preseleccionar) → "¿Cuánto tiempo tienes?" (15 / 20–30 / 45 min; 2 / 3 / 4 días) → "¿Dónde?" (Casa: cuerpo + silla · Gym) → chequeo de salud (sin "Saltar") → Comida F3/F4 + F1 → "Tu ruta de 7 días". D1 registro base (peso + cintura) · caminata 10 min · "Arma tu plato" · D2 primer entreno corto en casa · D3 guía "Comer fuera / Cero cocina" · D4 entreno + "RIR sin calculadora" · D5 presentación de "Día mínimo" · D6 "Protocolo viernes–domingo" · D7 primera revisión semanal y plan de la semana 2.
- **B. Día normal:** aviso "Tu plan de hoy está listo" → Registro de 30 s (sueño "igual que ayer" + energía con un toque + peso si toca) → el Plan del día muestra la versión del entreno según la energía → sesión guiada → ✓ "Proteína en el almuerzo" → por la noche "¿Cómo comiste hoy?" → "Listo por hoy".
- **C. Día mínimo:** "¿Día complicado? Haz lo mínimo" siempre visible → [Poco tiempo] [Sin energía] [Las dos] → 2 cosas: moverse (`minimal` 15–20 min o caminata 10 min) + proteína en la próxima comida; con energía baja, descanso o caminata suave → "Con esto, hoy cuenta" (día completo) → "Volver al plan completo" siempre disponible → si se usa ≥ 2×/semana durante 2 semanas, proponer bajar días (§6.2).
- **D. Sesión principiante:** resumen (4 ejercicios · ~20 min · en casa) → nombre común + alias + Técnica en 60 s (3 claves) → serie prellenada, un toque "Hice las 10"; "Hice menos" abre stepper; "No pude" ofrece versión más fácil → solo en la última serie "¿Cuántas más podías hacer?" (Ninguna / 1 o 2 / 3 o más) → descanso con temporizador → cierre "¿Qué tan duro fue?" con anclas en palabras.
- **E. Revisión semanal:** tarjeta "Tu semana está lista" → victorias pequeñas (máx. 5) → chips opcionales → peso promedio + cintura frente a un rango esperado (o "Tendencia en 2 semanas" + qué falta) → una sola decisión ("Seguir igual" por defecto) → "Empezar semana N". Con `ed_signals`: sin medidas, solo victorias.
- **F. Guía desde Comida:** "¿Dónde comes hoy?" (Casa · Fuera · Sin cocinar · Domicilio) → filtra opciones + tarjeta "Guía del comedor" → 3 reglas + qué pedir por tipo de local (corrientazo, comida rápida, asadero, panadería) → "Lo pedí" registra con un toque → offline.

### B3. Componentes

| Estado  | Componentes                                                                                                                                                                                                                                                                                                                                                                               |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reusar  | Button, Card, Text, Num, Banner, Sheet, Snackbar, Skeleton, EmptyState, SegmentedControl, ChipMultiSelect, NumberStepper, Slider, TrendMini, CoachChat, SleepLogForm, NutritionCheckin, WalkForm, ComplementaryChecklist, RestConfirm, GuidedRestTimer, ProposalCard, MealsCard / MealSlotSection / RecipeOptionCard / RecipeDetailSheet, FoodPrefsSheet, AnchorsCard, OnboardingScaffold |
| Adaptar | `RoutineList` → Plan del día · `RoutineItemRow` (tipos `food_focus`, `track`, `guide`) · `RecoveryIndexCard` (variante "Energía de hoy") · `BandPill` · `CheckinScales` (variante rápida) · `GuidedSetLogCard` → `SetRow` principiante · `WeightCard` (+ cintura, a Progreso) · `TodayAccumulatedSection` · `GoalOptionGrid` · `MainTabs`                                                 |
| Nuevos  | `RouteProgress`, `MinimalDaySheet`, `QuickLogSheet`, `WinsList`, `WeeklyReviewScreen`, `ProgressScreen`, `GuideScreen` + `GuideCard`, `TechniqueSheet`; planeados en el brief §8.4 sin construir: `SetRow`, `LoadStepper`, `MediaSlot`, `UnitNumberField` (falta variante cintura cm/in), `ReferralCard`                                                                                  |
| Retirar | `NextActionCard`, `TodaySessionCard`                                                                                                                                                                                                                                                                                                                                                      |

### B4. Principios de copy

- Tendencias, no días: "Mira tu promedio de la semana, no el peso de hoy."
- Mínimos, no máximos: "Si solo haces 2 cosas hoy, que sean estas." Nunca "sin excusas".
- Sin comida buena o mala: "Pan sí: uno al día, el que más te guste." Fuera: "pecado", "cheat", "quemar", "ganarte la comida".
- Primero el nombre común; RIR se dice "Te quedaban 2 más".
- Descansar y hacer lo mínimo cuentan: "Hoy descansaste. También es avanzar."
- Ritmo honesto: "0,5–1 kg por semana es buen ritmo; algunas semanas no verás cambio y es normal."
- Victorias sin báscula y sin hablar del cuerpo. Fuera: "abdomen plano", "flacidez".
- Sin enviar al médico; los pisos de seguridad se quedan ("Si sientes dolor en el pecho, para y llama al 123"). Vocabulario es-CO: domicilio, corrientazo, almuerzo.

### B5. Accesibilidad (para Agent 15)

`RouteProgress` se lee como una frase ("Día 3 de 7, 2 completados"); "Energía de hoy" con icono + palabra + color y se anuncia al cambiar; "¿Cuántas más podías hacer?" como radiogroup; botones de resultado ≥ 48 dp apilados; "Volver al plan completo" visible, no en un toast temporal (WCAG 2.2.1); tendencias con flecha + palabra + texto alternativo, sin animaciones de celebración; guías con encabezados `header`, legibles al 200 %, sin texto en imágenes.

### B6. Hallazgos en el código actual

- Etiquetas de tabs fijas en inglés en `front/src/navigation/MainTabs.tsx`.
- `GuidedSetLogCard` pide RIR con TextField en todas las series de trabajo; app-flow §6.3 lo pide solo en la última.
- `routine.weeklyWalkCount` ("{{count}} de {{goal}}") se lee como cuenta regresiva; §5.1 pide contar hacia arriba.
- El tipo de sesión `minimal` existe en `domain/types.ts` pero nada lo genera.
- ActiveLimited sale con "Mi médico me dio el visto bueno": choca con "sin vía al médico".

### B7. Requisitos de la UI para la arquitectura

1. View-model `DayPlan` por fecha lógica (máx. 3 ítems, un primario), determinista y offline.
2. `beginner_mode` por usuario (editable).
3. `route_progress`: inicio, día N, tareas hechas; un día salteado nunca se muestra como fallado.
4. `day_mode` por fecha (`full` / `minimal` + motivo), reversible; generador de la sesión `minimal`.
5. Medidas: cintura con unidad + días de pesaje; bloqueo por `ed_signals` y obstétrico.
6. Snapshot semanal persistido; el cambio de la semana va por el pipeline de propuestas con handoff a los coaches.
7. RIR por rangos (rango + equivalente numérico de `training-coach`); RIR solo en la última serie.
8. Catálogo: `common_name_key`, `alias_key`, 3 `cue_keys`, `media_ref` opcional; offline.
9. Guías: JSON versionado es/en, empaquetado, deep links desde Hoy / Comida / Entreno; sin CMS.
10. Recetas con tags `situation` (home, no_cook, eating_out, delivery) y presupuesto.
11. Check-in rápido (energía + dolor sí/no) con confianza más baja: cambio de ruleset con semver + paridad.
12. Navegación: tab Sueño a stack; redirigir deep links de notificaciones.
