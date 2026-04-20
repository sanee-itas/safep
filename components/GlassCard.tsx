import type { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  glow?: boolean;
  onClick?: () => void;
}

export function GlassCard({ children, className = '', glow = false, onClick }: GlassCardProps) {
  return (
    <div 
      className={`glass-card card-hover relative overflow-hidden ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {glow && (
        <div className="absolute inset-0 gradient-card-glow pointer-events-none" />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
