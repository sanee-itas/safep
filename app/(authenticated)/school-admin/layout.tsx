'use client';

import { SchoolAdminSidebar } from '@/components/SchoolAdminSidebar';
import { RoleBottomNav } from '@/components/RoleBottomNav';
import { Users, UserPlus, MessageCircle, User } from 'lucide-react';

const schoolAdminNavItems = [
  { href: '/school-admin', icon: Users, label: 'Roster' },
  { href: '/school-admin?tab=invitations', icon: UserPlus, label: 'Invites', tab: 'invitations' },
  { href: '/school-admin/messages', icon: MessageCircle, label: 'Messages' },
  { href: '/school-admin/profile', icon: User, label: 'Profile' },
];

export default function SchoolAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <SchoolAdminSidebar />
      <main className="flex-1 min-w-0 overflow-auto pb-16 md:pb-0">
        {children}
      </main>
      <RoleBottomNav items={schoolAdminNavItems} />
    </div>
  );
}
