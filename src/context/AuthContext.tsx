import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { mockUsers, type User } from '@/data/mockData';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('erp_user');
    return saved ? JSON.parse(saved) : null;
  });

  const login = useCallback((email: string, password: string): boolean => {
    const found = mockUsers.find(u => u.email === email && u.password === password);
    if (found) {
      const userData = { ...found };
      setUser(userData);
      localStorage.setItem('erp_user', JSON.stringify(userData));
      localStorage.setItem('erp_token', btoa(JSON.stringify({ userId: found.id, exp: Date.now() + 86400000 })));
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('erp_user');
    localStorage.removeItem('erp_token');
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('erp_token');
    if (token) {
      try {
        const decoded = JSON.parse(atob(token));
        if (decoded.exp < Date.now()) {
          logout();
        }
      } catch {
        logout();
      }
    }
  }, [logout]);

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
