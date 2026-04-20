'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Calendar, MessageCircle, Bell, User } from 'lucide-react';
import { useApp } from '@/lib/app-context';

const navItems = [
  { to: '/dashboard', icon: Home, label: 'Home' },
  { to: '/schedule', icon: Calendar, label: 'Schedule' },
  { to: '/messages', icon: MessageCircle, label: 'Messages' },
  { to: '/notifications', icon: Bell, label: 'Alerts' },
  { to: '/profile', icon: User, label: 'Profile' },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const { notificationCount } = useApp();

  return (
    <div className="bottom-nav glass flex items-center gap-1 shadow-xl shadow-black/20">
      {navItems.map((item) => {
        const isActive = pathname === item.to ||
          (item.to === '/dashboard' && pathname.startsWith('/dashboard')) ||
          (item.to === '/dashboard' && pathname === '/pickup');
        const Icon = item.icon;

        return (
          <Link
            key={item.to}
            href={item.to}
            className={`relative flex flex-col items-center px-4 py-2 rounded-full transition-all duration-200 btn-press ${isActive ? 'text-brand' : 'text-muted-foreground'}`}
          >
            <span className={`transition-transform duration-200 ${isActive ? '-translate-y-0.5' : ''}`}>
              <Icon size={22} strokeWidth={isActive ? 2.5 : 1.8} />
            </span>
            {isActive && <span className="text-[10px] font-medium mt-0.5">{item.label}</span>}
            {item.label === 'Alerts' && notificationCount > 0 && (
              <span className="absolute -top-0.5 right-2 w-4 h-4 rounded-full bg-brand-danger text-[10px] font-bold flex items-center justify-center text-foreground">
                {notificationCount}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}
