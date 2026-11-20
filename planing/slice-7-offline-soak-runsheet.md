# Slice 7 — offline soak runsheet (imprimible)

**Para:** Yeison · **Rama:** `feat/re-desing` · **Paso:** 156 · **Fecha objetivo:** ___

Marcar **Pass** / **Fail** en la columna final. Anotar en *Notas* lo que pida cada fila (modelo, OS, build, `FLAGS_VERSION`, latencia de sync, rechazo TRD §7.14).

---

## A. Preparación del dispositivo (antes del primer flujo)

| # | Paso | ✓ |
| - | ---- | - |
| P1 | Dispositivo Android gama media (Android 9+). Cargar batería > 50 %. | |
| P2 | Instalar build internal: `make install && make up && make migrate` (head **`0013_v3_contract`**) + dev client, **o** APK EAS perfil `preview` desde `eas.json`. | |
| P3 | Anotar: **modelo**, **OS**, **build id** (EAS o `expo` commit), **fecha**. | |
| P4 | Confirmar `FLAGS_VERSION` en servidor **y** cliente: `front/src/flags/defaults.ts`, `back` feature flags. Anotar valor: _______________ | |
| P5 | Opcional: `bash scripts/qa-print-personas.sh` — personas para cruzar Food/Training. | |
| P6 | Cuenta de prueba limpia **o** persona documentada (`P-cleared-metric` recomendada para flujos 2–6). | |
| P7 | API accesible en LAN si usas dev local; anotar URL _______________ | |
| P8 | Para evidencia de sync: terminal con logs API **o** Logcat filtrado `sync` / `outbox`. | |

**Regla general:** activar **modo avión al inicio** de cada flujo; completar pasos **sin red**; al terminar, desactivar avión, esperar flush del outbox (≤ 2 min; anotar si tarda más).

**Caps sync (todas las filas):** intentar o documentar rechazo por payload > límite TRD §7.14 — observado: _______________

---

## B. Siete flujos

### Flujo 1 — Consent + About you (v3)

| Paso | Acción | Pass |
| ---- | ------ | ---- |
| 1.1 | Modo avión **ON**. Cerrar app si estaba abierta. | |
| 1.2 | Abrir app; completar **consent** y pantalla **About you** (sexo, DOB, peso, altura, unidades). | |
| 1.3 | Verificar que Continue guarda localmente (sin error de red). | |
| 1.4 | Modo avión **OFF**; esperar sync. | |
| 1.5 | En servidor/perfil: datos presentes; **sin** `birth_date` completo en export (solo año si aplica). | |
| **Notas** | Modelo · OS · build · `FLAGS_VERSION` · latencia sync · §7.14 | |

---

### Flujo 2 — Training setup F0–reveal

| Paso | Acción | Pass |
| ---- | ------ | ---- |
| 2.1 | Modo avión **ON**. | |
| 2.2 | Abrir **Training**; completar mini-onboarding desde health check (si falta) hasta **plan reveal** (inventario, días, minutos, reveal). | |
| 2.3 | Pulsar **Start my plan** (o equivalente) si el flujo lo exige antes de salir offline. | |
| 2.4 | Modo avión **OFF**; confirmar plan v1 y `training_setup_completed` vía Today (Strength ya no bloqueado). | |
| **Notas** | Pasos donde mataste la app (opcional) · latencia · §7.14 | |

---

### Flujo 3 — Food F1–F6 (+ Sleep baseline)

| Paso | Acción | Pass |
| ---- | ------ | ---- |
| 3.1 | Modo avión **ON**. | |
| 3.2 | Food: F1–F6 **o** atajo **F4 lock** si aplica al persona. | |
| 3.3 | Sleep: baseline en mini-onboarding Sleep (horas objetivo / recordatorio si UI lo pide). | |
| 3.4 | Modo avión **OFF**; anchors visibles en Food; sleep row en Today actualizada. | |
| **Notas** | ¿F4 lock skip? Sí/No · latencia · §7.14 | |

---

### Flujo 4 — Sesión guiada: sets, partial, push

| Paso | Acción | Pass |
| ---- | ------ | ---- |
| 4.1 | Día **strength** en Today; modo avión **ON** antes de abrir sesión. | |
| 4.2 | Iniciar sesión guiada; registrar **≥ 2 sets** en al menos un ejercicio. | |
| 4.3 | Terminar con outcome **partial** (o adjusted). | |
| 4.4 | Modo avión **OFF**; logs de sesión/set aparecen en pull o historial tras sync. | |
| **Notas** | `session_client_id` visible en logs? · latencia · §7.14 | |

---

### Flujo 5 — Walk / complementary / rest + logs

| Paso | Acción | Pass |
| ---- | ------ | ---- |
| 5.1 | Elegir o forzar días según plan: **complementary**, **walk**, **rest** (puede requerir varios días o cuenta con semana armada). | |
| 5.2 | En cada tipo: abrir ítem de rutina, completar o marcar rest (un toque en rest day). | |
| 5.3 | Registrar al menos **un walk** (minutos **o** pasos del paseo, no “pasos del día”). | |
| 5.4 | Un subflujo en modo avión **ON** hasta guardar; luego sync. | |
| **Notas** | Tipos probados: C / W / R · latencia · §7.14 | |

---

### Flujo 6 — Tarjeta cierre mesociclo

| Paso | Acción | Pass |
| ---- | ------ | ---- |
| 6.1 | Cuenta con mesociclo listo para **closing card** (staging seed o usuario avanzado). | |
| 6.2 | Modo avión **ON**; abrir tarjeta; probar **Accept** **o** **Not now** (documentar cuál). | |
| 6.3 | Modo avión **OFF**; propuesta/decisión reflejada en servidor. | |
| **Notas** | `review_kind=closing` · latencia · §7.14 | |

---

### Flujo 7 — Export JSON v2

| Paso | Acción | Pass |
| ---- | ------ | ---- |
| 7.1 | Con red estable (export requiere API). | |
| 7.2 | Profile → exportar cuenta / JSON. | |
| 7.3 | Validar `format_version` **2**. | |
| 7.4 | Confirmar que **profile no incluye `birth_date`** (solo `birth_year` + confirmación si aplica). | |
| 7.5 | Screenings ≤ 30 días según política slice 7 (si aplica en build). | |
| **Notas** | Ruta archivo exportado · hash fecha export | |

---

## C. Resumen de sesión

| Campo | Valor |
| ----- | ----- |
| Ejecutor | Yeison |
| Fecha | |
| Dispositivo | |
| Build | |
| `FLAGS_VERSION` | |
| Flujos Pass / Fail | / 7 |
| Bloqueadores encontrados | |
| Firmado | _______________ |

*Copia de trabajo derivada de `planing/slice-7-offline-soak.md`.*