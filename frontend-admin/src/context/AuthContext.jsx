import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axiosInstance';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [accessToken, setAccessToken] = useState(
    localStorage.getItem('adminAccessToken')
  );
  const [isLoading, setIsLoading] = useState(true);

  const login = useCallback((token, adminData) => {
    localStorage.setItem('adminAccessToken', token);
    setAccessToken(token);
    setAdmin(adminData);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/admin/auth/logout');
    } catch { /* ignore */ }
    localStorage.removeItem('adminAccessToken');
    setAccessToken(null);
    setAdmin(null);
  }, []);

  const refreshAdmin = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/auth/me'); // Optional endpoint check
      setAdmin(data.data.admin);
    } catch { /* ignore */ }
  }, []);

  // Validate or restore on mount using admin specific token
  useEffect(() => {
    const restore = async () => {
      const stored = localStorage.getItem('adminAccessToken');
      if (!stored) {
        setIsLoading(false);
        return;
      }

      try {
        // Fetch global settings to verify auth token validity
        const { data } = await api.get('/admin/unlock/settings');
        if (data.success) {
          // If we got settings, it means admin token is valid.
          // Re-create a simple local admin state (the token encodes the claims anyway)
          const base64Url = stored.split('.')[1];
          const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
          const payload = JSON.parse(window.atob(base64));
          setAdmin({
            id: payload.sub,
            name: payload.name || 'System Admin',
            email: payload.email || 'admin@caselog.ai',
            role: 'admin',
          });
          setAccessToken(stored);
        }
      } catch {
        // Try refresh
        try {
          const { data } = await api.post('/admin/auth/refresh');
          const newToken = data.data.accessToken;
          localStorage.setItem('adminAccessToken', newToken);
          setAccessToken(newToken);
          const base64Url = newToken.split('.')[1];
          const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
          const payload = JSON.parse(window.atob(base64));
          setAdmin({
            id: payload.sub,
            name: payload.name || 'System Admin',
            email: payload.email || 'admin@caselog.ai',
            role: 'admin',
          });
        } catch {
          localStorage.removeItem('adminAccessToken');
          setAccessToken(null);
          setAdmin(null);
        }
      } finally {
        setIsLoading(false);
      }
    };

    restore();
  }, []);

  const value = {
    admin,
    accessToken,
    isAuthenticated: !!accessToken && !!admin,
    isLoading,
    login,
    logout,
    refreshAdmin,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
