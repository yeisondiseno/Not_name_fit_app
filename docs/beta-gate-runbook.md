# Puerta beta MVP — runbook operativo

**Para:** Yeison (founder / QA release)  
**Cuándo usarlo:** Tras merge de candidata en `feat/re-desing` y antes de invitar clientes reales (cohorte Colombia, es-CO).  
**Rama objetivo:** `feat/re-desing` actualizada en remoto.

**Documentos canónicos en repo** (este runbook no los sustituye; enlaza y condensa el orden):

| Artefacto | Ruta en repo |
| --------- | ------------ |
| Checklist completo | `planing/qa-mvp-checklist.md` |
| Progreso puerta beta | `planing/beta-gate-progress.md` |
| Soak offline | `planing/slice-7-offline-soak.md` |
| Estado slice 7 | `planing/slice-7-exit-status.md` |
| Learning / C1·C2 | `lean/learning-log.md` |
| Pivot (cierre ciclo) | `lean/pivot-decision.md` |

**Contexto MVP (gaps):** Project store `docs/mvp-gaps.md` si trabajas con Context en Cursor.

---

## Resumen del flujo (seguir en orden)

```mermaid
flowchart TD
  P0[0. Prerrequisitos] --> P1[1. Gates automáticos §2]
  P1 --> P2[2. Maestro E2E §3]
  P2 --> P3[3. QA manual + matriz]
  P3 --> P4[4. Drill flags §5]
  P4 --> P5[5. Migración 0013 §6 si aplica]
  P5 --> P6[6. Soak offline]
  P6 --> P7[7. Agents 15/16/17]
  P7 --> P8[8. Decisión PO C1/C2]
  P8 --> P9{¿Beta con clientes?}
  P9 -->|Sí| GO[Puerta beta ABIERTA]
  P9 -->|No| FIX[Corregir Fail / Blocked]
  FIX --> P1
  GO --> PD[Tras cohorte: lean/pivot-decision.md]
```

---

## 0. Prerrequisitos

Ver `planing/qa-mvp-checklist.md` §1. `FLAGS_VERSION` actual en rama: **`2026-11-16.1`** (`back/app/modules/config/flags.py` + `front/src/flags/defaults.ts`).

```bash
make install && make up && make migrate
make dev   # o make dev-back + make dev-front
```

Helper opcional: `bash scripts/qa-print-personas.sh`

---

## 1. Gates automáticos (antes de QA manual)

Ejecutar `planing/qa-mvp-checklist.md` **§2**.

```bash
cd back && uv run pytest                    # Postgres arriba
make test-parity
cd front && pnpm typecheck && pnpm lint && pnpm test
make lint
```

Estado más reciente: `planing/beta-gate-progress.md` (sección Gates automáticos).

---

## 2. Maestro E2E (emulador / dispositivo)

Seguir `planing/qa-mvp-checklist.md` **§3**. Config: `.maestro/config.yaml`. Requiere **dev client** (`com.notnamefit.app`), Maestro en PATH y emulador `adb device`.

### Onboarding v3 mínimo (un comando)

Desde la **raíz del repo** (recomendado):

```bash
make e2e-onboarding-v3
```

Equivalentes: `bash scripts/e2e-local.sh` (mismo flow por defecto) o `cd front && pnpm e2e:onboarding-v3` (delega al script). Flow: `.maestro/flows/05-onboarding-v3-minimal.yaml`.

Opciones del script: `--keep-running`, `--no-up`, `--start-emulator` (ver `README.md` § Tests).

### Otros flows (desde `front/` o `make e2e-local` con archivo)

```bash
cd front && pnpm e2e:setup-resume
pnpm e2e:training-setup
pnpm e2e:strength-locked
pnpm e2e:walk
pnpm e2e:session
pnpm e2e:emergency-copy
pnpm e2e:closing
pnpm e2e:under-18
```

Flows sin script npm: `bash scripts/e2e-local.sh .maestro/flows/<archivo>.yaml`

**Criterio:** flows verdes con API local y flags v3 según slice bajo prueba.

---

## 3. Checklist manual — matriz Pass / Fail / Blocked

Rellenar **dos lugares**:

1. **Detalle por caso** en `planing/qa-mvp-checklist.md` **§4–§6** (columna Pass y notas).
2. **Resumen por bloque** en `planing/beta-gate-progress.md` (tabla siguiente).

Leyenda: **Pass** | **Fail** | **Blocked** | **Partial** (solo cubierto por E2E o smoke limitado).

| Bloque | Ref. checklist | Pass | Fail | Blocked | Build / FLAGS | Notas |
| ------ | -------------- | ---- | ---- | ------- | ------------- | ----- |
| §1 Environment setup | §1 | | | | | |
| §3 E2E onboarding mínimo | `05-onboarding-v3-minimal` | | | | | Ver checklist §3 |
| §4.1 Onboarding mínimo | QA-O-* | | | | | Partial donde cubre E2E |
| §4.2 Unidades | QA-U-* | | | | | |
| §4.3 Strength locked | QA-G-* | | | | | |
| §4.4 PAR-Q compartido | QA-H-* | | | | | |
| §4.5 Today rutina | QA-T-* | | | | | |
| §4.6 Walk | QA-W-* | | | | | **W-08** bloqueado hasta C1/C2 |
| §4.7 Sesión guiada | QA-S-* | | | | | |
| §4.8 Outcome partial | QA-P-* | | | | | |
| §4.9 Cierre mesociclo | QA-C-* | | | | | |
| §4.10 Place / equipment | QA-L-* | | | | | |
| §4.11 Emergencia regional | QA-R-* | | | | | |
| §4.12 Analytics | QA-A-* | | | | | |
| §4.13 Food / Sleep | QA-F-* | | | | | |
| §4.14 Carry-over v2 | checklist §4.14 | | | | | |
| §5 Feature flags drill | §5 | | | | | |
| §6 Migración 0007–0013 | QA-M-* | | | | | |
| Sign-off checklist | final checklist | | | | | |

**Personas mínimas:** P-cleared-metric, P-limited, P-v2-migrated; añadir P-cleared-imperial para smoke US.

---

## 4. Drill de feature flags (§5)

Con flags **on → off → on** en staging (`planing/qa-mvp-checklist.md` §5).

---

## 5. Migración y contrato v3 (slice 7)

Ver `planing/slice-7-exit-status.md` y casos QA-M-* en copia DB v2.

---

## 6. Soak offline (slice 7)

Procedimiento: `planing/slice-7-offline-soak.md`.

---

## 7. Agents 15, 16 y 17

Sin Critical/High abiertos en delta de release (`product-gates.md`). Evidencia en informes `planing/security-review-*` y `planing/accessibility-review-slice-*`.

---

## 8. Decisión PO — walk nivel 3 (C1 vs C2)

Pendiente PO (`lean/learning-log.md`). Hasta decidir: comportamiento conservador; matriz §4.6 → **Blocked** en QA-W-08 nivel 3.

---

## 9. `lean/pivot-decision.md`

**No** completar al abrir beta; obligatorio antes del siguiente ciclo de producto (Agent 26).

---

## 10. Criterio final — ¿abrir beta cerrada?

Puerta abierta solo si §2 verde, Maestro §3 sin Fail bloqueantes, matriz P0 sin Fail, soak 7/7, Agents 15/16/17 limpios, `slice-7-exit-status` marcado, C1/C2 decidido o W-08 en Blocked documentado.

Sign-off: tabla final en `planing/qa-mvp-checklist.md`.

*Última actualización runbook: 2026-11-20 — sincronizado con repo `feat/re-desing`.*