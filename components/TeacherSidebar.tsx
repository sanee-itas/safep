'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Shield, MessageCircle, LogOut, GraduationCap, User } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useEffect, useState } from 'react';
import { createClient } from '@/integrations/supabase/client';

const navItems = [
  { href: '/admin', icon: Shield, label: 'Queue' },
  { href: '/admin/messages', icon: MessageCircle, label: 'Messages' },
  { href: '/admin/profile', icon: User, label: 'Profile' },
];

export function TeacherSidebar() {
  const pathname = usePathname();
  const { signOut, user, schoolId } = useAuth();
  const supabase = createClient();
  const [profile, setProfile] = useState<{ full_name: string | null; grade: string | null } | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle()
      .then(async ({ data }) => {
        let grade: string | null = null;
        if (schoolId) {
          const { data: tg } = await supabase.from('teacher_grades').select('grade').eq('teacher_id', user.id).eq('school_id', schoolId).maybeSingle();
          grade = tg?.grade ?? null;
        }
        setProfile({ full_name: data?.full_name ?? null, grade });
      });
  }, [user, schoolId]);

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  return (
    <aside className="hidden md:flex flex-col w-60 shrink-0 border-r border-foreground/10 bg-card/50 backdrop-blur-xl min-h-screen sticky top-0">
      {/* Logo / identity */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-foreground/10">
        <div className="w-9 h-9 rounded-xl gradient-cta flex items-center justify-center shrink-0">
          <Shield size={18} className="text-foreground" />
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-foreground text-sm truncate">SafePickup</p>
          <p className="text-muted-foreground text-xs">Teacher</p>
        </div>
      </div>

      {/* Teacher profile chip */}
      <div className="px-4 py-3 border-b border-foreground/10">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-foreground/5">
          <div className="w-8 h-8 rounded-full bg-brand/20 flex items-center justify-center text-xs font-semibold text-brand shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-foreground text-sm font-medium truncate">{profile?.full_name ?? 'Teacher'}</p>
            {profile?.grade
              ? <p className="text-brand text-xs flex items-center gap-1 mt-0.5"><GraduationCap size={10} />{profile.grade}</p>
              : <p className="text-destructive/70 text-xs mt-0.5">No grade assigned</p>}
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(item => {
          const isActive = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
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
