# Beta gate — progreso (feat/re-desing)

**Owner:** Engineering + QA / Founder (Yeison)  
**Última actualización:** 2026-11-20  
**Rama / SHA candidata:** `feat/re-desing` @ `0a556f9` (documentación); validar SHA del build bajo prueba en dispositivo.

**`FLAGS_VERSION`:** `2026-11-16.1` (servidor + cliente; test `tests/config/test_flags_parity.py`).

Runbook operativo: [`docs/beta-gate-runbook.md`](../docs/beta-gate-runbook.md). Checklist detallado: [`qa-mvp-checklist.md`](qa-mvp-checklist.md).

---

## Gates automáticos (checklist §2)

| Check | Comando | Resultado 2026-11-20 | Notas |
| ----- | ------- | -------------------- | ----- |
| Lint + types (raíz) | `make lint` | **PASS** | ruff + mypy back; eslint + tsc front |
| Front typecheck | `cd front && pnpm typecheck` | **PASS** | |
| Back subset (sin Postgres integración) | `cd back && uv run pytest tests/units tests/onboarding tests/setup tests/inventory tests/screening tests/config/test_flags_parity.py -q` | **PASS** (37 passed, 34 skipped) | Skips por DB no levantada en worker cloud (sin podman-compose) |
| Back pytest completo + migraciones | `cd back && uv run pytest` | **Blocked** | Requiere `make up && make migrate` en máquina local |
| Parity rulesets | `make test-parity` | **Pending** | No ejecutado en cloud worker |
| Front unit tests | `cd front && pnpm test` | **Pending** | Recomendado antes de sign-off |

---

## Matriz resumen (runbook §3)

Leyenda celda única: **Pass** | **Fail** | **Blocked** | **Partial** | *(vacío = sin ejecutar)*.

| Bloque | Ref. | Estado | Build / FLAGS | Próxima acción / owner |
| ------ | ---- | ------ | ------------- | ---------------------- |
| §1 Environment setup | §1 | — | — | Yeison: `make install && make up && make migrate` en Fedora local |
| §2 Gates automáticos | §2 | **Partial** | SHA cloud doc | Correr pytest completo + `pnpm test` + parity local |
| §3 E2E `05-onboarding-v3-minimal` | checklist §3 | **Pass** | 2026-11-20, `2026-11-16.1`, dev client | Siguiente: resto flows §3 (setup-resume, training, …) |
| §4.1 Onboarding mínimo | QA-O-* | **Partial** | E2E 05 | Manual: O-02…O-04, O-09…O-13, O-07; ver checklist §4.1 |
| §4.2 Unidades | QA-U-* | — | — | Manual + imperial persona |
| §4.3 Strength locked | QA-G-* | — | — | `pnpm e2e:strength-locked` |
| §4.4 PAR-Q compartido | QA-H-* | — | — | Manual |
| §4.5 Today rutina | QA-T-* | — | — | Manual / E2E walk |
| §4.6 Walk | QA-W-* | **Blocked** (W-08) | — | **PO:** decisión C1/C2 (`lean/learning-log.md`); resto walk pendiente |
| §4.7 Sesión guiada | QA-S-* | — | — | `pnpm e2e:session` |
| §4.8 Outcome partial | QA-P-* | — | — | E2E session-partial |
| §4.9 Cierre mesociclo | QA-C-* | — | — | `pnpm e2e:closing` |
| §4.10 Place / equipment | QA-L-* | — | — | Manual |
| §4.11 Emergencia regional | QA-R-* | — | — | `pnpm e2e:emergency-copy` |
| §4.12 Analytics | QA-A-* | — | — | Manual + red |
| §4.13 Food / Sleep | QA-F-* | — | — | Manual |
| §4.14 Carry-over v2 | §4.14 | — | — | Checklist ticks |
| §5 Feature flags drill | §5 | — | — | Staging on→off→on antes de cohorte |
| §6 Migración 0013 | QA-M-* | — | — | Copia DB v2; sign-off Agent 17 |
| Soak offline 7 filas | `slice-7-offline-soak.md` | — | — | Yeison dispositivo mid-range |
| Agents 15 / 16 / 17 | slice 7 exit | — | — | Sin Critical/High en commit release |
| Sign-off final | checklist | — | — | Engineering + Founder + Agents |

---

## E2E onboarding — evidencia

| Flow | Comando canónico | Pass | Notas |
| ---- | ---------------- | ---- | ----- |
| `05-onboarding-v3-minimal.yaml` | `make e2e-onboarding-v3` | **Pass** | 2026-11-20; `FLAGS_VERSION` 2026-11-16.1; dev client `com.notnamefit.app`; cold launch vía `_cold-launch-welcome.yaml` (ver README § E2E) |

---

## Siguientes pasos (orden sugerido)

1. **Yeison:** pytest completo + `make test-parity` + front `pnpm test` con Postgres local.  
2. **Yeison:** Maestro §3 restante y relleno matriz §4 en `qa-mvp-checklist.md`.  
3. **Yeison:** soak offline (`planing/slice-7-offline-soak.md`) — 7 filas.  
4. **PO / Founder:** walkthrough C1/C2 y registro en `lean/learning-log.md`; desbloquear QA-W-08.  
5. **Founder:** sign-off tablas en `qa-mvp-checklist.md` cuando §2 verde y §3–§6 en dispositivo.