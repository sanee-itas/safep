'use client';

import { useState, useEffect } from 'react';
import { User, Edit3, Save, X, GraduationCap, Shield, School } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { createClient } from '@/integrations/supabase/client';
import { GlassCard } from '@/components/GlassCard';
import { toast } from 'sonner';

interface StaffProfilePageProps {
  backHref: string;
}

export function StaffProfilePage({ backHref }: StaffProfilePageProps) {
  const { user, role, schoolId } = useAuth();
  const supabase = createClient();

  const [profile, setProfile] = useState({ full_name: '', email: '', phone: '' });
  const [editData, setEditData] = useState(profile);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [grade, setGrade] = useState<string | null>(null);
  const [schoolName, setSchoolName] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase.from('profiles').select('full_name, email, phone').eq('id', user.id).maybeSingle()
      .then(({ data }) => {
        if (data) {
          const p = { full_name: data.full_name ?? '', email: data.email ?? '', phone: data.phone ?? '' };
          setProfile(p);
          setEditData(p);
        }
      });

    if (schoolId) {
      supabase.from('schools').select('name').eq('id', schoolId).maybeSingle()
        .then(({ data }) => setSchoolName(data?.name ?? null));

      if (role === 'teacher') {
        supabase.from('teacher_grades').select('grade')
          .eq('teacher_id', user.id).eq('school_id', schoolId).maybeSingle()
          .then(({ data }) => setGrade(data?.grade ?? null));
      }
    }
  }, [user, schoolId, role]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from('profiles')
      .update({ full_name: editData.full_name.trim(), phone: editData.phone.trim() })
      .eq('id', user.id);
    if (error) { toast.error('Failed to save'); setSaving(false); return; }
    setProfile(editData);
    setEditing(false);
    toast.success('Profile updated');
    setSaving(false);
  };

  const initials = profile.full_name
    ? profile.full_name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  const roleLabel = role === 'superadmin' ? 'Super Admin' : role === 'admin' ? 'School Admin' : 'Teacher';
  const roleColor = role === 'superadmin' ? 'bg-purple-500/20 text-purple-400' : role === 'admin' ? 'bg-brand/20 text-brand-light' : 'bg-blue-500/20 text-blue-400';

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-foreground/10 bg-card/50 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 md:px-6 py-3 flex items-center gap-3">
          <User size={20} className="text-brand" />
          <h1 className="font-semibold text-foreground text-lg">My Profile</h1>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 md:px-6 py-6 space-y-6">
        {/* Profile card */}
        <GlassCard className="p-6">
          <div className="flex items-start gap-5">
            <div className="w-16 h-16 rounded-2xl bg-brand/20 flex items-center justify-center text-xl font-bold text-brand-light shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-semibold text-foreground text-lg">{profile.full_name || 'No name set'}</h2>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleColor}`}>{roleLabel}</span>
              </div>
              <p className="text-muted-foreground text-sm mt-0.5">{profile.email}</p>
              {profile.phone && <p className="text-muted-foreground text-xs mt-0.5">{profile.phone}</p>}

              <div className="flex flex-wrap gap-3 mt-3">
                {schoolName && (
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <School size={13} className="text-brand/60" />
                    {schoolName}
                  </div>
                )}
                {role === 'teacher' && (
                  <div className={`flex items-center gap-1.5 text-xs font-medium ${grade ? 'text-brand' : 'text-destructive/70'}`}>
                    <GraduationCap size={13} />
                    {grade ? grade : 'No grade assigned — contact your admin'}
                  </div>
                )}
              </div>
            </div>
            <button onClick={() => { setEditData(profile); setEditing(true); }}
              className="p-2 rounded-xl hover:bg-foreground/10 text-muted-foreground transition-colors shrink-0">
              <Edit3 size={16} />
            </button>
          </div>
        </GlassCard>

        {/* Info cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <GlassCard className="p-4 space-y-1">
            <p className="text-muted-foreground text-xs uppercase tracking-wider">Role</p>
            <div className="flex items-center gap-2">
              <Shield size={16} className="text-brand" />
              <p className="text-foreground font-medium">{roleLabel}</p>
            </div>
          </GlassCard>

          {schoolName && (
            <GlassCard className="p-4 space-y-1">
              <p className="text-muted-foreground text-xs uppercase tracking-wider">School</p>
              <div className="flex items-center gap-2">
                <School size={16} className="text-brand" />
                <p className="text-foreground font-medium truncate">{schoolName}</p>
              </div>
            </GlassCard>
          )}

          {role === 'teacher' && (
            <GlassCard className="p-4 space-y-1">
              <p className="text-muted-foreground text-xs uppercase tracking-wider">Assigned Grade</p>
              <div className="flex items-center gap-2">
                <GraduationCap size={16} className={grade ? 'text-brand' : 'text-destructive/60'} />
                <p className={`font-medium ${grade ? 'text-foreground' : 'text-destructive/70'}`}>
                  {grade ?? 'Not assigned'}
                </p>
              </div>
            </GlassCard>
          )}
        </div>
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <GlassCard className="p-6 w-full max-w-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-foreground">Edit Profile</h3>
              <button onClick={() => setEditing(false)} className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground"><X size={16} /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Full Name</label>
                <input value={editData.full_name} onChange={e => setEditData(d => ({ ...d, full_name: e.target.value }))}
                  className="w-full h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Email</label>
                <input value={editData.email} disabled
                  className="w-full h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground/40 text-sm cursor-not-allowed" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Phone</label>
                <input value={editData.phone} onChange={e => setEditData(d => ({ ...d, phone: e.target.value }))}
                  className="w-full h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
              </div>
            </div>
            <button onClick={handleSave} disabled={saving}
              className="w-full h-10 rounded-xl bg-brand text-foreground text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50 hover:bg-brand/80 transition-colors">
              <Save size={15} /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
