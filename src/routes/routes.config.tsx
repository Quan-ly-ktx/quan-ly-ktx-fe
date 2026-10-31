import { Routes, Route, Navigate } from 'react-router-dom';
import { ROUTES } from '../utils/routes';
import LoginPage from '../pages/auth/LoginPage';
import AdminPage from '../pages/admin/AdminPage';
import UserPage from '../pages/user/UserPage';
import TechnicianPage from '../pages/technician/TechnicianPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path={ROUTES.AUTH.LOGIN} element={<LoginPage />} />

      <Route path={ROUTES.ADMIN} element={<AdminPage />} />
      <Route path={ROUTES.USER} element={<UserPage />} />
      <Route path={ROUTES.TECHNICIAN} element={<TechnicianPage />} />

      <Route path={ROUTES.HOME} element={<Navigate to={ROUTES.AUTH.LOGIN} replace />} />
      <Route path={ROUTES.NOT_FOUND} element={<Navigate to={ROUTES.AUTH.LOGIN} replace />} />
    </Routes>
  );
}
