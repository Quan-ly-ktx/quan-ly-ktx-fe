# Test Plan & Dev-to-Prod Failure Taxonomy Matrix

## 1. AC-to-Test-Case Traceability Matrix

| AC | Test Case ID | Tier | Description & Expected Outcome |
|---|---|---|---|
| **AC-1** | `TC-INC-01` | Tier 1/2 | `incidentService.getTenantIncidents` & `createTenantIncident` send correct URL/params/body and return typed `PaginatedResponse<IncidentTicket>` / `IncidentTicket`. |
| **AC-2** | `TC-INC-02` | Tier 1/2 | `assignIncident`, `startIncident`, `completeIncident` send exact PATCH payloads (including empty `parts: []` -> 0 cost) and invalidate `incidents` + `dashboard` query keys. |
| **AC-3** | `TC-VIO-01` | Tier 1/2 | `violationService.getAdminViolations`, `createViolation`, `getTenantViolations` map `FINE` with `fineAmount` and `REMINDER`/`WARNING` without `fineAmount`. |
| **AC-4** | `TC-NOTIF-01` | Tier 1/2 | `notificationService.getNotifications`, `getUnreadCount`, `markAsRead`, `markAllAsRead` call expected endpoints and invalidate list + unread count. |
| **AC-5** | `TC-DASH-01` | Tier 1/2 | `dashboardService.getKpis(billingPeriod)` & `getCharts(year)` pass query params and return 4 KPIs + 4 chart datasets. |
| **AC-6** | `TC-ARCH-01` | Tier 1/3 | TypeScript `tsc -b` & `oxlint` pass with zero errors; Vitest coverage $\ge 80\%$ on new service/hook files. |

## 2. Profile-Scoped 4-Tier Failure Taxonomy Matrix

- **Tier 1 (Dev/Unit):**
  - Boundary values: `page=0`, `size=0`, empty `parts: []`, `unreadCount=0`, `fineAmount=0`.
  - Unicode/Vietnamese strings in `title`, `description`, `resolutionNote`.
  - Coverage $\ge 80\%$ on all new files; zero vacuous assertions or skipped tests.
- **Tier 2 (CI/Integration):**
  - Mocked `apiClient` contract verification: exact HTTP method, path, query params, and request body shapes.
  - React Query mutation cache invalidation verification.
- **Tier 3 (Staging/Parity):**
  - All services import `apiClient` from `src/services/apiClient.ts` (respecting `API_CONFIG.BASE_URL` and Bearer token interceptor).
- **Tier 4 (Prod Reality & Worst Case):**
  - Network/500/403/401 error propagation without unhandled rejections.
  - Empty/missing optional arrays in responses handled gracefully.
