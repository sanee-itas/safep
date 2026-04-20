'use client';

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { LoadingOverlay } from '@/components/LoadingOverlay';

interface LoadingContextType {
  setLoading: (val: boolean) => void;
}

const LoadingContext = createContext<LoadingContextType | null>(null);

export function LoadingProvider({ children }: { children: ReactNode }) {
  const [loading, setLoadingState] = useState(false);
  const setLoading = useCallback((val: boolean) => setLoadingState(val), []);

  return (
    <LoadingContext.Provider value={{ setLoading }}>
      {children}
      <LoadingOverlay show={loading} />
    </LoadingContext.Provider>
  );
}

export function useLoading() {
  const ctx = useContext(LoadingContext);
  if (!ctx) throw new Error('useLoading must be used within LoadingProvider');
  return ctx;
}
