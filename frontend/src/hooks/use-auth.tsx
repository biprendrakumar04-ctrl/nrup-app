'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../lib/api';

interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'ADMIN' | 'ORDO' | 'AHAP' | 'TEST_JUMPER';
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAdmin: boolean;
  isOrdo: boolean;
  isAhap: boolean;
  isTestJumper: boolean;
  refetchUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();

  const logout = useCallback(() => {
    localStorage.removeItem('ljrms_token');
    localStorage.removeItem('ljrms_user');
    setUser(null);
    router.push('/login');
  }, [router]);

  const refetchUser = useCallback(async () => {
    const token = localStorage.getItem('ljrms_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const data = await api.get<User>('/api/auth/me');
      setUser(data);
      localStorage.setItem('ljrms_user', JSON.stringify(data));
    } catch (err) {
      console.error('Session validation failed:', err);
      logout();
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    refetchUser();
  }, [refetchUser]);

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    try {
      const data = await api.post<{ token: string; user: User }>('/api/auth/login', { email, password });
      localStorage.setItem('ljrms_token', data.token);
      localStorage.setItem('ljrms_user', JSON.stringify(data.user));
      setUser(data.user);
      router.push('/');
    } catch (err) {
      setUser(null);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [router]);

  const isAdmin = user?.role === 'ADMIN';
  const isOrdo = user?.role === 'ORDO';
  const isAhap = user?.role === 'AHAP';
  const isTestJumper = user?.role === 'TEST_JUMPER';

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        isAdmin,
        isOrdo,
        isAhap,
        isTestJumper,
        refetchUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
