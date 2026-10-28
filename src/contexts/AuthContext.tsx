import { createContext, useContext, useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { parseJwt } from '../utils/jwt';
import { ROUTES } from '../utils/routes';
import type { AuthResponse, UserResponse } from '../types/api/auth.api';

type AuthContextValue = {
  user: UserResponse | null;
  role: string | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (authData: AuthResponse, redirectPath?: string) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const token = localStorage.getItem('accessToken');
  const [user, setUser] = useState<UserResponse | null>(null);
  const [isLoading] = useState(false);

  const isLoggedIn = !!token;

  const role = useMemo(() => {
    if (!token) return null;
    const decoded = parseJwt(token);
    return decoded?.role?.toLowerCase() || null;
  }, [token]);

  const login = useCallback(
    (authData: AuthResponse, redirectPath?: string) => {
      localStorage.setItem('accessToken', authData.accessToken);
      localStorage.setItem('refreshToken', authData.refreshToken);
      setUser(authData.user);

      if (redirectPath) {
        navigate(redirectPath);
      } else {
        navigate(ROUTES.DASHBOARD);
      }
    },
    [navigate]
  );

  const logout = useCallback(() => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setUser(null);
    navigate(ROUTES.AUTH.LOGIN);
  }, [navigate]);

  return (
    <AuthContext.Provider value={{ user, role, isLoggedIn, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// oxlint-disable-next-line react/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
