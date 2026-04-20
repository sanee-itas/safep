'use client';

import { TeacherSidebar } from '@/components/TeacherSidebar';
import { RoleBottomNav } from '@/components/RoleBottomNav';
import { Shield, MessageCircle, User } from 'lucide-react';

const teacherNavItems = [
  { href: '/admin', icon: Shield, label: 'Queue' },
  { href: '/admin/messages', icon: MessageCircle, label: 'Messages' },
  { href: '/admin/profile', icon: User, label: 'Profile' },
];

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <TeacherSidebar />
      <main className="flex-1 min-w-0 overflow-auto pb-16 md:pb-0">
        {children}
      </main>
      <RoleBottomNav items={teacherNavItems} />
    </div>
  );
}
