import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('campusflow_token') || '');
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('campusflow_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [student, setStudent] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(Boolean(localStorage.getItem('campusflow_token')));

  const persistSession = useCallback((nextToken, nextUser, nextStudent = null) => {
    setToken(nextToken);
    setUser(nextUser);
    setStudent(nextStudent);
    localStorage.setItem('campusflow_token', nextToken);
    localStorage.setItem('campusflow_user', JSON.stringify(nextUser));
  }, []);

  const clearSession = useCallback(() => {
    setToken('');
    setUser(null);
    setStudent(null);
    localStorage.removeItem('campusflow_token');
    localStorage.removeItem('campusflow_user');
  }, []);

  useEffect(() => {
    const verify = async () => {
      if (!token) {
        setCheckingAuth(false);
        return;
      }
      try {
        const data = await authService.getMe();
        setUser(data.user);
        setStudent(data.student || null);
        localStorage.setItem('campusflow_user', JSON.stringify(data.user));
      } catch {
        clearSession();
      } finally {
        setCheckingAuth(false);
      }
    };
    verify();
  }, [token, clearSession]);

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    persistSession(res.data.token, res.data.user, res.data.student || null);
    return res;
  };

  const registerStudentAccount = async (payload) => {
    const res = await authService.registerStudentAccount(payload);
    persistSession(res.data.token, res.data.user, res.data.student || null);
    return res;
  };

  const logout = () => {
    clearSession();
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        student,
        isAuthenticated: Boolean(token && user),
        checkingAuth,
        login,
        registerStudentAccount,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
