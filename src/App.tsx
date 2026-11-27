import { BrowserRouter } from 'react-router-dom';
import AppRoutes from './routes/routes.config';
import { AuthProvider } from './contexts/AuthContext';

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
