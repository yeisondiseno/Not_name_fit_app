# PRD — Not_name_fit_app

**Documento de Requisitos del Producto (MVP)**

| Campo | Valor |
| ----- | ----- |
| **Producto** | Not_name_fit_app — Coach de recuperación y composición corporal para Latinoamérica |
| **Fecha** | 22 de julio de 2026 |
| **Autor / rol** | Digital Project CEO (metodología de producto) |
| **Base** | `investigation/01_reporte_investigacion.md`, `investigation/02_plan_de_negocios.md` |
| **Fase del roadmap** | MVP (meses 2–6) |
| **Estado del repo** | Greenfield (sin código; solo investigación) |

> **Nota de alcance del agente:** el agente `digital-project-ceo.md` está redactado para otro producto (CotizaMe, SaaS B2B de cotizaciones). Aquí se reutiliza únicamente su **rol, metodología y plantilla de salida**, aplicados a Not_name_fit_app.

---

## 1. Propósito y problema

- **Problema:** la fatiga se acumula en silencio. Las personas entrenan, duermen mal y comen sin ajustar; no notan la sobrecarga hasta el estancamiento, la lesión o el burnout. Casi ninguna app **cierra el bucle** sueño → recuperación → entrenamiento → nutrición; se quedan en tableros de datos sin traducirlos en una **decisión clara**.
- **Usuario principal:** adultos 25–45 años en Colombia que entrenan de forma constante (fuerza o deporte recreativo, no principiantes absolutos ni élite), que ya han vivido estancamiento/sobreentrenamiento, con teléfono **Android de gama media** y sin dependencia de wearables caros.
- **Momento de uso:** diario, en menos de 30 segundos (check-in mañana/noche + consulta puntual al coach).
- **Por qué ahora:** hueco real en **español / bajo ancho de banda / LatAm**, mercado desatendido por los gigantes (Noom, MyFitnessPal, Fitbod) optimizados para EE.UU., inglés y wearables premium.
- **ROI para el usuario:** una decisión diaria accionable ("hoy exígete / hoy descansa") que previene lesiones y estancamiento.

---

## 2. Hipótesis y éxito

- **Tesis de producto:** *un coach en español que traduce señales corporales (sueño + carga + check-in) en un índice de recuperación diario con una recomendación clara logra retención superior al promedio del sector en el usuario latinoamericano.*
- **Hipótesis comprobable (MVP):** si damos un índice de recuperación diario accionable con baja fricción, ≥50 % de los usuarios del beta seguirán activos a los 30 días (vs. 50–60 % de abandono típico del sector a 3 meses).

### Métricas de éxito (beta cerrado, 100–300 usuarios)

| Métrica | Objetivo MVP |
| ------- | ------------ |
| **North star** | Días con check-in completado + índice consultado por usuario/semana ≥ 4 |
| Retención D30 | ≥ 50 % |
| Retención D90 | ≥ 40 % |
| Adherencia al check-in diario | ≥ 60 % de días activos |
| Precisión percibida del índice (encuesta) | ≥ 4/5 |
| NPS del beta | > 40 |

- **Monetización:** **fuera del MVP.** El beta es gratuito; el objetivo es validar retención y valor, no ingresos. Paywall/freemium se diseña en Fase 2.

---

## 3. Alcance del incremento (MVP — AHORA)

### 3.1 Incluye

1. **Onboarding + línea base:** registro simple, datos básicos (edad, sexo biológico opcional, objetivo, nivel de actividad), captura de línea base de sueño y disponibilidad para entrenar.
2. **Registro de sueño (manual):** horas dormidas y calidad percibida.
3. **Registro de entrenamiento (rápido):** tipo, duración e intensidad percibida (RPE 1–10).
4. **Check-in diario de ~15 s:** energía, ánimo y dolor muscular (escalas cortas).
5. **Índice de recuperación diario (motor por reglas):** número 0–100 + etiqueta accionable + explicación en una frase, en español natural.
6. **Coach conversacional IA (con tope de mensajes):** chat en español aterrizado en los datos del usuario, con límite diario de mensajes (control de costo y base del futuro paywall).
7. **Historial simple:** vista de los últimos 7–14 días de índice y adherencia.
8. **Notificaciones proactivas básicas:** recordatorio de check-in y aviso cuando el índice sugiere descanso o exigencia.

### 3.2 Fuera de alcance explícito (MVP)

- Registro de alimentación por foto/voz y **estimación de grasa corporal por foto** → Fase 2.
- Integraciones con **Google Fit / Health Connect / Apple Health** → Fase 2 (MVP es **registro manual únicamente**).
- **iOS** (la arquitectura en React Native lo habilita, pero no se publica en MVP).
- **Paywall / suscripciones / pagos** → Fase 2.
- Multi-país (MVP arranca solo en **Colombia**), analítica avanzada, tendencias longitudinales largas, B2B, segmento GLP-1, integración con wearables, comunidad/retos.

### 3.3 Dependencia de fase anterior

- **Fase 0 (validación):** landing en español + lista de espera + 30–50 entrevistas. Se asume iniciada/en curso; el MVP recluta a su beta desde esa lista.

---

## 4. Requisitos funcionales (mínimos)

### 4.1 Onboarding y cuenta

1. Registro con email o teléfono (verificación simple) y sesión persistente.
2. Cuestionario inicial (≤ 6 pantallas) que define **línea base** de sueño objetivo, días de entrenamiento y objetivo principal.
3. El usuario puede editar sus datos base desde ajustes.

### 4.2 Registro diario

1. **Sueño:** el usuario ingresa horas dormidas y calidad (1–5). Un toque para "igual que ayer".
2. **Entrenamiento:** selección de tipo (fuerza, cardio, deporte, otro), duración e **RPE 1–10**. Opción "no entrené hoy".
3. **Check-in:** 3 escalas cortas (energía, ánimo, dolor muscular) completables en ~15 s.
4. Todos los registros son **editables** el mismo día y offline-first (se sincronizan al reconectar).

### 4.3 Índice de recuperación (motor por reglas)

1. Se calcula un valor **0–100** combinando, con pesos configurables:
   - Sueño (horas vs. línea base + calidad).
   - Carga de entrenamiento reciente (RPE × duración, ventana de 3–7 días).
   - Check-in (energía, ánimo, dolor).
2. Se traduce a **una de tres bandas** con recomendación clara:
   - **Verde ("hoy exígete")**, **Amarillo ("carga moderada / escucha tu cuerpo")**, **Rojo ("hoy descansa o sesión ligera")**.
3. Muestra **una frase de explicación** ("llevas 3 noches por debajo de tu sueño base").
4. **Honestidad sobre incertidumbre:** si faltan datos, el índice se muestra como estimación de baja confianza, no como número exacto.
5. La lógica de pesos y umbrales vive en configuración (para iterar sin releases).

### 4.4 Coach conversacional IA (híbrido, con tope)

1. Chat en español que recibe una pregunta libre y responde **aterrizado en los datos del usuario** (índice de hoy, tendencia de sueño, últimos entrenamientos).
2. **Tope diario de mensajes** (parámetro configurable, ej. 5/día) — al alcanzarlo, se muestra mensaje explicando el límite (base del futuro upsell).
3. El índice y las recomendaciones base **no dependen del LLM**: si el chat falla o no hay red, el usuario sigue recibiendo su índice por reglas.
4. **Salvaguardas:** el coach no da diagnóstico médico; ante señales de dolor agudo/lesión recomienda consultar a un profesional; lenguaje no aversivo; no refuerza metas extremas.

### 4.5 Historial y notificaciones

1. Vista de **últimos 7–14 días**: índice diario, adherencia al check-in, resumen simple.
2. Notificación diaria de recordatorio de check-in (hora configurable).
3. Notificación proactiva cuando el índice cruza a rojo (sugerencia de descanso) o a verde tras varios días de carga.

---

## 5. Requisitos no funcionales (relevantes)

- **Plataforma:** Android (mínimo objetivo gama media, Android 9+). Código en **React Native**, arquitectura preparada para iOS sin reescritura.
- **Idioma:** español (es-CO) desde día 1; estructura i18n lista para más locales, pero sin traducciones adicionales en MVP.
- **Bajo ancho de banda / offline-first:** registros e índice funcionan sin conexión; sincronización diferida. El chat IA es la única función que requiere red.
- **Rendimiento:** arranque en frío < 3 s en gama media; cálculo de índice instantáneo (local).
- **Costo IA controlado:** tope de mensajes + prompts compactos; presupuesto por usuario acotado.
- **Privacidad:** datos de salud tratados con consentimiento explícito; sin fotos corporales en MVP (se difiere con estimación de grasa); política de datos clara en español.
- **Bienestar:** copy revisado para lenguaje no aversivo; rangos saludables; sin refuerzo de objetivos extremos.
- **Accesibilidad:** tamaños de toque adecuados, contraste AA, textos legibles.

---

## 6. Dependencias y datos

### 6.1 Frontend (`front/` propuesto)

- **React Native** (Expo o CLI a decidir por arquitectura), navegación por pestañas: Hoy (índice + check-in), Registrar, Coach, Historial, Ajustes.
- Almacenamiento local (offline-first) + capa de sincronización.
- i18n con namespaces (`onboarding`, `daily`, `coach`, `history`, `settings`).

### 6.2 Backend (`back/` propuesto)

- API para: auth, perfil/línea base, registros (sueño, entrenamiento, check-in), cálculo/persistencia de índice, proxy del coach IA (para ocultar la clave del LLM y aplicar el tope de mensajes).
- **Motor de índice** ejecutable tanto local (para offline) como en servidor (fuente de verdad); reglas y pesos versionados.

### 6.3 Modelo de datos (entidades mínimas)

- `User` (auth, perfil, línea base, objetivo, país).
- `SleepLog` (fecha, horas, calidad).
- `WorkoutLog` (fecha, tipo, duración, RPE).
- `DailyCheckin` (fecha, energía, ánimo, dolor).
- `RecoveryScore` (fecha, valor 0–100, banda, factores, nivel de confianza).
- `CoachMessage` (usuario, rol, contenido, timestamp, conteo diario).

### 6.4 Integraciones externas

- **LLM** (proveedor a decidir en arquitectura) vía backend, con límites de uso.
- **Push notifications** (Expo Notifications / FCM).
- Email/SMS para verificación de cuenta.
- *(Diferido a Fase 2: Health Connect, Google Fit, Apple Health.)*

### 6.5 Contenidos

- Copy de onboarding, mensajes de bandas del índice, plantillas de notificación y **system prompt** del coach (tono, límites de seguridad, uso de datos del usuario) — todo en español natural.

---

## 7. Supuestos y riesgos

### Supuestos

- Existe una lista de espera / pilotos reclutables desde Fase 0.
- El usuario acepta registrar manualmente sueño y entrenamiento por ~2 minutos/día.
- El índice por reglas es "suficientemente bueno" para generar valor percibido sin sensores.

### Riesgos y mitigación

| Riesgo | Mitigación |
| ------ | ---------- |
| Baja retención (mata al 95 % de apps) | Coaching proactivo, fricción mínima, valor accionable diario (no solo tableros) |
| Fricción de registro manual | Check-in ≤ 15 s, "igual que ayer", atajos; medir tiempo real de registro |
| Precisión del índice difícil de validar | Señales robustas (sueño+RPE+check-in), honestidad sobre incertidumbre, iterar pesos con datos del beta |
| Costo/latencia del chat IA | Tope de mensajes, prompts compactos, degradación elegante (índice funciona sin IA) |
| Respuestas inseguras del coach en salud | System prompt con salvaguardas, disclaimers, derivar a profesional ante dolor agudo |
| Scope creep hacia "app que lo hace todo" | Anclar cada incremento a esta fase; foto/nutrición/composición son Fase 2 |

### Decisiones diferidas (decidir tras el beta)

- Proveedor de LLM definitivo y presupuesto por usuario.
- Umbrales/pesos finales del índice (calibrar con datos reales).
- Estructura de paywall y tiers (Fase 2).

---

## 8. Orden de trabajo recomendado (vertical slices)

Cada slice cierra un ciclo de valor; no construir pantallas sueltas.

1. **Slice 1 — Registro + índice local.** Onboarding mínimo → registrar sueño/entrenamiento/check-in → índice por reglas visible en "Hoy". *Valida el núcleo de valor sin IA ni backend complejo.*
2. **Slice 2 — Persistencia + historial + notificaciones.** Backend de registros, sincronización offline-first, vista de historial 7–14 días, recordatorio diario.
3. **Slice 3 — Coach IA con tope.** Proxy de LLM en backend, chat aterrizado en datos, límite de mensajes, salvaguardas.
4. **Slice 4 — Beta end-to-end.** Reclutar 100–300 usuarios en Colombia, medir retención/adherencia, iterar pesos del índice.

**Handoff sugerido:** `architect` (contratos API, motor de índice, capa offline, proxy IA) → `frontend` (React Native, flujos) → `01-brand-strategist`/diseño (naming, tono, UI) → contenido/copy en español.

---

## 9. Criterios de aceptación (testables)

- [ ] Un usuario nuevo completa onboarding en ≤ 6 pantallas y queda con línea base guardada.
- [ ] El usuario registra sueño, entrenamiento y check-in del día en < 30 s en total.
- [ ] El índice de recuperación se calcula y muestra (0–100 + banda + frase) **sin conexión**.
- [ ] Con datos insuficientes, el índice se muestra como "baja confianza", no como número exacto.
- [ ] El coach IA responde en español usando datos reales del usuario y respeta el tope diario de mensajes.
- [ ] Si el chat IA falla o no hay red, el índice y las recomendaciones base siguen disponibles.
- [ ] El historial muestra correctamente los últimos 7–14 días de índice y adherencia.
- [ ] Se envía recordatorio diario de check-in a la hora configurada.
- [ ] Los registros creados offline se sincronizan sin duplicados al reconectar.
- [ ] No hay pantallas de pago ni captura de fotos corporales en el MVP.

---

## 10. Próximo paso

**Handoff a arquitectura:** definir contratos de API, el motor de índice (reglas + pesos versionados, ejecutable local y en servidor) y la capa offline-first, empezando por el **Slice 1**. En paralelo, cerrar el **system prompt** y las salvaguardas del coach IA.
