'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Shield, Users, UserPlus, School, Settings, FileText, BarChart3, MessageCircle, LogOut, User } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useEffect, useState } from 'react';
import { createClient } from '@/integrations/supabase/client';

const navItems = [
  { href: '/admin-portal', label: 'Users & Roster', icon: Users, tab: null },
  { href: '/admin-portal?tab=invitations', label: 'Invitations', icon: UserPlus, tab: 'invitations' },
  { href: '/admin-portal?tab=schools', label: 'Schools', icon: School, tab: 'schools' },
  { href: '/admin-portal?tab=config', label: 'Configuration', icon: Settings, tab: 'config' },
  { href: '/admin-portal?tab=audit', label: 'Audit Logs', icon: FileText, tab: 'audit' },
  { href: '/admin-portal?tab=analytics', label: 'Analytics', icon: BarChart3, tab: 'analytics' },
  { href: '/admin-portal/messages', label: 'Messages', icon: MessageCircle, tab: null },
  { href: '/admin-portal/profile', label: 'Profile', icon: User, tab: null },
];

export function SuperAdminSidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get('tab');
  const { signOut, user } = useAuth();
  const supabase = createClient();
  const [profile, setProfile] = useState<{ full_name: string | null } | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle()
      .then(({ data }) => setProfile(data));
  }, [user]);

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  return (
    <aside className="hidden md:flex flex-col w-60 shrink-0 border-r border-foreground/10 bg-card/50 backdrop-blur-xl min-h-screen sticky top-0">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-foreground/10">
        <div className="w-9 h-9 rounded-xl gradient-cta flex items-center justify-center shrink-0">
          <Shield size={18} className="text-foreground" />
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-foreground text-sm">SafePickup</p>
          <p className="text-muted-foreground text-xs">Super Admin</p>
        </div>
      </div>

      {/* Profile chip */}
      <div className="px-4 py-3 border-b border-foreground/10">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-foreground/5">
          <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-xs font-semibold text-purple-400 shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-foreground text-sm font-medium truncate">{profile?.full_name ?? 'Superadmin'}</p>
            <p className="text-purple-400 text-xs">Superadmin</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(item => {
          const isActive = item.tab !== null
            ? pathname === '/admin-portal' && activeTab === item.tab
            : item.href === '/admin-portal'
              ? pathname === '/admin-portal' && !activeTab
              : pathname === item.href;
          return (
            <Link key={item.href} href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${isActive ? 'bg-brand/15 text-brand' : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground'}`}>
              <item.icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Sign out */}
      <div className="px-3 py-4 border-t border-foreground/10">
        <button onClick={() => signOut()}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors">
          <LogOut size={18} /> Sign Out
        </button>
      </div>
    </aside>
  );
}
