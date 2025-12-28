import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { apiClient } from '@/integrations/api/client';
import type { UserRole } from '@/types/database';
import type { Profile } from '@/types/database';

interface User {
  id: string;
  email: string;
  full_name?: string;
  role?: UserRole;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  role: UserRole | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null; data?: { user: User | null } }>;
  signOut: () => Promise<void>;
  hasRole: (requiredRole: UserRole) => boolean;
  isAtLeast: (minRole: UserRole) => boolean;
  resendVerificationEmail?: (email: string) => Promise<{ error: Error | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const roleHierarchy: UserRole[] = ['complainant', 'handler', 'department_head', 'admin', 'super_admin'];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUserData = useCallback(async () => {
    try {
      const userData = await apiClient.get<Profile & { role: UserRole }>('/auth/me');
      setUser({
        id: userData.id,
        email: userData.email,
        full_name: userData.full_name,
        role: userData.role
      });
      setProfile(userData);
      setRole(userData.role || 'complainant');
    } catch (error) {
      console.error('Error fetching user data:', error);
      setUser(null);
      setProfile(null);
      setRole(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('auth_token');
    if (token) {
      apiClient.setToken(token);
      fetchUserData();
    } else {
      setIsLoading(false);
    }
  }, [fetchUserData]);

  const signIn = useCallback(async (email: string, password: string) => {
    try {
      const response = await apiClient.post<{ user: User & { role: UserRole }; token: string }>('/auth/signin', {
        email,
        password
      });

      apiClient.setToken(response.token);
      setUser(response.user);
      setProfile(response.user as Profile);
      setRole(response.user.role || 'complainant');
      return { error: null };
    } catch (error: any) {
      console.error('Sign in error:', error);
      return { error: error as Error };
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string, fullName: string) => {
    try {
      const response = await apiClient.post<{ user: User & { role: UserRole }; token: string }>('/auth/signup', {
        email,
        password,
        fullName
      });

      apiClient.setToken(response.token);
      setUser(response.user);
      setProfile(response.user as Profile);
      setRole(response.user.role || 'complainant');
      return { error: null, data: { user: response.user } };
    } catch (error: any) {
      console.error('Sign up error:', error);
      return { error: error as Error };
    }
  }, []);

  const resendVerificationEmail = useCallback(async (email: string) => {
    // Email verification is handled automatically in MySQL version
    // This is a placeholder for compatibility
    return { error: null };
  }, []);

  const signOut = useCallback(async () => {
    apiClient.setToken(null);
    setUser(null);
    setProfile(null);
    setRole(null);
  }, []);

  const hasRole = useCallback((requiredRole: UserRole): boolean => {
    if (!role) return false;
    return role === requiredRole;
  }, [role]);

  const isAtLeast = useCallback((minRole: UserRole): boolean => {
    if (!role) return false;
    const userRoleIndex = roleHierarchy.indexOf(role);
    const minRoleIndex = roleHierarchy.indexOf(minRole);
    return userRoleIndex >= minRoleIndex;
  }, [role]);

  const value = useMemo(() => ({
    user,
    profile,
    role,
    isLoading,
    signIn,
    signUp,
    signOut,
    hasRole,
    isAtLeast,
    resendVerificationEmail,
  }), [user, profile, role, isLoading, signIn, signUp, signOut, hasRole, isAtLeast, resendVerificationEmail]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
