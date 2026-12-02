'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AuthResponse } from '@/types';
import { authService, type LoginCredentials, type RegisterData } from '@/services/api';
import { usePathname, useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isRole: (role: string | string[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedUser = localStorage.getItem('user');
        const token = localStorage.getItem('accessToken');

        if (storedUser && token) {
          // Set user from localStorage immediately — don't wait for API
          setUser(JSON.parse(storedUser));

          // Verify token in background using fetch (not axios) to avoid
          // the 401 interceptor clearing localStorage on expired tokens
          try {
            const res = await fetch('/api/auth/me', {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
              const data = await res.json();
              if (data?.user) {
                setUser(data.user);
                localStorage.setItem('user', JSON.stringify(data.user));
              }
            }
            // If 401 (expired token), keep the stored user — they can still
            // use the app until they make an authenticated API call
          } catch {
            // Network error — keep stored user
          }
        }
      } catch {
        // localStorage not available (SSR) or parse error
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (credentials: LoginCredentials) => {
    setIsLoading(true);
    try {
      const response = await authService.login(credentials);
      const { user, accessToken } = response.data;
      
      setUser(user);
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('user', JSON.stringify(user));
      
      toast.success(`Welcome back, ${user.full_name}!`);
      
      // Redirect based on role — paths match /dashboard/[role] App Router structure
      if (user.role === 'super_admin') {
        router.push('/dashboard/super-admin');
      } else if (user.role === 'admin') {
        router.push('/dashboard/admin');
      } else if (user.role === 'lawyer') {
        router.push('/dashboard/lawyer');
      } else {
        router.push('/dashboard/citizen');
      }
    } catch (error: any) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    // No server-side logout call — server has no /auth/logout endpoint (stateless JWT)
    toast.success('Successfully logged out');
    router.push('/login');
  };

  const registerUser = async (userData: RegisterData) => {
    setIsLoading(true);
    try {
      await authService.register(userData);
      toast.success('Registration successful! Please login.');
      router.push('/login');
    } catch (error: any) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const isRole = (roles: string | string[]) => {
    if (!user) return false;
    if (Array.isArray(roles)) {
      return roles.includes(user.role);
    }
    return user.role === roles;
  };

  const value = {
    user,
    isLoading,
    login,
    register: registerUser,
    logout,
    isAuthenticated: !!user,
    isRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    // Return safe defaults during static export / SSR
    return {
      user: null,
      isLoading: false,
      login: async () => {},
      register: async () => {},
      logout: () => {},
      isAuthenticated: false,
      isRole: () => false,
    } as AuthContextType;
  }
  return context;
};
