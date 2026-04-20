'use client';

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import type { PickupStatus } from './mock-data';

interface ChildPickupState {
  childId: number;
  status: PickupStatus;
  startedAt?: number;
  etaMinutes?: number;
}

interface AppState {
  isDark: boolean;
  toggleTheme: () => void;
  activeChild: number;
  setActiveChild: (id: number) => void;
  notificationCount: number;
  pickupSessions: ChildPickupState[];
  getChildStatus: (childId: number) => PickupStatus;
  startPickup: (childId: number) => void;
  arrivePickup: (childId: number) => void;
  resetPickup: (childId: number) => void;
  onboardingComplete: boolean;
  setOnboardingComplete: (val: boolean) => void;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(false);
  const [activeChild, setActiveChild] = useState(1);
  const [pickupSessions, setPickupSessions] = useState<ChildPickupState[]>([]);
  const [onboardingComplete, setOnboardingCompleteState] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme_dark');
    if (savedTheme === 'true') setIsDark(true);
    const savedOnboarding = localStorage.getItem('onboarding_complete');
    if (savedOnboarding === 'true') setOnboardingCompleteState(true);
  }, []);

  const setOnboardingComplete = useCallback((val: boolean) => {
    setOnboardingCompleteState(val);
    localStorage.setItem('onboarding_complete', String(val));
  }, []);

  const toggleTheme = () => {
    setIsDark(prev => {
      const next = !prev;
      localStorage.setItem('theme_dark', String(next));
      return next;
    });
  };

  const getChildStatus = useCallback((childId: number): PickupStatus =>
    pickupSessions.find(s => s.childId === childId)?.status ?? 'not_started'
  , [pickupSessions]);

  const startPickup = useCallback((childId: number) => {
    setPickupSessions(prev => [...prev.filter(s => s.childId !== childId), { childId, status: 'on_my_way', startedAt: Date.now(), etaMinutes: 8 }]);
  }, []);

  const arrivePickup = useCallback((childId: number) => {
    setPickupSessions(prev => prev.map(s => s.childId === childId ? { ...s, status: 'arrived' as PickupStatus } : s));
  }, []);

  const resetPickup = useCallback((childId: number) => {
    setPickupSessions(prev => prev.filter(s => s.childId !== childId));
  }, []);

  return (
    <AppContext.Provider value={{
      isDark, toggleTheme, activeChild, setActiveChild,
      notificationCount: 2, pickupSessions, getChildStatus,
      startPickup, arrivePickup, resetPickup,
      onboardingComplete, setOnboardingComplete,
    }}>
      <div className={isDark ? '' : 'light'}>{children}</div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
