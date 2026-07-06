import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getCurrentSessionProfile, logout as registryLogout } from '../utils/studentRegistry';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [student, setStudent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore active student session on startup
  useEffect(() => {
    const restore = () => {
      try {
        const profile = getCurrentSessionProfile();
        setStudent(profile);
      } catch (err) {
        console.error('Failed to restore active session:', err);
      } finally {
        setIsLoading(false);
      }
    };
    restore();
  }, []);

  const login = useCallback((profile) => {
    setStudent(profile);
  }, []);

  const logout = useCallback(() => {
    registryLogout();
    setStudent(null);
  }, []);

  const value = {
    student,
    isAuthenticated: !!student,
    isLoading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
