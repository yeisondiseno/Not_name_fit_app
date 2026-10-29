# OWASP API Security Top 10 (2023) — Slice B

Canonical: [`planing/security-review-backend-slice-b.md`](../../planing/security-review-backend-slice-b.md)

| ID | Result | Notes |
| -- | ------ | ----- |
| API1 BOLA | **Pass** | Unique `(user_id, client_id)`; foreign plan skip / recurring null |
| API2 Broken Auth | **Pass** | Unchanged (A-002 closed) |
| API3 Property-level | **Fail (High)** | Unallowlisted snapshot (B-003); untyped `exercises` (B-005) |
| API4 Resource consumption | **Partial** | Unbounded sync JSONB (B-005); A-003 |
| API5 Function-level | **Fail (High)** | Limited users may write plans (B-001) |
| API6 Sensitive business flows | **Fail (High)** | Screening gate bypass (B-001, B-002) |
| API7 SSRF | **Pass** | |
| API8 Misconfig | **Partial** | `/docs` A-007; CHECK 500 B-009 |
| API9 Inventory | **Partial** | Public OpenAPI |
| API10 Unsafe consumption | **Pass** | LLM sees screening **status** only |
