import { Routes, Route, Navigate } from 'react-router-dom';
import { ROUTES } from '../utils/routes';
import LoginPage from '../pages/auth/LoginPage';
import AdminPage from '../pages/admin/AdminPage';
import DashboardPage from '../pages/admin/DashboardPage';
import RoomsPage from '../pages/admin/RoomsPage';
import TenantsPage from '../pages/admin/TenantsPage';
import VehiclesPage from '../pages/admin/VehiclesPage';
import ContractsPage from '../pages/admin/ContractsPage';
import InvoicesPage from '../pages/admin/InvoicesPage';
import FinancePage from '../pages/admin/FinancePage';
import TicketsPage from '../pages/admin/TicketsPage';
import ViolationsPage from '../pages/admin/ViolationsPage';
import TechniciansPage from '../pages/admin/TechniciansPage';
import UserPage from '../pages/user/UserPage';
import TechnicianPage from '../pages/technician/TechnicianPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path={ROUTES.AUTH.LOGIN} element={<LoginPage />} />

      {/* Admin nested routes */}
      <Route path={ROUTES.ADMIN} element={<AdminPage />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="rooms" element={<RoomsPage />} />
        <Route path="tenants" element={<TenantsPage />} />
        <Route path="vehicles" element={<VehiclesPage />} />
        <Route path="contracts" element={<ContractsPage />} />
        <Route path="invoices" element={<InvoicesPage />} />
        <Route path="finance" element={<FinancePage />} />
        <Route path="tickets" element={<TicketsPage />} />
        <Route path="violations" element={<ViolationsPage />} />
        <Route path="technicians" element={<TechniciansPage />} />
      </Route>

      <Route path={ROUTES.USER} element={<UserPage />} />
      <Route path={ROUTES.TECHNICIAN} element={<TechnicianPage />} />

      <Route path={ROUTES.HOME} element={<Navigate to={ROUTES.AUTH.LOGIN} replace />} />
      <Route path={ROUTES.NOT_FOUND} element={<Navigate to={ROUTES.AUTH.LOGIN} replace />} />
    </Routes>
  );
}
