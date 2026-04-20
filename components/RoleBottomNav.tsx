'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import type { LucideIcon } from 'lucide-react';

export interface RoleNavItem {
  href: string;
  icon: LucideIcon;
  label: string;
  tab?: string; // if set, match by ?tab= param instead of pathname
}

interface RoleBottomNavProps {
  items: RoleNavItem[];
}

export function RoleBottomNav({ items }: RoleBottomNavProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get('tab');

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden border-t border-foreground/10 bg-card/80 backdrop-blur-xl">
      <div className="flex items-center justify-around px-2 py-2 safe-area-bottom">
        {items.map((item) => {
          const isActive = item.tab
            ? activeTab === item.tab
            : item.href.includes('?tab=')
              ? false
              : pathname === item.href || pathname.startsWith(item.href + '/');

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors ${
                isActive ? 'text-brand' : 'text-muted-foreground'
              }`}
            >
              <item.icon size={22} strokeWidth={isActive ? 2.5 : 1.8} />
              {isActive && (
                <span className="text-[10px] font-medium">{item.label}</span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
