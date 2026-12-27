import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Role, User } from '@/types';
import { authService } from '@/services/authService';

interface AuthContextValue {
  user: User | null;
  isAdmin: boolean;
  isWorker: boolean;
  login: (username: string, password: string) => Promise<User>;
  loginDemo: (role: Role) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => authService.getCurrentUser());

  const login = useCallback(async (username: string, password: string) => {
    const loggedIn = await authService.login(username, password);
    setUser(loggedIn);
    return loggedIn;
  }, []);

  const loginDemo = useCallback(async (role: Role) => {
    const loggedIn = await authService.loginDemo(role);
    setUser(loggedIn);
    return loggedIn;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAdmin: user?.role === 'admin',
      isWorker: user?.role === 'worker',
      login,
      loginDemo,
      logout,
    }),
    [user, login, loginDemo, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
