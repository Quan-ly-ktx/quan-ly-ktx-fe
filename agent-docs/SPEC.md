# Specification: API Mapping for Incident Tickets, Violations & Penalties, Tenant Notifications, and Admin Dashboard

## 1. Workload Profile
- **Primary Profile:** `Frontend/UI` (API Client Layer: TypeScript contracts, `apiClient` service modules, and TanStack React Query hooks).
- **Applicable Stage 4–6 Checks:**
  - Tier 1: Unit & boundary tests (Vitest) for service functions, query key factories, payload serialization, and error/edge-case handling ($\ge 80\%$ coverage).
  - Tier 2: Contract & schema tests (mocked `apiClient` / `axios` responses matching frozen contracts, idempotency/retry behavior).
  - Tier 3: Environment parity (`API_CONFIG.BASE_URL` / `VITE_API_URL`, auth token injection via `apiClient` interceptors).
  - Tier 4: Fuzz/malformed payload resilience (null/empty arrays, missing optional fields, extreme numeric values).
  - *Skipped:* Backend DB migrations, `/healthz` server lifecycle, 3-viewport browser UI audits (unless UI wiring is requested in a follow-up).

## 2. Numbered Acceptance Criteria (ACs)
- **AC-1 (Incident Tickets - Tenant):** Tenant can list their own incident tickets and submit a new ticket with category (`ELECTRICITY`, `WATER`, `INTERNET`, `FURNITURE`, `UTILITY`, `OTHER`), title, description, suggested priority (`URGENT`, `HIGH`, `NORMAL`), and optional attachment URLs.
- **AC-2 (Incident Tickets - Manager & Technician):** Manager can list all tickets (filtered by status/priority), adjust priority, and assign/reassign a technician with a due date. Technician can list assigned tickets, start processing (`ASSIGNED -> IN_PROGRESS`), and complete (`IN_PROGRESS -> COMPLETED`) with resolution notes, completion images, and parts used (auto-calculating line total and total parts cost, 0 if none).
- **AC-3 (Violations & Penalties):** Manager can create a violation record for an active tenant (`LATE_RETURN`, `NOISE`, `HYGIENE`, `UNAUTHORIZED_GUEST`, `SMOKING_FIRE`, `OTHER`) with action (`REMINDER`, `WARNING`, `FINE`) and `fineAmount` (when `FINE`), and list/filter all violations. Tenant can view their own violation history (preserved post-checkout).
- **AC-4 (Tenant Notifications):** Tenant can fetch their in-app notification inbox (paginated/filtered by unread), fetch unread count, and mark individual or all notifications as read.
- **AC-5 (Admin Dashboard):** Manager can fetch the 4 operational KPIs (for a selected `billingPeriod`) and the 4 analytical charts (for a selected `year` for historical charts, plus current snapshot for bed status), with clean handling of empty/zero months.
- **AC-6 (Type Safety & Query Keys):** All 4 domains export strict TypeScript interfaces, `apiClient`-based service functions, and TanStack React Query hooks with structured query key factories and proper cache invalidation on mutations.

## 3. Frozen API Contracts

> **Base Path:** Uses `apiClient` (`src/services/apiClient.ts`) with `API_CONFIG.BASE_URL`.
> **Standard Error Shape:**
> ```ts
> export interface ApiErrorResponse {
>   status: number;
>   message: string;
>   code?: string;
>   errors?: Record<string, string[]>;
>   timestamp?: string;
> }
> ```

### 3.1. Incident Tickets (`FR-17`, `FR-18`)
- **Enums:**
  - `IncidentCategory`: `'ELECTRICITY' | 'WATER' | 'INTERNET' | 'FURNITURE' | 'UTILITY' | 'OTHER'`
  - `IncidentPriority`: `'URGENT' | 'HIGH' | 'NORMAL'`
  - `IncidentStatus`: `'UNASSIGNED' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED'`
- **Endpoints:**
  1. `GET /api/tenant/incidents` — Query: `{ page?: number; size?: number; status?: IncidentStatus }` -> `200 OK` `PaginatedResponse<IncidentTicket>`
  2. `POST /api/tenant/incidents` — Body: `CreateIncidentRequest` -> `201 Created` `IncidentTicket` (`400` validation error, `403` checked-out tenant cannot create)
  3. `GET /api/admin/incidents` — Query: `{ page?: number; size?: number; status?: IncidentStatus; priority?: IncidentPriority }` -> `200 OK` `PaginatedResponse<IncidentTicket>`
  4. `PATCH /api/admin/incidents/:id/assign` — Body: `{ technicianId: string; priority?: IncidentPriority; dueDate?: string }` -> `200 OK` `IncidentTicket` (`400/409` if already `COMPLETED`)
  5. `GET /api/technician/incidents` — Query: `{ page?: number; size?: number; status?: IncidentStatus }` -> `200 OK` `PaginatedResponse<IncidentTicket>`
  6. `PATCH /api/technician/incidents/:id/start` — Body: `{ note?: string }` -> `200 OK` `IncidentTicket`
  7. `PATCH /api/technician/incidents/:id/complete` — Body: `CompleteIncidentRequest` (`{ resolutionNote: string; completionImages?: string[]; parts?: IncidentPartInput[] }`) -> `200 OK` `IncidentTicket`

### 3.2. Violations & Penalties (`FR-19`)
- **Enums:**
  - `ViolationType`: `'LATE_RETURN' | 'NOISE' | 'HYGIENE' | 'UNAUTHORIZED_GUEST' | 'SMOKING_FIRE' | 'OTHER'`
  - `ViolationAction`: `'REMINDER' | 'WARNING' | 'FINE'`
- **Endpoints:**
  1. `GET /api/admin/violations` — Query: `{ page?: number; size?: number; tenantId?: string; type?: ViolationType; action?: ViolationAction }` -> `200 OK` `PaginatedResponse<ViolationRecord>`
  2. `POST /api/admin/violations` — Body: `CreateViolationRequest` (`{ tenantId: string; occurredAt: string; type: ViolationType; action: ViolationAction; fineAmount?: number; description: string }`) -> `201 Created` `ViolationRecord`
  3. `GET /api/tenant/violations` — Query: `{ page?: number; size?: number }` -> `200 OK` `PaginatedResponse<ViolationRecord>`

### 3.3. Tenant Notifications (`FR-27`)
- **Endpoints:**
  1. `GET /api/tenant/notifications` — Query: `{ page?: number; size?: number; unreadOnly?: boolean }` -> `200 OK` `PaginatedResponse<TenantNotification>`
  2. `GET /api/tenant/notifications/unread-count` -> `200 OK` `{ unreadCount: number }`
  3. `PATCH /api/tenant/notifications/:id/read` -> `200 OK` `TenantNotification`
  4. `PATCH /api/tenant/notifications/read-all` -> `204 No Content` | `200 OK`

### 3.4. Admin Dashboard (`FR-20`)
- **Endpoints:**
  1. `GET /api/admin/dashboard/kpis` — Query: `{ billingPeriod: string }` (e.g. `'2026-12'`) -> `200 OK` `DashboardKpisResponse` (occupancyRate, occupiedBeds, totalOperationalBeds, expectedRevenue, collectedRevenue, overdueDebt, openIncidentsCount)
  2. `GET /api/admin/dashboard/charts` — Query: `{ year: number }` -> `200 OK` `DashboardChartsResponse` (monthlyMovements[12], bedStatusSnapshot, monthlyRevenue[12], monthlyExpenses[12])

## 4. Triad Analysis (Edge, Eval, Worst Case)
- **Edge Cases:**
  - Empty lists (`items: []`, `total: 0`), `fineAmount` omitted or `0` when `action !== 'FINE'`, `parts` empty or omitted on ticket completion (total = `0`), months with zero revenue/expense/movement.
  - Unicode/Vietnamese characters in descriptions, titles, and resolution notes.
- **Eval Cases:**
  - Strict TypeScript contracts matching `SRS.md` enums and formulas.
  - Proper React Query cache invalidation (e.g., assigning/completing a ticket invalidates admin, technician, and dashboard KPI queries; marking notification read invalidates list + unread count).
- **Worst Cases:**
  - Backend returns `401/403/500/503` or network timeout (30s in `API_CONFIG.TIMEOUT`): `apiClient` propagates structured error without crashing; hooks expose `isError` and `error` cleanly.
  - Malformed/partial response arrays: defensive defaults where appropriate in helpers.
