"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User, Edit3, Smartphone, Bell, BellRing, TriangleAlert, ShieldCheck, Moon, Sun, Globe, Palette, HelpCircle, MessageCircle, Star, LogOut, ChevronRight, Baby, UserPlus, X, Clock, Save } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { GlassCard } from "@/components/GlassCard";
import { useApp } from "@/lib/app-context";
import { useAuth } from "@/hooks/use-auth";
import { createClient } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function ProfilePage() {
  const { isDark, toggleTheme } = useApp();
  const { signOut, user } = useAuth();
  const router = useRouter();
  const supabase = createClient();

  const [profile, setProfile] = useState({ full_name: '', email: '', phone: '' });
  const [editData, setEditData] = useState(profile);
  const [editingProfile, setEditingProfile] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notifPrefs, setNotifPrefs] = useState({ pickupAlerts: true, schoolMessages: true, emergencyAlerts: true });

  useEffect(() => {
    if (!user) return;
    supabase.from('profiles').select('full_name, email, phone').eq('id', user.id).single()
      .then(({ data }) => {
        if (data) {
          const p = { full_name: data.full_name ?? '', email: data.email ?? '', phone: data.phone ?? '' };
          setProfile(p);
          setEditData(p);
        }
      });
  }, [user]);

  const handleSaveProfile = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from('profiles').update({ full_name: editData.full_name, phone: editData.phone }).eq('id', user.id);
    if (error) { toast.error('Failed to update profile'); }
    else { setProfile(editData); setEditingProfile(false); toast.success('Profile updated'); }
    setSaving(false);
  };

  const initials = profile.full_name ? profile.full_name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : '?';

  const settingsSections = [
    { title: "Account", items: [
      { icon: Edit3, label: "Edit Profile", action: () => { setEditData(profile); setEditingProfile(true); } },
      { icon: Smartphone, label: "Connected Devices" },
    ]},
    { title: "Notifications", items: [
      { icon: Bell, label: "Pickup Alerts", toggle: true, isOn: notifPrefs.pickupAlerts, onToggle: () => setNotifPrefs(p => ({ ...p, pickupAlerts: !p.pickupAlerts })) },
      { icon: BellRing, label: "School Messages", toggle: true, isOn: notifPrefs.schoolMessages, onToggle: () => setNotifPrefs(p => ({ ...p, schoolMessages: !p.schoolMessages })) },
      { icon: TriangleAlert, label: "Emergency Alerts", toggle: true, isOn: notifPrefs.emergencyAlerts, onToggle: () => setNotifPrefs(p => ({ ...p, emergencyAlerts: !p.emergencyAlerts })) },
    ]},
    { title: "Appearance", items: [
      { icon: isDark ? Moon : Sun, label: "Dark Mode", toggle: true, isOn: isDark, onToggle: toggleTheme },
      { icon: Globe, label: "Language" },
    ]},
    { title: "Support", items: [
      { icon: HelpCircle, label: "Help Center" },
      { icon: MessageCircle, label: "Contact Support" },
      { icon: Star, label: "Rate App" },
    ]},
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-foreground/10 bg-card/50 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex items-center gap-3">
          <User size={20} className="text-brand" />
          <h1 className="font-semibold text-foreground text-lg">Profile</h1>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: profile card */}
          <div className="space-y-4">
            <GlassCard className="p-6 text-center">
              <div className="relative inline-block mb-3">
                <div className="w-20 h-20 rounded-full bg-brand/20 flex items-center justify-center text-2xl font-semibold text-brand-light">{initials}</div>
                <button onClick={() => { setEditData(profile); setEditingProfile(true); }} className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-brand flex items-center justify-center">
                  <Edit3 size={12} className="text-foreground" />
                </button>
              </div>
              <h2 className="font-semibold text-foreground text-lg">{profile.full_name || 'No name set'}</h2>
              <p className="text-muted-foreground text-sm mt-0.5">{profile.email}</p>
              {profile.phone && <p className="text-muted-foreground text-xs mt-0.5">{profile.phone}</p>}
              <span className="mt-2 inline-block px-2 py-0.5 rounded-full bg-brand/20 text-brand-light text-xs font-medium">Parent</span>
            </GlassCard>

            <button onClick={async () => { await signOut(); router.push('/login'); }}
              className="w-full py-3 rounded-xl border border-destructive/30 text-destructive text-sm font-medium flex items-center justify-center gap-2 hover:bg-destructive/10 transition-colors">
              <LogOut size={16} /> Sign Out
            </button>
          </div>

          {/* Right: settings */}
          <div className="lg:col-span-2 space-y-5">
            {settingsSections.map(section => (
              <div key={section.title}>
                <h3 className="text-muted-foreground text-xs font-medium uppercase tracking-wider mb-2">{section.title}</h3>
                <GlassCard className="divide-y divide-foreground/5">
                  {section.items.map(item => (
                    <SettingsItem key={item.label} {...item} />
                  ))}
                </GlassCard>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {editingProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-background/80 backdrop-blur-sm">
          <GlassCard className="p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">Edit Profile</h3>
              <button onClick={() => setEditingProfile(false)} className="text-muted-foreground"><X size={20} /></button>
            </div>
            <div className="space-y-3 mb-4">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Full Name</label>
                <input value={editData.full_name} onChange={e => setEditData(d => ({ ...d, full_name: e.target.value }))} className="w-full h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Email</label>
                <input value={editData.email} disabled className="w-full h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground/50 text-sm cursor-not-allowed" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Phone</label>
                <input value={editData.phone} onChange={e => setEditData(d => ({ ...d, phone: e.target.value }))} className="w-full h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
              </div>
            </div>
            <button onClick={handleSaveProfile} disabled={saving} className="w-full py-3 rounded-xl bg-brand text-foreground font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50">
              <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </GlassCard>
        </div>
      )}

      <div className="md:hidden"><BottomNav /></div>
    </div>
  );
}

function SettingsItem({ icon: Icon, label, toggle, isOn, onToggle, action }: { icon: any; label: string; toggle?: boolean; isOn?: boolean; onToggle?: () => void; action?: () => void; }) {
  return (
    <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-foreground/3 transition-colors" onClick={toggle ? onToggle : action}>
      <Icon size={18} className="text-muted-foreground shrink-0" />
      <span className="flex-1 text-sm text-foreground text-left">{label}</span>
      {toggle ? (
        <div className={`w-10 h-6 rounded-full p-0.5 transition-colors duration-200 ${isOn ? 'bg-brand' : 'bg-foreground/15'}`}>
          <div className={`w-5 h-5 rounded-full bg-foreground shadow transition-transform duration-200 ${isOn ? 'translate-x-4' : 'translate-x-0'}`} />
        </div>
      ) : (
        <ChevronRight size={16} className="text-foreground/30" />
      )}
    </button>
  );
}
