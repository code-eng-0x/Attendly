import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi, request, TOKEN_KEY } from '../services/api.js';

const AuthContext = createContext(null);
const USER_KEY = 'attendly_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
    setLoading(false);
  }, []);

  useEffect(() => {
    const onUnauthorized = () => clearSession();
    const onProfileUpdated = () => {
      try {
        const updatedUser = JSON.parse(localStorage.getItem(USER_KEY));
        if (updatedUser) setUser(updatedUser);
      } catch {
        clearSession();
      }
    };
    window.addEventListener('attendly:unauthorized', onUnauthorized);
    window.addEventListener('attendly:profile-updated', onProfileUpdated);
    return () => {
      window.removeEventListener('attendly:unauthorized', onUnauthorized);
      window.removeEventListener('attendly:profile-updated', onProfileUpdated);
    };
  }, [clearSession]);

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    request('/account').then((account) => {
      setUser(account);
      localStorage.setItem(USER_KEY, JSON.stringify(account));
    }).catch(() => {
      if (!localStorage.getItem(TOKEN_KEY)) setUser(null);
    }).finally(() => setLoading(false));
  }, [clearSession]);

  const signIn = useCallback((result) => {
    localStorage.setItem(TOKEN_KEY, result.token);
    localStorage.setItem(USER_KEY, JSON.stringify(result.user));
    setUser(result.user);
  }, []);

  const login = useCallback(async (credentials) => signIn(await authApi.login(credentials)), [signIn]);
  const register = useCallback(async (details) => signIn(await authApi.register(details)), [signIn]);
  const logout = useCallback(async () => {
    try { await authApi.logout(); } finally { clearSession(); }
  }, [clearSession]);

  const value = useMemo(() => ({ user, loading, login, register, logout, clearSession }), [
    user, loading, login, register, logout, clearSession
  ]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider.');
  return context;
}
