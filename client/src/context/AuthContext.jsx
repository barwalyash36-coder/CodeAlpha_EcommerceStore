import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './authContextObject';
import * as authService from '../services/authService';
import { clearStoredToken, getStoredToken, setStoredToken } from '../services/api';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(getStoredToken);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));

  const clearSession = useCallback(() => {
    clearStoredToken();
    setToken('');
    setUser(null);
  }, []);

  const setAuthSession = useCallback((nextToken, nextUser) => {
    setStoredToken(nextToken);
    setToken(nextToken || '');
    setUser(nextUser || null);
  }, []);

  useEffect(() => {
    let active = true;
    const initialToken = getStoredToken();

    if (!initialToken) {
      return undefined;
    }

    const hydrateUser = async () => {
      try {
        const res = await authService.getMe();
        if (active) {
          setUser(res.user || null);
        }
      } catch (err) {
        const status = err?.response?.status;
        if (status === 401 || status === 403) {
          if (active) clearSession();
        } else {
          // Retry once on transient network or cold-start errors before giving up
          await new Promise((resolve) => window.setTimeout(resolve, 1500));
          if (!active) return;
          try {
            const retryRes = await authService.getMe();
            if (active) setUser(retryRes.user || null);
          } catch (retryErr) {
            const retryStatus = retryErr?.response?.status;
            if (active && (retryStatus === 401 || retryStatus === 403)) {
              clearSession();
            }
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    hydrateUser();

    return () => {
      active = false;
    };
  }, [clearSession]);

  useEffect(() => {
    const onUnauthorized = () => {
      clearSession();
    };
    window.addEventListener('cartly:unauthorized', onUnauthorized);
    return () => window.removeEventListener('cartly:unauthorized', onUnauthorized);
  }, [clearSession]);

  const login = useCallback(
    async (credentials) => {
      const data = await authService.login(credentials);
      setAuthSession(data.token, data.user);
      return data;
    },
    [setAuthSession]
  );

  const register = useCallback(
    async (payload) => {
      const data = await authService.register(payload);
      setAuthSession(data.token, data.user);
      return data;
    },
    [setAuthSession]
  );

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      isAdmin: Boolean(user && user.role === 'admin'),
      loading,
      login,
      register,
      logout,
      setAuthSession,
    }),
    [user, token, loading, login, register, logout, setAuthSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
