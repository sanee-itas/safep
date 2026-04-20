import type { ReactNode } from 'react';
import { PublicNav } from './PublicNav';
import { PublicFooter } from './PublicFooter';
import { PublicChatbot } from './PublicChatbot';

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <PublicNav />
      <main>{children}</main>
      <PublicFooter />
      <PublicChatbot />
    </div>
  );
}
