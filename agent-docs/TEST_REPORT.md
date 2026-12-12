# Test Report — Final Verification (`FE main` + `BE main`)

## 1. Frontend Build, Lint & Unit/UI Tests
- `pnpm build` (`vite build`): **PASSED** (423 modules, 0 errors).
- `pnpm lint` (`oxlint`): **PASSED** (0 errors).
- `pnpm vitest run` (**6/6 test files passed, 36/36 tests passed**):
  - `src/test/authFlow.test.ts`: 5/5 passed
  - `src/test/incidentApi.test.ts`: 8/8 passed
  - `src/test/violationApi.test.ts`: 7/7 passed
  - `src/test/notificationApi.test.ts`: 8/8 passed
  - `src/test/dashboardApi.test.ts`: 4/4 passed
  - `src/test/uiIntegration.test.tsx`: 4/4 passed

## 2. Live End-to-End Verification via Vite Proxy (`http://localhost:5173/api/v1` -> `http://localhost:8080/api/v1`, BE `main`)
1. **Manager (`manager@gmail.com` / `password123`):** `POST /auth/login` -> `200`, `GET /users/me` -> `200` (`staffProfile.id` populated).
2. **Technician (`technician@gmail.com` / `password123`):** `POST /auth/login` -> `200`, `GET /users/me` -> `200` (`staffProfile.id` populated).
3. **Tenant (`079203001187` / `password123`):** `POST /auth/login` -> `200`, `GET /users/me` -> `200` (`tenantProfile.id` populated).
4. **Violations CRUD:** `POST /admin/violations` -> `201 Created`, `GET /admin/violations` -> `200`, `DELETE /admin/violations/:id` -> `200`.
5. **Tenant Notifications:** `GET /tenant/notifications/unread-count` -> `200` (`1`), `GET /tenant/notifications` -> `200`, `PATCH /tenant/notifications/:id/read` -> `200`, unread count -> `0`.
6. **Tickets & Admin Reports:** `GET /admin/tickets`, `/admin/reports/dashboard`, `/admin/reports/occupancy`, `/admin/reports/revenue`, `/admin/reports/violations`, `/admin/reports/tickets`, `/admin/reports/tenants` -> all `200 OK`.
