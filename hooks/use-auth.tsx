'use client';

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { createClient } from '@/integrations/supabase/client';
import type { Session, User } from '@supabase/supabase-js';

export type AppRole = 'superadmin' | 'admin' | 'teacher' | 'parent';

interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  session: Session | null;
  user: User | null;
  role: AppRole | null;
  schoolId: string | null;
  isSuperAdmin: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  const applySession = useCallback(async (nextSession: Session | null) => {
    setSession(nextSession);
    const nextUser = nextSession?.user ?? null;
    setUser(nextUser);

    if (!nextUser) {
      setRole(null);
      setSchoolId(null);
      setIsLoading(false);
      return;
    }

    try {
      const [{ data: roleData }, { data: schoolData }] = await Promise.all([
        supabase.rpc('get_user_role', { _user_id: nextUser.id }),
        supabase.rpc('get_user_school_id', { _user_id: nextUser.id }),
      ]);
      setRole((roleData as AppRole) || null);
      setSchoolId((schoolData as string) || null);
    } catch {
      setRole(null);
      setSchoolId(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    setIsLoading(true);
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setIsLoading(true);
      void applySession(nextSession);
    });
    void supabase.auth.getSession().then(({ data: { session: s } }) => void applySession(s));
    return () => subscription.unsubscribe();
  }, [applySession]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setRole(null);
    setSchoolId(null);
  }, []);

  return (
    <AuthContext.Provider value={{
      isAuthenticated: !!session,
      isLoading,
      session,
      user,
      role,
      schoolId,
      isSuperAdmin: role === 'superadmin',
      signOut,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
