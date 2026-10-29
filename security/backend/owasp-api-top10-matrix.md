# OWASP API Security Top 10 (2023) — Slice A

Canonical: [`planing/security-review-backend-slice-a.md`](../../planing/security-review-backend-slice-a.md)

| ID | Result | Notes |
| -- | ------ | ----- |
| API1 BOLA | **Pass** | Recurring-activities foreign id → 404; screening/export have no object id |
| API2 Broken Auth | **Pass** | BSEC-A-002 closed (HMAC-SHA256 OTP) |
| API3 Property-level | **Pass** | `extra=forbid`; screening POST returns status only |
| API4 Resource consumption | **Partial** | Limiters exist; in-process (A-003); phone key not normalized (A-009) |
| API5 Function-level | **Pass** | Cron secret outside development; no admin API |
| API6 Sensitive business flows | **Partial** | Export without step-up (A-008) |
| API7 SSRF | **Pass** | |
| API8 Misconfig | **Partial** | Sentry High closed; `/docs` still public (A-007) |
| API9 Inventory | **Partial** | Public OpenAPI; deprecated auth aliases |
| API10 Unsafe consumption | **Pass** | LLM sees screening **status** only |
