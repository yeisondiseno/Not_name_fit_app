# Beta gate — progreso (`main`)

**Owner:** Engineering + QA / Founder (Yeison)  
**Última actualización:** 2026-11-24  
**Rama / SHA candidata:** `main` @ `55b9596` (`55b95967fe2565c63120adfb15b53e02099d6e16`)

> **Obsoleto (no usar):** documentación anterior apuntaba a `feat/re-desing` @ `0a556f9` y al merge del PR #7. La línea base de puerta beta es **`main`** tras merge de redesign (#18), sleep (#17), nutrición (#20) y fixes E2E previos.

**`FLAGS_VERSION`:** `2026-11-16.1` (servidor + cliente; test `tests/config/test_flags_parity.py`).  
**Alembic head:** `0014_sleep_schedule_times` (Postgres); tablas `meal_logs` / `meal_option_sets` son **SQLite local** (PR #20, sin migración back nueva).

Runbook operativo: [`docs/beta-gate-runbook.md`](../docs/beta-gate-runbook.md) *(store: sincronizar rama objetivo a `main`)*.  
Checklist detallado: [`qa-mvp-checklist.md`](qa-mvp-checklist.md).  
Spec nutrición: [`nutrition-flow-ux.md`](nutrition-flow-ux.md), [`nutrition-flow-coaching.md`](nutrition-flow-coaching.md).

---

## Cambios recientes en `main` (nutrición y contexto)

| PR / commit | Área | Resumen |
| ----------- | ---- | ------- |
| **#20** @ `2a99320` → merge `55b9596` | **Nutrición (front)** | Opciones por comida, log one-tap, prefs, catálogo `recipes.v1.json`, `meals.test.ts`, refactor Food screens |
| #18 | Redesign / onboarding | Merge a `main` (reemplaza rama `feat/re-desing`) |
| #17 | Sleep | Schedule, alarm, `0014_sleep_schedule_times` |
| **#19** *(abierto)* | E2E flow 06 | Fix training setup loop; **no mergeado**; base `main` pre-#20 |

Evidencia E2E pre-nutrición: store `internal/e2e-maestro-barrido-main-2026-11-23.md` @ `1875d5e` — **re-ejecutar barrido en `55b9596`** tras merge #19.

---

## Nutrición — checklist beta (completado vs pendiente)

| Ítem | Estado | Notas |
| ---- | ------ | ----- |
| UI meal options + log + prefs (C4, sin kcal) | **Hecho** | PR #20 en `main` |
| `meals.test.ts` (selectOptions, plate, catalog) | **Hecho** | Correr en `cd front && pnpm test` |
| SQLite `meal_logs`, outbox local | **Hecho** | Sin sync servidor aún |
| Sync servidor meal logs (cifrado, NC §8 D4) | **Falta** | Agent **17** antes de clientes reales |
| Evento analytics `meal_logged` | **Falta** | NC §8; privacidad allow-list |
| `meals.regularMeals` banner, strength-day carbs | **Falta** | NC §6 / post-MVP opcional |
| TCAC + legal (NC §8 D5) | **Falta** | Gate humano antes de cohorte |
| Maestro `16-food-setup-f4.yaml` | **Sin validar** | `pnpm e2e:food-setup-f4`; UI F1–F6 puede haber cambiado |
| Maestro flows comidas / log diario | **Falta** | No hay flow Maestro para meal log post-setup |
| QA manual QA-F-01…F-08 (checklist §4.13) | **Pendiente** | Re-ejecutar con nuevo Food tab |
| Agent **16** review delta nutrición | **Pendiente** | Product gate |
| Agent **17** review meal_logs / retención | **Pendiente** | Bloquea sync servidor |
| Agent **15** a11y Food tab / sheets | **Pendiente** | Paso 157 slice 7 |
| Soak offline fila 3 (Food + Sleep) | **Pendiente** | Incluir meal log offline → flush |

---

## Gates automáticos (checklist §2)

| Check | Comando | Resultado 2026-11-24 | Notas |
| ----- | ------- | -------------------- | ----- |
| Lint + types (raíz) | `make lint` | **Pending** | Re-correr en SHA `55b9596` local |
| Front typecheck | `cd front && pnpm typecheck` | **Pending** | |
| Front unit tests | `cd front && pnpm test` | **Pending** | Incluye `meals.test.ts` nuevo |
| Back subset (sin Postgres integración) | `cd back && uv run pytest tests/units tests/onboarding tests/setup tests/inventory tests/screening tests/config/test_flags_parity.py -q` | **Pending** | Cloud sin Postgres |
| Back pytest completo + migraciones | `cd back && uv run pytest` | **Blocked** | `make up && make migrate` → head `0014` |
| Parity rulesets | `make test-parity` | **Pending** | `recipes.v1.json` no está en parity back hoy |
| `tests/food` (Slice 6) | `uv run pytest tests/food -q` | **Pending** | API food-setup sin cambios en #20 |

---

## Matriz resumen (runbook §3)

Leyenda celda única: **Pass** | **Fail** | **Blocked** | **Partial** | *(vacío = sin ejecutar)*.

| Bloque | Ref. | Estado | Build / FLAGS | Próxima acción / owner |
| ------ | ---- | ------ | ------------- | ---------------------- |
| §1 Environment setup | §1 | — | `main` `55b9596` | Yeison: `make install && make up && make migrate` (head **0014**) |
| §2 Gates automáticos | §2 | **Partial** | Doc 2026-11-20 | Re-correr §2 en SHA actual + `pnpm test` |
| §3 E2E `05-onboarding-v3-minimal` | checklist §3 | **Pass**† | 2026-11-20 / 23 | †Pre-#20; revalidar en `55b9596` |
| §3 E2E `06-training-setup` | checklist §3 | **Fail** | Barrido 2026-11-23 | **Merge PR #19**, luego 3× verde |
| §3 E2E cascada 09–15 | checklist §3 | **Blocked** | — | Gate: flow 06 estable |
| §3 E2E `16-food-setup-f4` | — | — | — | Ejecutar post-#20; actualizar ids si falla |
| §4.1 Onboarding mínimo | QA-O-* | **Partial** | E2E 05 | Manual O-02…O-13 |
| §4.2–§4.12 | QA-* | — | — | Sin cambio de criterio |
| §4.13 Food / Sleep | QA-F-* | **Partial** | PR #20 | Manual meal log + QA-F-01…08; sleep con #17 |
| §4.6 Walk | QA-W-* | **Blocked** (W-08) | — | PO C1/C2; W-08 depende `food_setup_completed` |
| §4.14 Carry-over v2 | §4.14 | — | — | |
| §5 Feature flags drill | §5 | — | — | |
| §6 Migración 0013–**0014** | QA-M-* | **Partial** | 0014 en main | 0013 checklist; 0014 sleep QA |
| Soak offline 7 filas | `slice-7-offline-soak.md` | — | — | Fila 3: Food **+ meal log** |
| Agents 15 / 16 / 17 | slice 7 exit | — | — | **+17** meal_logs; **+16** front nutrition |
| Sign-off final | checklist | — | — | Engineering + Founder |

---

## E2E — evidencia conocida

| Flow | Comando canónico | Pass | Notas |
| ---- | ---------------- | ---- | ----- |
| `05-onboarding-v3-minimal.yaml` | `make e2e-onboarding-v3` | **Pass**† | Barrido 2026-11-23 @ `1875d5e` (re-run en `55b9596`) |
| `06-training-setup-to-reveal.yaml` | `make e2e-flow-06` | **Fail ×3** | Ver PR **#19**; logcat `Maximum update depth` |
| `02-log-index-happy-path.yaml` | `make e2e-flow-02` | **Fail** | `sleep-log-today` ausente @ `1875d5e` |
| `16-food-setup-f4.yaml` | `cd front && pnpm e2e:food-setup-f4` | — | No en Makefile `e2e-flow-*`; validar post-nutrición |

---

## Pasos pendientes post-nutrición (orden sugerido)

1. **Engineering:** merge **[PR #19](https://github.com/yeisondiseno/Not_name_fit_app/pull/19)** (flow 06) → pull `main` → barrido Maestro 01–12 + `16-food-setup-f4` en `55b9596`.  
2. **Yeison:** §2 completo (`make lint`, `pnpm test`, `uv run pytest`, `make test-parity`) con Postgres head **0014**.  
3. **Yeison:** QA manual §4.13 (QA-F-*) y fila 3 soak offline con meal log (avión → log comida → sync).  
4. **Agents 16 + 17:** revisión delta nutrición (sin Critical/High); 17 desbloquea spec sync D4.  
5. **Agent 15:** pass a11y Food tab / `MealPickerSheet` / prefs (paso 157).  
6. **PO / Founder:** walk C1/C2 (`lean/learning-log.md`) → desbloquear QA-W-08.  
7. **Product / legal:** NC §8 D5 (TCAC) antes de cohorte con diary de comidas.  
8. **QA:** nuevo o extendido flow Maestro para “log comida del día” (hoy solo setup F4).  
9. **Founder:** sign-off `qa-mvp-checklist.md` cuando §2 verde, E2E sin Fail P0, soak 7/7 o documentado.

---

## Referencias obsoletas (limpieza mental)

| Antes | Ahora |
| ----- | ----- |
| Rama `feat/re-desing` | `main` |
| SHA doc `0a556f9` | `55b9596` |
| Alembic head solo `0013` | `0014_sleep_schedule_times` |
| “Merge PR #7” en runbook store | Ignorar; baseline = `main` actual |
| E2E barrido `1875d5e` | Pre-PR #20; repetir en tip `main` |