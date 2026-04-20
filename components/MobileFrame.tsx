import type { ReactNode } from 'react';

export function MobileFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <div className="w-full max-w-2xl mx-auto min-h-screen relative">
        {children}
      </div>
    </div>
  );
}
