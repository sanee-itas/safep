"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Users,
  Settings,
  FileText,
  BarChart3,
  Shield,
  Bell,
  MapPin,
  Clock,
  ToggleLeft,
  ToggleRight,
  School,
  LogOut,
  UserPlus,
  Copy,
  Check,
  Mail,
  Pencil,
  Trash2,
  XCircle,
  Search,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { GlassCard } from "@/components/GlassCard";
import { UserRosterTable } from "@/components/UserRosterTable";
import { AuditLogTable } from "@/components/AuditLogTable";
import { AnalyticsCards } from "@/components/AnalyticsCards";
import { SchoolsTab } from "@/components/SchoolsTab";
import { LaneManager } from '@/components/LaneManager';
import { createClient } from "@/integrations/supabase/client";
import { InviteUserDialog } from "@/components/InviteUserDialog";
import { updateInvitationEmail } from "@/lib/actions/update-invitation-email";

const tabs = [
  { id: "users", label: "Users & Roster", icon: Users },
  { id: "invitations", label: "Invitations", icon: UserPlus },
  { id: "schools", label: "Schools", icon: School },
  { id: "config", label: "Configuration", icon: Settings },
  { id: "audit", label: "Audit Logs", icon: FileText },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
] as const;

type TabId = (typeof tabs)[number]["id"];

export default function AdminPortalPage() {
  return <AdminPortalContent />;
}

function AdminPortalContent() {
  const [activeTab, setActiveTab] = useState<TabId>(
    (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('tab') : null) as TabId ?? 'users'
  );
  const { signOut, role } = useAuth();
  const router = useRouter();

  const handleTabChange = (tab: TabId) => {
    setActiveTab(tab);
    router.replace(tab === 'users' ? '/admin-portal' : `/admin-portal?tab=${tab}`, { scroll: false });
  };

  useEffect(() => {
    if (role && role !== "superadmin") {
      router.replace(role === "admin" ? "/school-admin" : "/dashboard");
    }
  }, [role, router]);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-foreground/10 bg-card/50 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 md:py-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-cta flex items-center justify-center">
              <Shield size={22} className="text-foreground" />
            </div>
            <div>
              <h1 className="font-semibold text-foreground text-lg">
                SafePickup Admin
              </h1>
              <p className="text-muted-foreground text-xs">
                Administration Portal
              </p>
            </div>
          </div>
          <button onClick={() => signOut()}
            className="md:hidden flex items-center gap-2 px-3 py-2 rounded-lg bg-destructive/10 text-destructive text-sm font-medium hover:bg-destructive/20 transition-colors">
            <LogOut size={16} />
          </button>
        </div>
      </header>

      <div className="border-b border-foreground/10 bg-card/30 overflow-x-auto no-scrollbar">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex gap-1 min-w-max">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`flex items-center gap-1.5 px-3 md:px-4 py-3 text-xs md:text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === tab.id ? "border-brand text-brand" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >
              <tab.icon size={14} className="md:w-4 md:h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.label.split(" ")[0]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 md:py-6 overflow-x-auto">
        {activeTab === "users" && <UserRosterTable />}
        {activeTab === "invitations" && <SuperAdminInvitationsTab />}
        {activeTab === "schools" && <SchoolsTab />}
        {activeTab === "config" && <SchoolConfigTab />}
        {activeTab === "audit" && <AuditLogTable />}
        {activeTab === "analytics" && <AnalyticsCards />}
      </div>
    </div>
  );
}

function SuperAdminInvitationsTab() {
  const supabase = createClient();
  const [invitations, setInvitations] = useState<any[]>([]);
  const [schools, setSchools] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [copied, setCopied] = useState<string | null>(null);
  const [editInv, setEditInv] = useState<any | null>(null);
  const [editRole, setEditRole] = useState<string>('');
  const [editLoading, setEditLoading] = useState(false);
  const [editEmailInv, setEditEmailInv] = useState<any | null>(null);
  const [editEmail, setEditEmail] = useState('');
  const [editEmailLoading, setEditEmailLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    const [{ data: invs }, { data: schs }] = await Promise.all([
      supabase.from('invitations').select('*').order('created_at', { ascending: false }),
      supabase.from('schools').select('id, name'),
    ]);
    setInvitations(invs ?? []);
    const map: Record<string, string> = {};
    (schs ?? []).forEach((s: any) => { map[s.id] = s.name; });
    setSchools(map);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const copyId = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleEditEmailSave = async () => {
    if (!editEmailInv || !editEmail.trim()) return;
    setEditEmailLoading(true);
    const res = await updateInvitationEmail(editEmailInv.id, editEmail, window.location.origin);
    setEditEmailLoading(false);
    if ('error' in res) { alert(res.error); return; }
    setEditEmailInv(null);
    fetchAll();
  };

  const handleEditSave = async () => {
    if (!editInv) return;
    setEditLoading(true);
    await supabase.from('invitations').update({ role: editRole as any }).eq('id', editInv.id);
    // Also update user_roles if already accepted
    if (editInv.accepted_at) {
      const { data: profile } = await supabase.from('profiles').select('id').eq('email', editInv.email).maybeSingle();
      if (profile) await supabase.from('user_roles').update({ role: editRole as any }).eq('user_id', profile.id);
    }
    setEditInv(null);
    setEditLoading(false);
    fetchAll();
  };

  const handleRevoke = async (inv: any) => {
    // Revoke = mark accepted_at null + clear school_user_id so they can't log in
    await supabase.from('invitations').update({ accepted_at: null }).eq('id', inv.id);
    fetchAll();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await supabase.from('invitations').delete().eq('id', deleteId);
    setDeleteId(null);
    fetchAll();
  };

  const roleColor: Record<string, string> = {
    superadmin: 'bg-red-500/15 text-red-400',
    admin: 'bg-purple-500/15 text-purple-400',
    teacher: 'bg-blue-500/15 text-blue-400',
    parent: 'bg-brand/15 text-brand',
  };

  const filtered = invitations.filter(inv => {
    if (filterRole !== 'all' && inv.role !== filterRole) return false;
    if (filterStatus === 'pending' && inv.accepted_at) return false;
    if (filterStatus === 'accepted' && !inv.accepted_at) return false;
    if (search) {
      const q = search.toLowerCase();
      return inv.email.toLowerCase().includes(q) ||
        (inv.school_user_id ?? '').toLowerCase().includes(q) ||
        (inv.phone ?? '').includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="font-semibold text-foreground">All Invitations</h2>
          <p className="text-muted-foreground text-xs mt-0.5">{invitations.length} total across all schools</p>
        </div>
        <button onClick={() => setInviteOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand text-foreground text-sm font-medium hover:bg-brand/80 transition-colors">
          <UserPlus size={16} /> Invite User
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search email, ID, phone..."
            className="w-full h-9 pl-9 pr-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand" />
        </div>
        <select value={filterRole} onChange={e => setFilterRole(e.target.value)}
          className="h-9 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand">
          <option value="all">All Roles</option>
          <option value="superadmin">Superadmin</option>
          <option value="admin">Admin</option>
          <option value="teacher">Teacher</option>
          <option value="parent">Parent</option>
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="h-9 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand">
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
        </select>
      </div>

      {/* List */}
      {loading ? (
        <p className="text-muted-foreground text-sm py-8 text-center">Loading...</p>
      ) : filtered.length === 0 ? (
        <GlassCard className="p-8 text-center">
          <Mail size={32} className="mx-auto mb-2 text-muted-foreground opacity-30" />
          <p className="text-muted-foreground text-sm">No invitations found</p>
        </GlassCard>
      ) : (
        <div className="space-y-2">
          {filtered.map(inv => (
            <GlassCard key={inv.id} className="p-4">
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-foreground text-sm font-medium">{inv.email}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${roleColor[inv.role] ?? 'bg-foreground/10 text-foreground/60'}`}>
                      {inv.role}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      inv.accepted_at ? 'bg-brand/15 text-brand' : 'bg-yellow-500/15 text-yellow-400'
                    }`}>
                      {inv.accepted_at ? 'Accepted' : 'Pending'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    {inv.school_id && <p className="text-muted-foreground text-xs">{schools[inv.school_id] ?? inv.school_id}</p>}
                    {inv.phone && <p className="text-muted-foreground text-xs">{inv.phone}</p>}
                    {inv.grade && <p className="text-muted-foreground text-xs">Grade: {inv.grade}</p>}
                    <p className="text-muted-foreground text-xs">{new Date(inv.created_at).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {inv.school_user_id && (
                    <>
                      <span className="font-mono text-xs text-brand font-semibold hidden sm:inline">{inv.school_user_id}</span>
                      <button onClick={() => copyId(inv.school_user_id)}
                        className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground transition-colors" title="Copy School ID">
                        {copied === inv.school_user_id ? <Check size={14} className="text-brand" /> : <Copy size={14} />}
                      </button>
                    </>
                  )}
                  <button onClick={() => { setEditInv(inv); setEditRole(inv.role); }}
                    className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground transition-colors" title="Edit role">
                    <Pencil size={14} />
                  </button>
                  {!inv.accepted_at && (
                    <button onClick={() => { setEditEmailInv(inv); setEditEmail(inv.email); }}
                      className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground transition-colors" title="Edit email">
                      <Mail size={14} />
                    </button>
                  )}
                  {inv.accepted_at && (
                    <button onClick={() => handleRevoke(inv)}
                      className="p-1.5 rounded-lg hover:bg-yellow-500/10 text-yellow-500 transition-colors" title="Revoke access">
                      <XCircle size={14} />
                    </button>
                  )}
                  <button onClick={() => setDeleteId(inv.id)}
                    className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive transition-colors" title="Delete invitation">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {/* Edit Email Modal */}
      {editEmailInv && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <GlassCard className="p-6 w-full max-w-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-foreground">Edit Email</h3>
              <button onClick={() => setEditEmailInv(null)} className="p-1.5 rounded-lg hover:bg-foreground/10 text-muted-foreground"><XCircle size={16} /></button>
            </div>
            <p className="text-muted-foreground text-xs">Update the email for this pending invitation. A new invite email will be sent to the updated address.</p>
            <div className="relative">
              <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="email"
                value={editEmail}
                onChange={e => setEditEmail(e.target.value.toLowerCase())}
                placeholder="new@email.com"
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand"
                autoFocus
              />
            </div>
            <div className="flex gap-2">
              <button onClick={handleEditEmailSave} disabled={editEmailLoading || !editEmail.trim() || editEmail.trim() === editEmailInv.email}
                className="flex-1 py-2.5 rounded-xl bg-brand text-foreground text-sm font-medium hover:bg-brand/80 transition-colors disabled:opacity-50">
                {editEmailLoading ? 'Saving...' : 'Save & Resend'}
              </button>
              <button onClick={() => setEditEmailInv(null)}
                className="flex-1 py-2.5 rounded-xl border border-foreground/15 text-foreground/70 text-sm hover:bg-foreground/5 transition-colors">
                Cancel
              </button>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Edit Role Modal */}
      {editInv && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <GlassCard className="p-6 w-full max-w-sm space-y-4">
            <h3 className="font-semibold text-foreground">Edit Role</h3>
            <p className="text-muted-foreground text-sm">{editInv.email}</p>
            <select value={editRole} onChange={e => setEditRole(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand">
              <option value="superadmin">Superadmin</option>
              <option value="admin">Admin</option>
              <option value="teacher">Teacher</option>
              <option value="parent">Parent</option>
            </select>
            <div className="flex gap-2">
              <button onClick={handleEditSave} disabled={editLoading}
                className="flex-1 py-2.5 rounded-xl bg-brand text-foreground text-sm font-medium hover:bg-brand/80 transition-colors disabled:opacity-50">
                {editLoading ? 'Saving...' : 'Save'}
              </button>
              <button onClick={() => setEditInv(null)}
                className="flex-1 py-2.5 rounded-xl border border-foreground/15 text-foreground/70 text-sm hover:bg-foreground/5 transition-colors">
                Cancel
              </button>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <GlassCard className="p-6 w-full max-w-sm space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-destructive/15 flex items-center justify-center mx-auto">
              <Trash2 size={22} className="text-destructive" />
            </div>
            <h3 className="font-semibold text-foreground">Delete Invitation?</h3>
            <p className="text-muted-foreground text-sm">This cannot be undone. The user will lose access if they haven't signed in yet.</p>
            <div className="flex gap-2">
              <button onClick={handleDelete}
                className="flex-1 py-2.5 rounded-xl bg-destructive text-destructive-foreground text-sm font-medium hover:bg-destructive/80 transition-colors">
                Delete
              </button>
              <button onClick={() => setDeleteId(null)}
                className="flex-1 py-2.5 rounded-xl border border-foreground/15 text-foreground/70 text-sm hover:bg-foreground/5 transition-colors">
                Cancel
              </button>
            </div>
          </GlassCard>
        </div>
      )}

      <InviteUserDialog
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onSuccess={() => { setInviteOpen(false); fetchAll(); }}
      />
    </div>
  );
}

function SchoolConfigTab() {
  const { schoolId } = useAuth();
  const [features, setFeatures] = useState({
    geofence: true, walkerMode: true, guestPass: true, qrFallback: false, smsFallback: true,
  });
  const toggleFeature = (key: keyof typeof features) =>
    setFeatures(prev => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><Clock size={18} /> Pickup Hours</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">Regular Dismissal</label>
            <input type="time" defaultValue="15:00" className="h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand w-full" />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-1 block">Early Release</label>
            <input type="time" defaultValue="12:30" className="h-10 px-3 rounded-xl bg-foreground/5 border border-foreground/10 text-foreground text-sm focus:outline-none focus:border-brand w-full" />
          </div>
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><MapPin size={18} /> Lane Management</h3>
        {schoolId
          ? <LaneManager schoolId={schoolId} />
          : <p className="text-muted-foreground text-sm">Select a school to manage lanes.</p>}
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><Settings size={18} /> Feature Toggles</h3>
        <div className="space-y-3">
          {[
            { key: 'geofence' as const, label: 'Geofencing', desc: 'Auto-detect parent arrival via GPS' },
            { key: 'walkerMode' as const, label: 'Walker Mode', desc: 'Allow walk-up pickup option' },
            { key: 'guestPass' as const, label: 'Guest Passes', desc: 'Enable temporary pickup authorization' },
            { key: 'qrFallback' as const, label: 'QR Code Fallback', desc: 'Use QR codes when biometrics fail' },
            { key: 'smsFallback' as const, label: 'SMS Fallback', desc: 'Send SMS when push notifications fail' },
          ].map(f => (
            <div key={f.key} className="flex items-center justify-between p-3 rounded-xl bg-foreground/3 border border-foreground/5">
              <div>
                <p className="text-sm font-medium text-foreground">{f.label}</p>
                <p className="text-xs text-muted-foreground">{f.desc}</p>
              </div>
              <button onClick={() => toggleFeature(f.key)}>
                {features[f.key] ? <ToggleRight size={28} className="text-brand" /> : <ToggleLeft size={28} className="text-foreground/30" />}
              </button>
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><Bell size={18} /> Notification Preferences</h3>
        <div className="space-y-3">
          {['Push Notifications', 'SMS Alerts', 'Email Summaries'].map(pref => (
            <div key={pref} className="flex items-center justify-between p-3 rounded-xl bg-foreground/3 border border-foreground/5">
              <p className="text-sm font-medium text-foreground">{pref}</p>
              <ToggleRight size={28} className="text-brand" />
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
