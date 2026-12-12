# Implementation Plan: API Mapping (Incidents, Violations, Notifications, Dashboard)

## 1. Architecture & Layering (Aligned with `main`)
Following the existing `quan-ly-ktx-fe` structure:
- `src/types/` — Domain types (`incident.ts` already exists; add/extend `violation.ts`, `notification.ts`, `dashboard.ts` as needed).
- `src/services/api/` — `*Api.ts` (raw `apiClient` HTTP calls) and `*Service.ts` (business/mapping layer), matching `roomApi.ts`/`roomService.ts` and `vehicleApi.ts`/`vehicleService.ts`.
- `src/routes/api.ts` — Register `incident`, `violation`, `notification`, `dashboard` in the unified `api` object.
- `src/test/` — Tier 1–4 Vitest unit, contract, and edge/worst-case tests.

## 2. Disjoint File-Ownership Partitioning

| Task | Owner | Files Owned (Non-Overlapping) | Dependencies |
|---|---|---|---|
| **T1: Incident Tickets API** | Subagent 1 (`self`) | `src/services/api/incidentApi.ts`, `src/services/api/incidentService.ts`, `src/test/incidentApi.test.ts` | None |
| **T2: Violations & Penalties API** | Subagent 2 (`self`) | `src/types/violation.ts`, `src/services/api/violationApi.ts`, `src/services/api/violationService.ts`, `src/test/violationApi.test.ts` | None |
| **T3: Tenant Notifications API** | Subagent 3 (`self`) | `src/types/notification.ts`, `src/services/api/notificationApi.ts`, `src/services/api/notificationService.ts`, `src/test/notificationApi.test.ts` | None |
| **T4: Admin Dashboard API** | Subagent 4 (`self`) | `src/types/dashboard.ts`, `src/services/api/dashboardApi.ts`, `src/services/api/dashboardService.ts`, `src/test/dashboardApi.test.ts` | None |
| **T5: Registry & Exports** | Sequential Final | `src/routes/api.ts`, `src/types/index.ts`, `src/services/index.ts` | T1–T4 |

## 3. Subagent Skill Assignments
- All implementer subagents adopt `api-and-interface-design` and `test-driven-development`.
- Stage 4 QA subagent (`test-engineer`) audits coverage ($\ge 80\%$), mock integrity, and edge/worst-case resilience, persisting `agent-docs/TEST_REPORT.md`.
- Stage 6 Review adopts `code-review-and-quality` and `security-and-hardening`, persisting `agent-docs/PRODUCTION_READINESS.md`.
