import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authenticate, getUserById, registerUser } from '../data/mockData';

const AuthContext = createContext(null);
const SESSION_KEY = 'beatbase_session';

/** initialUser (opcional) inyecta una sesión sin tocar localStorage: útil en tests. */
export function AuthProvider({ children, initialUser }) {
  const [user, setUser] = useState(initialUser ?? null);
  const [loading, setLoading] = useState(initialUser === undefined);

  // Restaura la sesión guardada
  useEffect(() => {
    if (initialUser !== undefined) return undefined;
    let active = true;
    const id = localStorage.getItem(SESSION_KEY);
    (id ? getUserById(id) : Promise.resolve(null)).then((u) => {
      if (!active) return;
      setUser(u);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [initialUser]);

  const login = useCallback(async (email, password) => {
    const u = await authenticate(email, password);
    localStorage.setItem(SESSION_KEY, u.id);
    setUser(u);
    return u;
  }, []);

  const register = useCallback(async (data) => {
    const u = await registerUser(data);
    localStorage.setItem(SESSION_KEY, u.id);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, isAdmin: user?.role === 'Admin', login, register, logout }),
    [user, loading, login, register, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>.');
  return ctx;
}
