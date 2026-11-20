# Slice 7 exit gate — gap analysis (Agents 15 / 16 / 17)

**Base:** `planing/slice-7-exit-status.md` (2026-11-16)  
**Repo grep + informes:** `feat/re-desing` @ 2026-11-20  
**Alcance:** pasos 157–158 y checklist `planing/qa-mvp-checklist.md` §7–§8.

## Veredicto resumido

| Agente | Rol | Critical/High en delta Slice 7 | Brecha principal |
| ------ | --- | ------------------------------ | ---------------- |
| **15** | Accesibilidad AA | **0** en slices 1–6 (informes); **sin pass Slice 7 global** | Paso 157 “Not started”; TalkBack/VO sin acta en dispositivo |
| **16** | Seguridad frontend | **0** en slices v3 cerrados post-fix; **medios abiertos** en planing | Sin informe consolidado Slice 7; residuales FSEC-A…DE en `planing/security-review-*.md` |
| **17** | Seguridad backend / QA release | **0** en slices B–E; **V3-001/002/003 remediated in code** (grep) | `0013` + mirrors ORM pendientes; pass formal Slice 7 ausente |

**Bloqueadores Critical/High para firmar beta (product gate):** **ninguno confirmado en código** en esta pasada; el bloqueo es **procesal** (soak vacío, QA dispositivo, Agent 26, revisión 157 sin ejecutar).

---

## Critical / High — lista explícita

### Critical — 0 abiertos (evidencia en repo)

| ID histórico | Tema | Estado en código | Referencia |
| ------------ | ---- | ---------------- | ---------- |
| SEC-FE-V3-001 | DOB en outbox SQLite | **Cerrado** — sin `birth_date` en ruta SQLite/outbox | `security/slice-1-v3-audit-report.md`; `back/tests/onboarding/test_v3.py` |
| A11Y (Critical slice A) | A11Y-001…005 | **Cerrados** en fuente | `planing/accessibility-review-slice-a.md` |

### High — 0 abiertos en implementación actual (con matices)

| ID | Tema | Estado | Referencia |
| -- | ---- | ------ | ---------- |
| BSEC-V3-001 | Columna `birth_date` | **Cerrado en DB/tests** — `test_no_birth_date_column` | `back/tests/migrations/test_0007.py` |
| BSEC-V3-002 | Client-authored `diff` en `/proposals/system` | **Cerrado** — body con `diff` → 422; server build | `back/tests/proposals/test_system_origin.py` |
| BSEC-V3-003 | Analytics ramas sensibles | **Mitigado en allow-list** — eventos v3 sin flags de salud | `front/src/analytics/events.ts` |
| SEC-FE-S2-001 / 002 | PAR-Q / limited reveal | **Cerrados** | `security/slice-2-v3-frontend-audit-report.md` |
| BSEC-B-001…003 (v2) | Plan writes / limited | **Cerrados** | `security/backend/remediation-backlog.md` |

**Matiz:** `planing/security-review-backend-v3-plan.md` sigue listando **3 High de diseño (V3-001…003)** como “open” en la tabla de gate de nov-2025; el **árbol actual contradice** esos tres. Agent **17** debe emitir addendum Slice 7 que cierre el delta documental.

**No reclasificar Medium como bloqueo:** política Product Factory — solo Critical/High bloquean merge/release.

---

## Agent 15 (accessibility)

| Fuente | Hallazgo |
| ------ | -------- |
| `planing/accessibility-review-slice-a.md` … `slice-d-e.md` | **PASS-WITH-MODERATE**; Critical/Serious = 0 por slice |
| `security/slice-2-v3-accessibility-report.md`, `slice-4-v3-accessibility-report.md` | High blockers cleared en rutas auditadas |
| `planing/slice-7-exit-status.md` step **157** | **Not started** — sin AA pass “delta Slice 7” (flags retirados, Today rutina única, export UI) |
| Grep `TodayScreenV1` / `NutritionScreenV1` | **Ausentes** en `front/` (retiro legacy alineado con step 153) |
| `front/app/today/TodayScreenV2.tsx` | `useFlag("v3_today_routine")` — no hardcode |

**Moderates abiertos (no bloquean):** A11Y-009…016 (slice A), B-018…022, C-010, DE-* — ver tablas “Remaining open” en cada `planing/accessibility-review-*.md`.

**Acción:** ejecutar pass 15 sobre pantallas tocadas en steps 153–156; adjuntar notas TalkBack es-CO.

---

## Agent 16 (frontend security)

| Fuente | Hallazgo |
| ------ | -------- |
| `planing/security-review-frontend-slice-*.md` | **0 High** por slice auditado; **FSEC-* Medium open** (tablas “open”) |
| `security/slice-6-v3-frontend-audit-report.md` | **CONDITIONAL PASS** — F3/F4 SecureStore OK |
| Grep `FSEC` en tests | `outbox.test.ts` citado en slice A — verificar verde en CI |
| `front/.gitignore` | Revisar FSEC-A-011 (`.env`) |

**Medios representativos aún `open` en planing (no gate):** FSEC-A-001…007; FSEC-B-001…004; FSEC-DE-001…004.

**Acción:** informe Slice 7 que re-liste solo delta desde step 153 + confirme 0 Critical/High.

---

## Agent 17 (backend security) + QA release (158)

| Fuente | Hallazgo |
| ------ | -------- |
| Step **154** | Migración `0013` **in progress** — mirror guard; **ORM column drop pending** |
| Grep `weight_kg` en `back/app/` | Dual-write pre-0013 vía `profile/quantities.py`, sync, anchors |
| `back/alembic/versions/0013_v3_contract.py` | `tests/migrations/test_0007_0013.py` |
| `planing/qa-mvp-checklist.md` | Matriz sin ejecutar |
| Soak | Runsheet: `planing/slice-7-offline-soak-runsheet.md` |
| k6 | **Pending** (step 156) |

**Acción:** soak 7 flujos + checklist §3–§4 en dispositivo; staging head `0013` verde.

---

## Ítems abiertos (producto, no gate 15–17)

| Ítem | Ref |
| ---- | --- |
| PO C1/C2 walk nivel 3 (Maestro flow 10) | Q-V3-03/08; `lean/learning-log.md` |
| Handoff T20 propuestas | `planing/slice-5-exit-status.md` |
| `pivot-decision.md` | step 159 |
| CI `make test` | P0 operacional |