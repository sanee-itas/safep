'use client';

import { SuperAdminSidebar } from '@/components/SuperAdminSidebar';
import { RoleBottomNav } from '@/components/RoleBottomNav';
import { Shield, School, MessageCircle, User } from 'lucide-react';

const superAdminNavItems = [
  { href: '/admin-portal', icon: Shield, label: 'Dashboard' },
  { href: '/admin-portal?tab=schools', icon: School, label: 'Schools', tab: 'schools' },
  { href: '/admin-portal/messages', icon: MessageCircle, label: 'Messages' },
  { href: '/admin-portal/profile', icon: User, label: 'Profile' },
];

export default function AdminPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <SuperAdminSidebar />
      <main className="flex-1 min-w-0 overflow-auto pb-16 md:pb-0">
        {children}
      </main>
      <RoleBottomNav items={superAdminNavItems} />
    </div>
  );
}
