# Reporte de Investigación de Mercado
### App de fitness con coaching personalizado, seguimiento holístico (actividad, sueño, alimentación) y estimación de grasa corporal por foto

**Proyecto:** Not_name_fit_app
**Fecha:** 21 de julio de 2026
**Alcance:** Análisis de competencia, quejas de usuarios, modelos de monetización, brechas de mercado y evaluación de viabilidad.

---

## 1. Resumen ejecutivo

El mercado de apps de fitness es grande, crece rápido y monetiza excepcionalmente bien, pero es un mercado de "el ganador se lleva casi todo": solo el 5% de las apps de salud y fitness alcanza los USD 10.000 de ingresos totales en sus primeros dos años. La conversión freemium a pago ronda apenas el 1,7% y entre el 40% y el 50% de los usuarios abandona pasados los tres meses.

La oportunidad real para un nuevo entrante no está en construir "otra app que lo hace todo" (el tablero inflado que compite de frente contra gigantes financiados con cientos de millones), sino en una cuña estrecha y bien defendida. Para este proyecto, la tesis elegida combina dos vectores con hueco real de mercado:

1. **Ángulo geográfico/idioma:** un coach genuinamente bueno en español, diseñado para bajo ancho de banda y el mercado latinoamericano, un punto ciego del sector actual (optimizado para EE.UU. y dispositivos premium).
2. **Detección temprana de fatiga acumulada:** cerrar el bucle sueño → recuperación → entrenamiento → nutrición, una brecha genuina donde casi ninguna app entrega valor real.

---

## 2. Panorama del mercado

- El mercado de apps de fitness generó entre **USD 11.400 y 13.250 millones en 2025**, con proyección a **USD 65.000 millones para 2035** (CAGR ~17%).
- Las apps de salud y fitness **monetizan al doble de la tasa** de la mayoría de otras categorías de apps y tienen el **mayor ingreso por instalación** de cualquier segmento (mediana ~USD 0,63 a 60 días).
- **Distribución de uso (EE.UU.):** apps de ejercicio y pérdida de peso ~54%, dieta y nutrición ~20%, seguimiento de actividad ~15%, otros ~10%.
- El mercado latinoamericano (ej. México) muestra **crecimiento en instalaciones Android**, un segmento poco atendido por los líderes.

**Implicación para el proyecto:** el pastel es grande y rentable, pero la competencia por él es feroz y está consolidándose. Diferenciación estrecha > amplitud.

---

## 3. Análisis de competidores

### 3.1 Gigantes conductuales (coaching + cambio de hábitos)

**Noom** — El referente del coaching personalizado para pérdida de peso.
- Ingresos pico ~USD 500-600M; ~1,5 millones de suscriptores.
- Precio: USD 17-70/mes según ciclo de renovación.
- Valuación: USD 3.660 millones; ha levantado más de USD 650 millones.
- Modelo: ~85% suscripción, pivoteando fuerte hacia lo clínico (Noom Med / GLP-1 llegó a run-rate de USD 100M en 4 meses) y B2B con aseguradoras (pasó de 5% a ~15% de ingresos).
- Noom + WeightWatchers concentran ~60% de los ingresos globales de apps de pérdida de peso.

**MyFitnessPal** — El estándar de conteo de calorías y macros.
- Más de 200 millones de usuarios registrados; ~900.000 descargas/mes; ~USD 13M de ingresos/mes.
- Base de datos de 20 millones de alimentos, ~68.500 marcas, ~380 cadenas de restaurantes.
- Propiedad de Francisco Partners (private equity).
- Debilidad conocida: interfaz recargada frente a alternativas modernas; rediseños de fines de 2025 que rompieron flujos de trabajo básicos y generaron una ola de reseñas negativas.

### 3.2 Disruptor nativo de IA (caso de estudio clave)

**Cal AI** — Conteo de calorías por foto, construido por dos adolescentes.
- Más de 15 millones de descargas y USD 30-40M de ingresos anuales en menos de dos años.
- Adquirido por MyFitnessPal (cierre en diciembre de 2025), manteniéndose como app independiente.
- **Lecciones:** (a) un equipo pequeño y nativo de IA sí puede romper el mercado atacando un punto de fricción concreto con UX radicalmente simple; (b) la entrada multimodal por IA (foto, voz, texto) ya es estándar mínimo, no diferenciador; (c) el desenlace típico de una startup exitosa es la adquisición por un gigante con distribución, no convertirse en el próximo Noom.

### 3.3 Escáneres de composición corporal (competencia directa en "grasa por foto")

Spren, GainFrame, ZOZOFIT, Visualize AI, LeanLens, trackBod, PhysiqueAI.
- Son en general jugadores de **una sola capa** (solo estiman grasa/composición).
- **Foto 2D:** margen de error de ±3-5 puntos porcentuales; muy sensible a iluminación, postura, ropa y calidad de datos de entrenamiento.
- **Escaneo 3D / sensores de profundidad:** más preciso, pero con más fricción.
- Visualize AI reclama correlación fuerte con BIA clínico (ρ = 0,92) y margen de ±3%.
- **Consenso del sector:** estas herramientas ganan cuando cada una posee bien una sola capa; la mayoría de la gente necesita una pila pequeña de apps, no un tablero que lo haga todo.

### 3.4 Dinámica de consolidación

Patrón claro de 2025-2026: los jugadores establecidos con distribución compran startups nativas de IA con encaje producto-mercado. Strava compró Runna y The Breakaway; MyFitnessPal compró Intent y Cal AI. Solo en nutrición hay más de 70 competidores.

---

## 4. Quejas más comunes de los usuarios

1. **Precio percibido como injustificado.** La crítica más repetida en apps de coaching. En Noom, muchos usuarios cuestionan si el resultado justifica el precio frente a alternativas gratuitas.
2. **Datos imprecisos y bases de datos poco confiables.** En MyFitnessPal, inconsistencias por su base de alimentos de origen colaborativo.
3. **Fricción al registrar comidas.** Principal causa de abandono: quienes dedican más de 10 minutos diarios a registrar tienen 3x más probabilidad de abandonar en las primeras dos semanas.
4. **Rediseños que rompen flujos.** Actualizaciones que dificultan tareas básicas y glitches técnicos que rompen funciones centrales.
5. **Coaching que se siente genérico o robótico.** Contenido repetitivo; algoritmos de calorías y ejercicio demasiado simplificados; notificaciones aversivas que generan desconexión.
6. **Estimación por foto:** falta de precisión (±3-5 puntos) y preocupaciones de privacidad sobre fotos corporales. La confianza depende de la transparencia sobre la incertidumbre.

---

## 5. Modelos de monetización

- **Suscripción (dominante):** ~62% de los ingresos de apps de fitness en 2025. Planes 3/6/12 meses con prueba gratuita.
- **Freemium con conversión a premium:** el más común para adquirir usuarios, pero conversión baja (~1,7%).
- **Modelo combinado (el de las mejores):** suscripción por niveles + compras dentro de la app (planes de comida, packs de entrenamiento) + afiliados (wearables, suplementos) + retos patrocinados.
- **Microtransacciones / pago por uso:** experiencias modulares que escalan ingresos sin forzar compromiso.
- **B2B2C (aseguradoras/empleadores):** veta creciente; amortigua la volátil cancelación del consumidor.

**Nota de diseño:** las pruebas de 3 y 7 días tuvieron las tasas de cancelación más altas en día 0 y 1 (los usuarios se sienten apurados). Considerar pruebas más largas o modelos sin tarjeta al inicio.

---

## 6. Funcionalidades no atendidas (oportunidades)

1. **Registro sin fricción por foto/voz** (ya es table stakes, pero mal ejecutado en muchas apps).
2. **Coaching proactivo, no reactivo:** anticiparse en vez de esperar a que el usuario pregunte.
3. **Bucles de recuperación integrados (sueño → entrenamiento → nutrición):** brecha genuina; casi ninguna app cierra el círculo de verdad. **← Núcleo de la tesis de este proyecto.**
4. **Honestidad sobre la incertidumbre:** rangos con nivel de confianza en vez de números falsamente precisos.
5. **Accesibilidad y bajo ancho de banda:** punto ciego del sector; oportunidad clara en Latinoamérica.
6. **Personalización que no se sienta reductiva ni emocionalmente sorda.**

---

## 7. El comodín estructural: medicamentos GLP-1

- ~1 de cada 8 adultos en EE.UU. ya toma un GLP-1 (Ozempic, Zepbound).
- Proyección: de ~10 millones (2026) a 25-30 millones (2030), impulsado por pastillas orales y precios a la baja.
- **Amenaza:** el fármaco hace la pérdida de peso; menos necesidad de conteo obsesivo de calorías. La mayoría de usuarios come y snackea menos.
- **Oportunidad:** categoría nueva de apps complementarias (preservación de masa muscular, adecuación nutricional, efectos secundarios, mantenimiento tras suspender el medicamento). Noom ya pivotea hacia ahí.
- **Relevancia para este proyecto:** el enfoque de recuperación/fatiga y composición corporal es compatible con el segmento GLP-1 como expansión futura, pero no es el foco del MVP.

---

## 8. Evaluación de viabilidad

**A favor:**
- Mercado grande y creciente; monetización excepcional (2x otras categorías).
- El precedente Cal AI prueba que un equipo pequeño puede llegar a decenas de millones rápido.
- Hueco real en español / bajo ancho de banda / Latinoamérica.
- El bucle de recuperación integrado es una brecha genuina de producto.

**En contra:**
- Mercado "el ganador se lleva casi todo"; solo 5% supera USD 10K en dos años.
- Conversión freemium ~1,7%; retención pobre (40-50% abandona a los 3 meses).
- La estimación de grasa por foto tiene un problema de credibilidad estructural (±3-5 puntos).
- Riesgo del "todo en uno": construir cinco features mediocres en vez de una excelente.

**Veredicto:** Viable con una cuña estrecha, no como "app holística que lo vigila todo". El camino elegido (ángulo LatAm/español + detección de fatiga acumulada) evita competir de frente con los gigantes y ataca huecos reales. La integración holística es la visión de largo plazo, no el MVP.

**Expectativa de salida realista:** en este sector, el desenlace típico de una startup exitosa nativa de IA es la adquisición por un jugador con distribución (Cal AI vendió con ~USD 30-40M de ARR). No es un fracaso; es el patrón.

---

## 9. Fuentes consultadas

Investigación basada en: reportes de mercado (Emergen Research, Mordor Intelligence, Business of Apps, RevenueCat State of Subscription Apps 2025), perfiles financieros (Sacra, PitchBook, CB Insights, Tracxn), cobertura de industria (Athletech News, TechCrunch, Fitt Insider, Healthcare Digital), reseñas comparativas de apps (Hoot Fitness, GainFrame, LeanLens, SensAI, Welling), fichas de App Store, y análisis del mercado GLP-1 (J.P. Morgan, IQVIA, Forbes Health, HLTH, Managed Healthcare Executive). Datos vigentes a julio de 2026.

*Nota: las estimaciones de grasa corporal por foto y las metas de composición corporal deben implementarse con salvaguardas de bienestar (rangos saludables, lenguaje no aversivo, no reforzar objetivos extremos) por responsabilidad con usuarios que puedan tener relaciones difíciles con la comida o la imagen corporal, y como diferenciador de confianza.*
