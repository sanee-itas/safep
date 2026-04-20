'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Calendar, MessageCircle, Bell, User, LogOut, Shield } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import Image from 'next/image';
import mascotDog from '@/public/assets/mascot-dog.png';

const navItems = [
  { href: '/dashboard', icon: Home, label: 'Home' },
  { href: '/schedule', icon: Calendar, label: 'Schedule' },
  { href: '/messages', icon: MessageCircle, label: 'Messages' },
  { href: '/notifications', icon: Bell, label: 'Notifications' },
  { href: '/profile', icon: User, label: 'Profile' },
];

export function ParentSidebar() {
  const pathname = usePathname();
  const { signOut, role } = useAuth();

  return (
    <aside className="hidden md:flex flex-col w-60 shrink-0 border-r border-foreground/10 bg-card/50 backdrop-blur-xl min-h-screen sticky top-0">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-foreground/10">
        <Image src={mascotDog} alt="" className="w-9 h-9 object-contain" />
        <div>
          <p className="font-semibold text-foreground text-sm">SafePickup</p>
          <p className="text-muted-foreground text-xs capitalize">{role ?? 'parent'}</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(item => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link key={item.href} href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${isActive ? 'bg-brand/15 text-brand' : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground'}`}>
              <item.icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-foreground/10 space-y-1">
        <button onClick={() => signOut()}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors">
          <LogOut size={18} /> Sign Out
        </button>
      </div>
    </aside>
  );
}
